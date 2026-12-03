import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Camera, CameraOff, RefreshCw, Upload, AlertCircle, CheckCircle2, Scan, ChevronDown, Check } from 'lucide-react';
import jsQR from 'jsqr';

// Audio feedback when QR code is recognized
function playScanBeep() {
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.type = 'sine';
    osc.frequency.setValueAtTime(880, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(1320, ctx.currentTime + 0.12);
    gain.gain.setValueAtTime(0.35, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.15);
    osc.start();
    osc.stop(ctx.currentTime + 0.15);
  } catch (e) {
    // Ignore audio errors
  }
}

export default function CameraQrScanner({ onScanSuccess, scannerId = 'warden-camera' }) {
  const [isCameraActive, setIsCameraActive] = useState(false);
  const [cameraError, setCameraError] = useState(null);
  const [lastScanned, setLastScanned] = useState(null);
  const [statusMessage, setStatusMessage] = useState('Camera Standby');
  const [availableDevices, setAvailableDevices] = useState([]);
  const [selectedDeviceId, setSelectedDeviceId] = useState('');
  const [facingMode, setFacingMode] = useState('environment'); // 'environment' or 'user'

  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const animFrameIdRef = useRef(null);
  const streamRef = useRef(null);
  const fileInputRef = useRef(null);
  const lastScannedTimeRef = useRef(0);
  const lastScannedTextRef = useRef('');

  // Discover connected camera devices
  const loadCameraDevices = async () => {
    try {
      if (!navigator.mediaDevices || !navigator.mediaDevices.enumerateDevices) return;
      const devices = await navigator.mediaDevices.enumerateDevices();
      const videoDevices = devices.filter(d => d.kind === 'videoinput');
      setAvailableDevices(videoDevices);
      if (videoDevices.length > 0 && !selectedDeviceId) {
        setSelectedDeviceId(videoDevices[0].deviceId);
      }
    } catch (e) {
      console.warn('Could not enumerate cameras:', e);
    }
  };

  useEffect(() => {
    loadCameraDevices();
    return () => {
      stopCamera();
    };
  }, []);

  const stopCamera = () => {
    if (animFrameIdRef.current) {
      cancelAnimationFrame(animFrameIdRef.current);
      animFrameIdRef.current = null;
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
    setIsCameraActive(false);
    setStatusMessage('Camera Stopped');
  };

  // Continuous frame scanning loop
  const scanVideoFrame = () => {
    const video = videoRef.current;
    const canvas = canvasRef.current;

    if (!video || !canvas || video.readyState !== video.HAVE_ENOUGH_DATA) {
      animFrameIdRef.current = requestAnimationFrame(scanVideoFrame);
      return;
    }

    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    canvas.width = video.videoWidth || 640;
    canvas.height = video.videoHeight || 480;
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);

    const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
    const code = jsQR(imageData.data, imageData.width, imageData.height, {
      inversionAttempts: 'dontInvert'
    });

    if (code && code.data && code.data.trim()) {
      const scannedText = code.data.trim();
      const now = Date.now();

      // Prevent duplicate scan spam within 2 seconds for the same QR code
      if (scannedText !== lastScannedTextRef.current || now - lastScannedTimeRef.current > 2000) {
        lastScannedTextRef.current = scannedText;
        lastScannedTimeRef.current = now;

        playScanBeep();
        setLastScanned(scannedText);
        setStatusMessage(`Scanned: ${scannedText}`);

        if (onScanSuccess) {
          onScanSuccess(scannedText);
        }
      }
    }

    animFrameIdRef.current = requestAnimationFrame(scanVideoFrame);
  };

  const startCamera = async (preferredFacing = facingMode, preferredDeviceId = selectedDeviceId) => {
    stopCamera();
    setCameraError(null);
    setStatusMessage('Requesting camera permissions...');

    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      setCameraError('Camera access is not supported by your browser or environment. Please use the Upload QR Photo button below.');
      setStatusMessage('Camera unsupported');
      return;
    }

    let stream = null;

    // Strategy 1: If specific device selected
    if (preferredDeviceId) {
      try {
        stream = await navigator.mediaDevices.getUserMedia({
          video: {
            deviceId: { exact: preferredDeviceId },
            width: { ideal: 1280 },
            height: { ideal: 720 }
          }
        });
      } catch (e) {
        console.warn('Exact device failed, trying facingMode ideal fallback:', e);
      }
    }

    // Strategy 2: Try facingMode with ideal constraint (safe for laptop webcams)
    if (!stream) {
      try {
        stream = await navigator.mediaDevices.getUserMedia({
          video: {
            facingMode: preferredFacing === 'environment' ? { ideal: 'environment' } : 'user',
            width: { ideal: 1280 },
            height: { ideal: 720 }
          }
        });
      } catch (e) {
        console.warn('Ideal facingMode failed, trying generic video constraint:', e);
      }
    }

    // Strategy 3: Pure generic video (guaranteed to work on any available camera)
    if (!stream) {
      try {
        stream = await navigator.mediaDevices.getUserMedia({ video: true });
      } catch (err) {
        console.error('All camera attempts failed:', err);
        setCameraError(err.message || 'Camera permission denied or camera in use by another app. You can upload a QR image below.');
        setIsCameraActive(false);
        setStatusMessage('Camera access failed');
        return;
      }
    }

    streamRef.current = stream;
    if (videoRef.current) {
      videoRef.current.srcObject = stream;
      videoRef.current.setAttribute('playsinline', 'true');
      videoRef.current.play().then(() => {
        setIsCameraActive(true);
        setStatusMessage('Camera live — scanning for QR pass...');
        animFrameIdRef.current = requestAnimationFrame(scanVideoFrame);
        loadCameraDevices();
      }).catch(err => {
        console.error('Video play failed:', err);
        setCameraError('Unable to start video preview.');
      });
    }
  };

  const toggleCameraFacing = () => {
    const nextMode = facingMode === 'environment' ? 'user' : 'environment';
    setFacingMode(nextMode);
    startCamera(nextMode, '');
  };

  const handleDeviceChange = (e) => {
    const devId = e.target.value;
    setSelectedDeviceId(devId);
    startCamera(facingMode, devId);
  };

  // Upload Photo QR Decoder Fallback
  const handleFileUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setStatusMessage('Reading photo...');
    const reader = new FileReader();
    reader.onload = (event) => {
      const img = new Image();
      img.onload = () => {
        const tempCanvas = document.createElement('canvas');
        tempCanvas.width = img.width;
        tempCanvas.height = img.height;
        const ctx = tempCanvas.getContext('2d');
        ctx.drawImage(img, 0, 0);

        const imgData = ctx.getImageData(0, 0, tempCanvas.width, tempCanvas.height);
        const code = jsQR(imgData.data, imgData.width, imgData.height);

        if (code && code.data) {
          playScanBeep();
          setLastScanned(code.data);
          setStatusMessage(`Scanned from photo: ${code.data}`);
          if (onScanSuccess) {
            onScanSuccess(code.data);
          }
        } else {
          setCameraError('No valid QR code found in the selected photo.');
          setStatusMessage('Photo scan failed');
        }
      };
      img.src = event.target.result;
    };
    reader.readAsDataURL(file);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
      {/* Controls Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          <span className={`badge ${isCameraActive ? 'badge-live' : 'badge-beta'}`} style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
            <Scan size={12} /> {isCameraActive ? 'Camera Live' : 'Camera Ready'}
          </span>
          <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>
            {statusMessage}
          </span>
        </div>

        <div style={{ display: 'flex', gap: 6 }}>
          {!isCameraActive ? (
            <button
              type="button"
              className="btn btn-sm btn-primary"
              onClick={() => startCamera(facingMode, selectedDeviceId)}
              style={{ fontWeight: 700, display: 'inline-flex', alignItems: 'center', gap: 6 }}
            >
              <Camera size={14} /> Turn On Camera
            </button>
          ) : (
            <>
              {availableDevices.length > 1 ? (
                <button
                  type="button"
                  className="btn btn-sm"
                  onClick={toggleCameraFacing}
                  style={{ background: 'rgba(255,255,255,0.08)', border: '1px solid var(--border-color)', color: '#ffffff', display: 'inline-flex', alignItems: 'center', gap: 5 }}
                  title="Switch Camera (Front/Rear)"
                >
                  <RefreshCw size={13} /> Switch
                </button>
              ) : null}
              <button
                type="button"
                className="btn btn-sm btn-danger"
                onClick={stopCamera}
                style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}
              >
                <CameraOff size={14} /> Turn Off
              </button>
            </>
          )}

          <button
            type="button"
            className="btn btn-sm"
            onClick={() => fileInputRef.current?.click()}
            style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid var(--border-color)', color: '#94a3b8', display: 'inline-flex', alignItems: 'center', gap: 5 }}
            title="Scan student QR code photo/screenshot"
          >
            <Upload size={13} /> Upload Photo
          </button>
          <input
            type="file"
            ref={fileInputRef}
            onChange={handleFileUpload}
            accept="image/*"
            style={{ display: 'none' }}
          />
        </div>
      </div>

      {/* Multiple Camera Dropdown if available */}
      {availableDevices.length > 1 && isCameraActive && (
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, background: 'rgba(15, 23, 42, 0.6)', padding: '6px 10px', borderRadius: 6 }}>
          <label style={{ fontSize: 11, color: 'var(--text-muted)', whiteSpace: 'nowrap' }}>Choose Camera:</label>
          <select
            className="form-control"
            style={{ padding: '4px 8px', fontSize: 11, height: 'auto' }}
            value={selectedDeviceId}
            onChange={handleDeviceChange}
          >
            {availableDevices.map((dev, idx) => (
              <option key={dev.deviceId || idx} value={dev.deviceId}>
                {dev.label || `Camera ${idx + 1}`}
              </option>
            ))}
          </select>
        </div>
      )}

      {/* Camera Live Viewfinder Box */}
      <div style={{
        position: 'relative',
        minHeight: 240,
        background: '#090d16',
        borderRadius: 12,
        border: isCameraActive ? '2px solid #fbbf24' : '1px solid rgba(245, 158, 11, 0.3)',
        overflow: 'hidden',
        boxShadow: isCameraActive ? '0 0 25px rgba(245, 158, 11, 0.25)' : 'none',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center'
      }}>
        {/* Native HTML5 Video Element */}
        <video
          ref={videoRef}
          muted
          autoPlay
          playsInline
          style={{
            width: '100%',
            maxHeight: 320,
            objectFit: 'cover',
            display: isCameraActive ? 'block' : 'none',
            borderRadius: 8
          }}
        />

        {/* Hidden Canvas for jsQR Frame Decoding */}
        <canvas ref={canvasRef} style={{ display: 'none' }} />

        {/* Laser Sweep Beam Animation */}
        {isCameraActive && (
          <div style={{
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            height: 3,
            background: 'linear-gradient(90deg, transparent, #fbbf24, #ef4444, #fbbf24, transparent)',
            boxShadow: '0 0 16px #fbbf24',
            animation: 'laserScan 2.4s infinite ease-in-out',
            zIndex: 10,
            pointerEvents: 'none'
          }} />
        )}

        {/* Viewfinder Target Reticle */}
        {isCameraActive && (
          <div style={{
            position: 'absolute',
            width: 190,
            height: 190,
            border: '2px dashed rgba(251, 191, 36, 0.65)',
            borderRadius: 14,
            pointerEvents: 'none',
            zIndex: 5,
            boxShadow: '0 0 0 9999px rgba(0, 0, 0, 0.35)'
          }}>
            <div style={{ position: 'absolute', top: -3, left: -3, width: 18, height: 18, borderTop: '3px solid #fbbf24', borderLeft: '3px solid #fbbf24' }} />
            <div style={{ position: 'absolute', top: -3, right: -3, width: 18, height: 18, borderTop: '3px solid #fbbf24', borderRight: '3px solid #fbbf24' }} />
            <div style={{ position: 'absolute', bottom: -3, left: -3, width: 18, height: 18, borderBottom: '3px solid #fbbf24', borderLeft: '3px solid #fbbf24' }} />
            <div style={{ position: 'absolute', bottom: -3, right: -3, width: 18, height: 18, borderBottom: '3px solid #fbbf24', borderRight: '3px solid #fbbf24' }} />
          </div>
        )}

        {/* Standby Placeholder when camera is off */}
        {!isCameraActive && (
          <div style={{ textAlign: 'center', padding: '28px 16px' }}>
            <div style={{
              width: 56,
              height: 56,
              borderRadius: '50%',
              background: 'rgba(245, 158, 11, 0.12)',
              border: '1px solid rgba(245, 158, 11, 0.35)',
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              marginBottom: 10,
              color: '#fbbf24'
            }}>
              <Camera size={26} />
            </div>
            <h4 style={{ fontSize: 15, fontWeight: 700, color: '#f8fafc', marginBottom: 4 }}>
              Hostel Warden Camera Scanner
            </h4>
            <p style={{ fontSize: 12, color: 'var(--text-muted)', maxWidth: 320, margin: '0 auto 14px' }}>
              Verify student checkout (exit) and return (entry) in real time by scanning their digital pass QR code.
            </p>
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => startCamera(facingMode, selectedDeviceId)}
              style={{ fontWeight: 700, display: 'inline-flex', alignItems: 'center', gap: 6, padding: '10px 18px' }}
            >
              <Camera size={16} /> Turn On Camera
            </button>
          </div>
        )}
      </div>

      {/* Error Message */}
      {cameraError && (
        <div style={{
          background: 'rgba(239, 68, 68, 0.15)',
          border: '1px solid #ef4444',
          borderRadius: 8,
          padding: '10px 12px',
          color: '#fca5a5',
          fontSize: 12,
          display: 'flex',
          alignItems: 'center',
          gap: 8
        }}>
          <AlertCircle size={16} style={{ flexShrink: 0 }} />
          <span>{cameraError}</span>
        </div>
      )}

      {/* Scanned Feedback Toast */}
      {lastScanned && (
        <div style={{
          background: 'rgba(16, 185, 129, 0.15)',
          border: '1px solid #10b981',
          borderRadius: 8,
          padding: '8px 12px',
          color: '#a7f3d0',
          fontSize: 12,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between'
        }}>
          <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <CheckCircle2 size={15} /> Scanned QR: <strong>{lastScanned}</strong>
          </span>
          <span style={{ fontSize: 11, color: '#34d399', fontWeight: 700 }}>VERIFIED 🔊</span>
        </div>
      )}
    </div>
  );
}
