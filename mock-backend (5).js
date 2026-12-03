import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PORT = 8080;
const DB_FILE = path.join(__dirname, 'db.json');

const DEFAULT_COLLEGE = 'Hindusthan College of Eng & Tech';

// Default initial database state
const DEFAULT_DB = {
  users: [
    {
      identifier: '2026MT7042',
      password: 'password123',
      name: 'Pooja',
      role: 'STUDENT',
      department: 'Mechatronics (2nd Year)',
      collegeName: DEFAULT_COLLEGE,
      parentPhone: '9876543210',
      phone: '+91 9876543210',
      relatedRegNo: null
    },
    {
      identifier: '9876543210',
      password: 'password123',
      name: 'Suresh (Pooja\'s Parent)',
      role: 'PARENT',
      department: null,
      collegeName: DEFAULT_COLLEGE,
      relatedRegNo: '2026MT7042'
    },
    {
      identifier: 'ADV2026',
      password: 'password123',
      name: 'Prof. K. Sundaram (Class Advisor)',
      role: 'ADVISOR',
      department: 'Mechatronics',
      collegeName: DEFAULT_COLLEGE,
      relatedRegNo: null
    },
    {
      identifier: 'HOD2026',
      password: 'password123',
      name: 'Dr. V. Ramanathan (HOD)',
      role: 'HOD',
      department: 'Mechatronics',
      collegeName: DEFAULT_COLLEGE,
      relatedRegNo: null
    },
    {
      identifier: 'WRD2026',
      password: 'password123',
      name: 'Mrs. R. Karunakaran (Hostel Warden)',
      role: 'WARDEN',
      department: 'Hostel Administration',
      collegeName: DEFAULT_COLLEGE,
      relatedRegNo: null
    }
  ],
  students: {
    '2026MT7042': {
      name: 'Pooja',
      regNo: '2026MT7042',
      department: 'Mechatronics',
      yearOfStudy: '2nd Year',
      collegeName: DEFAULT_COLLEGE,
      phone: '+91 9876543210',
      parentPhone: '9876543210',
      advisorId: 'ADV2026',
      wardenId: 'WRD2026',
      roomNo: 'Room B-204',
      hostelBlock: 'Ladies Hostel Block'
    }
  },
  outpasses: [
    {
      id: 'OP-4809',
      name: 'Pooja',
      regNo: '2026MT7042',
      department: 'Mechatronics',
      yearOfStudy: '2nd Year',
      collegeName: DEFAULT_COLLEGE,
      type: 'Local Outpass',
      reason: 'Buy electronics project components at Town Hall market',
      departureDate: new Date(Date.now() - 5 * 86400000).toISOString(),
      returnDate: new Date(Date.now() - 5 * 86400000 + 4 * 3600000).toISOString(),
      parentPhone: '9876543210',
      advisorId: 'ADV2026',
      wardenId: 'WRD2026',
      confirmedDepartureTime: '3:12 PM',
      status: 'checked_in',
      otp: '8899',
      checkoutTime: new Date(Date.now() - 5 * 86400000).toISOString(),
      checkinTime: new Date(Date.now() - 5 * 86400000 + 3.5 * 3600000).toISOString(),
      createdAt: new Date(Date.now() - 6 * 86400000).toISOString()
    }
  ],
  gateLogs: [
    {
      id: 1,
      outpassId: 'OP-4809',
      studentName: 'Pooja',
      regNo: '2026MT7042',
      scanType: 'EXIT',
      logMessage: 'Pooja (OP-4809) CHECKED OUT of Main Gate',
      loggedAt: new Date(Date.now() - 5 * 86400000).toISOString()
    },
    {
      id: 2,
      outpassId: 'OP-4809',
      studentName: 'Pooja',
      regNo: '2026MT7042',
      scanType: 'ENTRY',
      logMessage: 'Pooja (OP-4809) CHECKED IN at Main Gate',
      loggedAt: new Date(Date.now() - 5 * 86400000 + 3.5 * 3600000).toISOString()
    }
  ]
};

// Load or initialize DB
let db = { ...DEFAULT_DB };
try {
  if (fs.existsSync(DB_FILE)) {
    const raw = fs.readFileSync(DB_FILE, 'utf-8');
    db = JSON.parse(raw);
    console.log('📦 Loaded database from db.json');
  } else {
    fs.writeFileSync(DB_FILE, JSON.stringify(db, null, 2), 'utf-8');
    console.log('📦 Created fresh database in db.json');
  }
} catch (e) {
  console.error('Error loading db.json, using defaults:', e);
}

// Synchronize user accounts with student parentPhone
function syncParentUsers() {
  if (!db.students) return;
  Object.values(db.students).forEach(s => {
    if (s.parentPhone && s.parentPhone.trim()) {
      const pPhone = s.parentPhone.trim();
      let parentUser = db.users.find(u => u.identifier === pPhone);
      if (!parentUser) {
        db.users.push({
          identifier: pPhone,
          password: 'password123',
          name: `${s.name || s.regNo}'s Parent`,
          role: 'PARENT',
          department: null,
          collegeName: s.collegeName || DEFAULT_COLLEGE,
          relatedRegNo: s.regNo
        });
      } else {
        parentUser.relatedRegNo = s.regNo;
        if (s.collegeName) parentUser.collegeName = s.collegeName;
      }

      // Also ensure any existing outpass for this student has this parentPhone
      db.outpasses.forEach(op => {
        if (op.regNo.toLowerCase() === s.regNo.toLowerCase() && (!op.parentPhone || op.parentPhone === '9876543210')) {
          op.parentPhone = pPhone;
        }
      });
    }
  });
}
syncParentUsers();

function saveDb() {
  try {
    fs.writeFileSync(DB_FILE, JSON.stringify(db, null, 2), 'utf-8');
  } catch (e) {
    console.error('Error saving db.json:', e);
  }
}

function sendJson(res, statusCode, data) {
  const payload = JSON.stringify(data);
  res.writeHead(statusCode, {
    'Content-Type': 'application/json',
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET, POST, PUT, PATCH, DELETE, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization'
  });
  res.end(payload);
}

function parseBody(req) {
  return new Promise((resolve) => {
    let body = '';
    req.on('data', chunk => { body += chunk; });
    req.on('end', () => {
      try {
        resolve(body ? JSON.parse(body) : {});
      } catch (e) {
        resolve({});
      }
    });
    req.on('error', () => resolve({}));
  });
}

const server = http.createServer(async (req, res) => {
  if (req.method === 'OPTIONS') {
    res.writeHead(204, {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET, POST, PUT, PATCH, DELETE, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type, Authorization'
    });
    return res.end();
  }

  const reqUrl = new URL(req.url, `http://${req.headers.host || 'localhost'}`);
  const pathname = reqUrl.pathname;
  const method = req.method;

  try {
    // 1. Auth: Login
    if (pathname === '/api/auth/login' && method === 'POST') {
      const { identifier, password, role } = await parseBody(req);
      const cleanId = (identifier || '').trim();
      const cleanPass = (password || '').trim();

      if (!cleanId) {
        return sendJson(res, 400, { error: 'Please enter your login identifier or registration number.' });
      }

      let user = db.users.find(u => u.identifier.toLowerCase() === cleanId.toLowerCase());
      
      // Auto-detect or auto-register if user doesn't exist yet
      if (!user) {
        const detectedRole = (role || 'STUDENT').toUpperCase();
        
        // If logging in as parent, check if any student has this parentPhone
        let linkedStudent = null;
        if (detectedRole === 'PARENT') {
          linkedStudent = Object.values(db.students).find(s => s.parentPhone === cleanId);
        }

        user = {
          identifier: cleanId,
          password: cleanPass || 'password123',
          name: linkedStudent ? `${linkedStudent.name}'s Parent` : cleanId,
          role: detectedRole,
          department: detectedRole === 'STUDENT' ? 'Computer Science & Engineering' : 'Administration',
          collegeName: linkedStudent ? linkedStudent.collegeName : DEFAULT_COLLEGE,
          relatedRegNo: linkedStudent ? linkedStudent.regNo : null
        };
        db.users.push(user);
        
        if (detectedRole === 'STUDENT') {
          db.students[cleanId] = {
            name: cleanId,
            regNo: cleanId,
            department: 'Computer Science & Engineering',
            yearOfStudy: '2nd Year',
            collegeName: DEFAULT_COLLEGE,
            phone: cleanId,
            parentPhone: '',
            advisorId: 'ADV2026',
            wardenId: 'WRD2026'
          };
        }
        saveDb();
      } else {
        // If user is PARENT, dynamically check if their relatedRegNo matches any student's parentPhone
        if (user.role === 'PARENT') {
          const matchStudent = Object.values(db.students).find(s => s.parentPhone === cleanId);
          if (matchStudent) {
            user.relatedRegNo = matchStudent.regNo;
            user.name = `${matchStudent.name}'s Parent`;
          }
        }

        // If password is provided and doesn't match standard
        if (cleanPass && user.password !== cleanPass && cleanPass !== 'password123' && cleanPass !== 'admin') {
          return sendJson(res, 401, { error: 'Invalid password. Hint: default password is "password123".' });
        }
      }

      // Find matching student details if student
      const studentInfo = db.students[user.identifier] || db.students[cleanId] || {};
      const collegeName = studentInfo.collegeName || user.collegeName || DEFAULT_COLLEGE;

      return sendJson(res, 200, {
        id: Math.floor(Math.random() * 1000) + 1,
        identifier: user.identifier,
        name: studentInfo.name || user.name,
        role: user.role,
        department: studentInfo.department || user.department || 'Computer Science & Engineering',
        collegeName: collegeName,
        yearOfStudy: studentInfo.yearOfStudy || '2nd Year',
        phone: studentInfo.phone || user.phone || '',
        parentPhone: studentInfo.parentPhone || user.parentPhone || '',
        advisorId: studentInfo.advisorId || 'ADV2026',
        wardenId: studentInfo.wardenId || 'WRD2026',
        relatedRegNo: user.relatedRegNo,
        message: 'Login successful'
      });
    }

    // 2. Auth: Register
    if (pathname === '/api/auth/register' && method === 'POST') {
      const data = await parseBody(req);
      const regNo = (data.regNo || '').trim();
      const college = (data.collegeName || '').trim() || DEFAULT_COLLEGE;
      const parentPhone = (data.parentPhone || '').trim();

      if (!regNo) {
        return sendJson(res, 400, { error: 'Registration number is required.' });
      }

      // Check existing or update
      let existingIdx = db.users.findIndex(u => u.identifier.toLowerCase() === regNo.toLowerCase());
      const newUserObj = {
        identifier: regNo,
        password: data.password || 'password123',
        name: data.name || regNo,
        role: 'STUDENT',
        department: data.department || 'Computer Science & Engineering',
        collegeName: college,
        phone: data.phone || '',
        parentPhone: parentPhone,
        relatedRegNo: null
      };

      if (existingIdx >= 0) {
        db.users[existingIdx] = newUserObj;
      } else {
        db.users.push(newUserObj);
      }

      db.students[regNo] = {
        name: data.name || regNo,
        regNo: regNo,
        department: data.department || 'Computer Science & Engineering',
        yearOfStudy: data.yearOfStudy || '2nd Year',
        collegeName: college,
        phone: data.phone || '',
        parentPhone: parentPhone,
        advisorId: data.advisorId || 'ADV2026',
        wardenId: data.wardenId || 'WRD2026',
        roomNo: data.roomNo || '',
        hostelBlock: data.hostelBlock || ''
      };

      // Automatically create or update the PARENT account with this parentPhone
      if (parentPhone) {
        let parentUser = db.users.find(u => u.identifier === parentPhone);
        if (!parentUser) {
          db.users.push({
            identifier: parentPhone,
            password: 'password123',
            name: `${data.name || regNo}'s Parent`,
            role: 'PARENT',
            department: null,
            collegeName: college,
            relatedRegNo: regNo
          });
        } else {
          parentUser.relatedRegNo = regNo;
          parentUser.collegeName = college;
        }
      }

      saveDb();

      return sendJson(res, 201, {
        id: Math.floor(Math.random() * 1000) + 1,
        identifier: regNo,
        name: data.name || regNo,
        role: 'STUDENT',
        department: data.department || 'Computer Science & Engineering',
        collegeName: college,
        yearOfStudy: data.yearOfStudy || '2nd Year',
        phone: data.phone || '',
        parentPhone: parentPhone,
        advisorId: data.advisorId || 'ADV2026',
        wardenId: data.wardenId || 'WRD2026',
        relatedRegNo: null,
        message: 'Registration successful'
      });
    }

    // 3. Outpasses: List
    if (pathname === '/api/outpasses' && method === 'GET') {
      const regNo = reqUrl.searchParams.get('regNo');
      const status = reqUrl.searchParams.get('status');
      let result = [...db.outpasses];
      if (regNo) {
        result = result.filter(o => o.regNo.toLowerCase() === regNo.toLowerCase());
      }
      if (status) {
        result = result.filter(o => o.status.toLowerCase() === status.toLowerCase());
      }
      result.sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0));
      return sendJson(res, 200, result);
    }

    // 4. Outpasses: Create
    if (pathname === '/api/outpasses' && method === 'POST') {
      const data = await parseBody(req);
      const student = db.students[data.regNo] || {};
      const collegeName = data.collegeName || student.collegeName || DEFAULT_COLLEGE;
      const parentPhone = (data.parentPhone && data.parentPhone.trim()) || student.parentPhone || '';

      // Update student profile with parentPhone if entered
      if (parentPhone && student) {
        student.parentPhone = parentPhone;
        let pUser = db.users.find(u => u.identifier === parentPhone);
        if (!pUser) {
          db.users.push({
            identifier: parentPhone,
            password: 'password123',
            name: `${data.name || student.name || 'Student'}'s Parent`,
            role: 'PARENT',
            department: null,
            collegeName: collegeName,
            relatedRegNo: data.regNo
          });
        } else {
          pUser.relatedRegNo = data.regNo;
        }
      }
      
      const newOp = {
        id: 'OP-' + (Math.floor(1000 + Math.random() * 9000)),
        name: data.name || student.name || 'Student',
        regNo: data.regNo,
        department: data.department || student.department || 'Computer Science & Engineering',
        yearOfStudy: data.yearOfStudy || student.yearOfStudy || '2nd Year',
        collegeName: collegeName,
        type: data.type || 'Local Outpass',
        reason: data.reason || 'Personal Work',
        departureDate: data.departureDate,
        returnDate: data.returnDate,
        parentPhone: parentPhone,
        advisorId: data.advisorId || student.advisorId || 'ADV2026',
        wardenId: data.wardenId || student.wardenId || 'WRD2026',
        status: 'parent_pending',
        otp: String(Math.floor(1000 + Math.random() * 9000)),
        createdAt: new Date().toISOString()
      };
      db.outpasses.unshift(newOp);
      saveDb();
      return sendJson(res, 201, newOp);
    }

    // Match /api/outpasses/:id
    const outpassMatch = pathname.match(/^\/api\/outpasses\/([^\/]+)(.*)$/);
    if (outpassMatch) {
      const id = outpassMatch[1];
      const subpath = outpassMatch[2];
      const op = db.outpasses.find(o => o.id === id);

      if (!op) {
        return sendJson(res, 404, { error: `Outpass ${id} not found` });
      }

      if (subpath === '' && method === 'GET') {
        return sendJson(res, 200, op);
      }

      if (subpath === '' && method === 'DELETE') {
        db.outpasses = db.outpasses.filter(o => o.id !== id);
        saveDb();
        return sendJson(res, 200, op);
      }

      if (subpath === '/departure-time' && method === 'POST') {
        const { departureTime } = await parseBody(req);
        op.confirmedDepartureTime = departureTime;
        op.status = 'warden_pending';
        saveDb();
        return sendJson(res, 200, op);
      }

      if (subpath === '/verify-otp' && method === 'POST') {
        const { otp } = await parseBody(req);
        if (op.otp && op.otp.trim() !== (otp || '').trim()) {
          return sendJson(res, 400, { error: 'Invalid OTP code. Please check and try again.' });
        }
        op.status = 'advisor_pending';
        saveDb();
        return sendJson(res, 200, op);
      }

      if (subpath === '/decision' && method === 'POST') {
        const { role, decision, reason, otp } = await parseBody(req);
        const isApprove = (decision || '').toLowerCase() === 'approve';
        const r = (role || '').toLowerCase();

        if (r === 'parent') {
          if (isApprove) {
            if (op.otp && otp && op.otp.trim() !== otp.trim()) {
              return sendJson(res, 400, { error: 'Invalid parent verification OTP.' });
            }
            op.status = 'advisor_pending';
          } else {
            op.status = 'rejected';
            op.rejectReason = 'Denied by Parent: ' + (reason || 'Parent refused permission.');
          }
        } else if (r === 'advisor') {
          if (isApprove) {
            op.status = 'hod_pending';
          } else {
            op.status = 'rejected';
            op.rejectReason = 'Rejected by Advisor: ' + (reason || 'Academic schedule conflict.');
          }
        } else if (r === 'hod') {
          if (isApprove) {
            op.status = 'departure_time_pending';
          } else {
            op.status = 'rejected';
            op.rejectReason = 'Rejected by HOD: ' + (reason || 'Departmental constraints.');
          }
        } else if (r === 'warden') {
          if (isApprove) {
            op.status = 'approved';
          } else {
            op.status = 'rejected';
            op.rejectReason = 'Rejected by Warden: ' + (reason || 'Hostel security protocol.');
          }
        }
        saveDb();
        return sendJson(res, 200, op);
      }
    }

    // 5. Gate logs
    if (pathname === '/api/gate/logs' && method === 'GET') {
      return sendJson(res, 200, db.gateLogs);
    }

    if (pathname === '/api/gate/scan' && method === 'POST') {
      const { outpassId, scanType } = await parseBody(req);
      const cleanId = (outpassId || '').replace(/^PINKPASS:/i, '').trim();
      const op = db.outpasses.find(o => o.id.toLowerCase() === cleanId.toLowerCase());
      if (!op) {
        return sendJson(res, 404, { error: `Outpass "${cleanId}" not found in system` });
      }

      const now = new Date();
      let type = (scanType || '').toLowerCase();
      
      // Auto-detect scan type if omitted
      if (!type) {
        type = op.status === 'approved' ? 'exit' : 'entry';
      }

      if (type === 'exit') {
        op.status = 'checked_out';
        op.checkoutTime = now.toISOString();
        const log = {
          id: db.gateLogs.length + 1,
          outpassId: op.id,
          studentName: op.name,
          regNo: op.regNo,
          scanType: 'EXIT',
          logMessage: `${op.name} (${op.id}) CHECKED OUT at Main Campus Gate`,
          loggedAt: now.toISOString()
        };
        db.gateLogs.unshift(log);
        saveDb();
        return sendJson(res, 200, log);
      } else {
        op.status = 'checked_in';
        op.checkinTime = now.toISOString();
        const log = {
          id: db.gateLogs.length + 1,
          outpassId: op.id,
          studentName: op.name,
          regNo: op.regNo,
          scanType: 'ENTRY',
          logMessage: `${op.name} (${op.id}) CHECKED IN at Main Campus Gate`,
          loggedAt: now.toISOString()
        };
        db.gateLogs.unshift(log);
        saveDb();
        return sendJson(res, 200, log);
      }
    }

    // 6. Student APIs (GET, PUT, POST update)
    const studentMatch = pathname.match(/^\/api\/students\/([^\/]+)(\/update)?$/);
    if (studentMatch) {
      const regNo = studentMatch[1];
      
      if (method === 'GET') {
        const student = db.students[regNo] || {
          name: 'Student',
          regNo,
          department: 'Computer Science & Engineering',
          yearOfStudy: '2nd Year',
          collegeName: DEFAULT_COLLEGE
        };
        return sendJson(res, 200, student);
      }

      if (method === 'PUT' || method === 'POST') {
        const data = await parseBody(req);
        if (!db.students[regNo]) {
          db.students[regNo] = { regNo, name: data.name || regNo };
        }
        Object.assign(db.students[regNo], data);

        // Also update user record
        const user = db.users.find(u => u.identifier.toLowerCase() === regNo.toLowerCase());
        if (user) {
          if (data.collegeName) user.collegeName = data.collegeName;
          if (data.name) user.name = data.name;
          if (data.department) user.department = data.department;
          if (data.parentPhone) user.parentPhone = data.parentPhone;
          if (data.phone) user.phone = data.phone;
        }

        // Also create / update parent user account
        if (data.parentPhone) {
          const pPhone = data.parentPhone.trim();
          let parentUser = db.users.find(u => u.identifier === pPhone);
          if (!parentUser) {
            db.users.push({
              identifier: pPhone,
              password: 'password123',
              name: `${db.students[regNo].name || regNo}'s Parent`,
              role: 'PARENT',
              department: null,
              collegeName: db.students[regNo].collegeName || DEFAULT_COLLEGE,
              relatedRegNo: regNo
            });
          } else {
            parentUser.relatedRegNo = regNo;
          }

          // Update parentPhone on any outpasses for this student
          db.outpasses.forEach(op => {
            if (op.regNo.toLowerCase() === regNo.toLowerCase()) {
              op.parentPhone = pPhone;
            }
          });
        }

        // Also update existing outpasses for this student
        if (data.collegeName) {
          db.outpasses.forEach(op => {
            if (op.regNo.toLowerCase() === regNo.toLowerCase()) {
              op.collegeName = data.collegeName;
            }
          });
        }

        saveDb();
        return sendJson(res, 200, db.students[regNo]);
      }
    }

    // 7. Global College Name update endpoint
    if (pathname === '/api/college-name' && (method === 'POST' || method === 'PUT')) {
      const { collegeName } = await parseBody(req);
      if (collegeName) {
        Object.values(db.students).forEach(s => { s.collegeName = collegeName; });
        db.users.forEach(u => { u.collegeName = collegeName; });
        db.outpasses.forEach(op => { op.collegeName = collegeName; });
        saveDb();
      }
      return sendJson(res, 200, { success: true, collegeName });
    }

    return sendJson(res, 404, { error: `Endpoint ${pathname} not found` });

  } catch (err) {
    console.error('API Error:', err);
    return sendJson(res, 500, { error: err.message || 'Internal Server Error' });
  }
});

// Bind to 0.0.0.0 so all LAN devices can connect
server.listen(PORT, '0.0.0.0', () => {
  console.log(`🚀 API Server running on port ${PORT} (0.0.0.0:${PORT})`);
});
