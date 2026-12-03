// Universal API service: connects to backend if available, or gracefully runs
// client-side via LocalStorage on static hosting platforms like Netlify.

const API_BASE = '/api';

const DEFAULT_COLLEGE = 'Hindusthan College of Eng & Tech';

const INITIAL_USERS = [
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
    identifier: '720725109077',
    password: 'password123',
    name: 'Arun Kumar',
    role: 'STUDENT',
    department: 'Computer Science & Engineering',
    collegeName: DEFAULT_COLLEGE,
    parentPhone: '7904458341',
    phone: '+91 7904458341',
    relatedRegNo: null
  },
  {
    identifier: '9876543210',
    password: 'password123',
    name: "Suresh (Pooja's Parent)",
    role: 'PARENT',
    department: null,
    collegeName: DEFAULT_COLLEGE,
    relatedRegNo: '2026MT7042'
  },
  {
    identifier: '7904458341',
    password: 'password123',
    name: "Arun's Parent",
    role: 'PARENT',
    department: null,
    collegeName: DEFAULT_COLLEGE,
    relatedRegNo: '720725109077'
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
];

const INITIAL_STUDENTS = {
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
  },
  '720725109077': {
    name: 'Arun Kumar',
    regNo: '720725109077',
    department: 'Computer Science & Engineering',
    yearOfStudy: '2nd Year',
    collegeName: DEFAULT_COLLEGE,
    phone: '+91 7904458341',
    parentPhone: '7904458341',
    advisorId: 'ADV2026',
    wardenId: 'WRD2026',
    roomNo: 'Room A-102',
    hostelBlock: "Men's Hostel Block"
  }
};

const INITIAL_OUTPASSES = [
  {
    id: 'OP-5063',
    name: 'Arun Kumar',
    regNo: '720725109077',
    department: 'Computer Science & Engineering',
    yearOfStudy: '2nd Year',
    collegeName: DEFAULT_COLLEGE,
    type: 'Local Outpass',
    reason: 'Gandhipuram Market & Study Material',
    departureDate: new Date(Date.now() + 86400000).toISOString(),
    returnDate: new Date(Date.now() + 2 * 86400000).toISOString(),
    parentPhone: '7904458341',
    advisorId: 'ADV2026',
    wardenId: 'WRD2026',
    status: 'approved',
    otp: '4976',
    createdAt: new Date().toISOString(),
    confirmedDepartureTime: '6:00 PM'
  },
  {
    id: 'OP-9005',
    name: 'Arun Kumar',
    regNo: '720725109077',
    department: 'Computer Science & Engineering',
    yearOfStudy: '2nd Year',
    collegeName: DEFAULT_COLLEGE,
    type: 'Local Outpass',
    reason: 'Family Function at Native',
    departureDate: new Date(Date.now() - 3600000).toISOString(),
    returnDate: new Date(Date.now() + 86400000).toISOString(),
    parentPhone: '7904458341',
    advisorId: 'ADV2026',
    wardenId: 'WRD2026',
    status: 'checked_out',
    otp: '1883',
    createdAt: new Date().toISOString(),
    confirmedDepartureTime: '6:00 PM',
    checkoutTime: new Date().toISOString()
  },
  {
    id: 'OP-4809',
    name: 'Pooja',
    regNo: '2026MT7042',
    department: 'Mechatronics',
    yearOfStudy: '2nd Year',
    collegeName: DEFAULT_COLLEGE,
    type: 'Local Outpass',
    reason: 'Buy electronics project components at Town Hall market',
    departureDate: new Date(Date.now() + 7200000).toISOString(),
    returnDate: new Date(Date.now() + 86400000).toISOString(),
    parentPhone: '9876543210',
    advisorId: 'ADV2026',
    wardenId: 'WRD2026',
    confirmedDepartureTime: '3:12 PM',
    status: 'approved',
    otp: '8899',
    createdAt: new Date().toISOString()
  }
];

const INITIAL_GATELOGS = [
  {
    id: 1,
    outpassId: 'OP-9005',
    studentName: 'Arun Kumar',
    regNo: '720725109077',
    scanType: 'EXIT',
    message: 'Warden verified camera scan: Arun Kumar (OP-9005) CHECKED OUT through Gate',
    loggedAt: new Date(Date.now() - 1800000).toISOString()
  }
];

// Helper to access LocalStorage Mock DB
function getLocalDb() {
  try {
    const rawUsers = localStorage.getItem('pinkpass_db_users');
    const rawStudents = localStorage.getItem('pinkpass_db_students');
    const rawOutpasses = localStorage.getItem('pinkpass_db_outpasses');
    const rawLogs = localStorage.getItem('pinkpass_db_gatelogs');
    const rawCollege = localStorage.getItem('pinkpass_college_name');

    return {
      users: rawUsers ? JSON.parse(rawUsers) : INITIAL_USERS,
      students: rawStudents ? JSON.parse(rawStudents) : INITIAL_STUDENTS,
      outpasses: rawOutpasses ? JSON.parse(rawOutpasses) : INITIAL_OUTPASSES,
      gateLogs: rawLogs ? JSON.parse(rawLogs) : INITIAL_GATELOGS,
      collegeName: rawCollege || DEFAULT_COLLEGE
    };
  } catch (e) {
    return {
      users: INITIAL_USERS,
      students: INITIAL_STUDENTS,
      outpasses: INITIAL_OUTPASSES,
      gateLogs: INITIAL_GATELOGS,
      collegeName: DEFAULT_COLLEGE
    };
  }
}

function saveLocalDb(db) {
  try {
    if (db.users) localStorage.setItem('pinkpass_db_users', JSON.stringify(db.users));
    if (db.students) localStorage.setItem('pinkpass_db_students', JSON.stringify(db.students));
    if (db.outpasses) localStorage.setItem('pinkpass_db_outpasses', JSON.stringify(db.outpasses));
    if (db.gateLogs) localStorage.setItem('pinkpass_db_gatelogs', JSON.stringify(db.gateLogs));
    if (db.collegeName) localStorage.setItem('pinkpass_college_name', db.collegeName);
  } catch (e) {
    console.warn('LocalStorage save error:', e);
  }
}

// Seed on startup if empty
if (!localStorage.getItem('pinkpass_db_users')) {
  saveLocalDb({
    users: INITIAL_USERS,
    students: INITIAL_STUDENTS,
    outpasses: INITIAL_OUTPASSES,
    gateLogs: INITIAL_GATELOGS,
    collegeName: DEFAULT_COLLEGE
  });
}

function normalizeOutpass(op) {
  if (!op) return op;
  return {
    ...op,
    status: op.status ? op.status.toLowerCase() : ''
  };
}

// Helper to execute API requests with automatic fallback to client-side database
async function safeFetch(url, options = {}) {
  // If deployed on Netlify or static host without backend
  const isStaticDeploy = typeof window !== 'undefined' && 
    (window.location.hostname.includes('netlify.app') || 
     window.location.hostname.includes('github.io') || 
     window.location.port === '4173');

  if (isStaticDeploy) {
    return { isFallback: true };
  }

  try {
    const res = await fetch(url, options);
    const contentType = res.headers.get('content-type') || '';
    
    // If backend returns HTML (e.g. 404 falling back to index.html on Netlify)
    if (contentType.includes('text/html')) {
      return { isFallback: true };
    }

    if (!res.ok) {
      let errData = {};
      try { errData = await res.json(); } catch (e) {}
      throw new Error(errData.error || `Server error (${res.status})`);
    }

    return await res.json();
  } catch (err) {
    if (err.message && err.message.includes('Server error')) {
      throw err;
    }
    // Network failure or CORS or offline -> switch to local fallback
    return { isFallback: true };
  }
}

export const api = {
  // Auth APIs
  async login(credentials) {
    const result = await safeFetch(`${API_BASE}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(credentials)
    });

    if (!result.isFallback) {
      localStorage.setItem('pinkpass_user', JSON.stringify(result));
      return result;
    }

    // Client-side fallback login
    const db = getLocalDb();
    const { identifier, password, role } = credentials;
    const cleanId = (identifier || '').trim().toLowerCase();

    const user = db.users.find(u => 
      u.identifier.toLowerCase() === cleanId && 
      u.role.toUpperCase() === (role || '').toUpperCase()
    );

    if (!user) {
      throw new Error(`Account not found for ${role} with ID "${identifier}". Check demo IDs or register.`);
    }

    if (user.password !== password) {
      throw new Error('Incorrect password. Please verify credentials.');
    }

    const session = {
      identifier: user.identifier,
      name: user.name,
      role: user.role,
      department: user.department,
      collegeName: user.collegeName || db.collegeName,
      relatedRegNo: user.relatedRegNo
    };

    localStorage.setItem('pinkpass_user', JSON.stringify(session));
    return session;
  },

  async register(studentData) {
    const result = await safeFetch(`${API_BASE}/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(studentData)
    });

    if (!result.isFallback) {
      localStorage.setItem('pinkpass_user', JSON.stringify(result));
      return result;
    }

    // Client-side fallback registration
    const db = getLocalDb();
    const { name, regNo, department, yearOfStudy, collegeName, phone, parentPhone, password } = studentData;
    const cleanRegNo = (regNo || '').trim();

    if (db.users.some(u => u.identifier.toLowerCase() === cleanRegNo.toLowerCase())) {
      throw new Error(`Registration Number "${cleanRegNo}" is already registered. Please sign in.`);
    }

    const newUser = {
      identifier: cleanRegNo,
      password: password || 'password123',
      name,
      role: 'STUDENT',
      department: `${department} (${yearOfStudy})`,
      collegeName: collegeName || DEFAULT_COLLEGE,
      parentPhone,
      phone,
      relatedRegNo: null
    };

    db.users.push(newUser);
    db.students[cleanRegNo] = {
      name,
      regNo: cleanRegNo,
      department,
      yearOfStudy,
      collegeName: collegeName || DEFAULT_COLLEGE,
      phone,
      parentPhone,
      advisorId: studentData.advisorId || 'ADV2026',
      wardenId: studentData.wardenId || 'WRD2026',
      roomNo: studentData.roomNo || 'Room A-101',
      hostelBlock: studentData.hostelBlock || 'Hostel Block 1'
    };

    // Auto-create parent user
    if (parentPhone && !db.users.some(u => u.identifier === parentPhone)) {
      db.users.push({
        identifier: parentPhone,
        password: 'password123',
        name: `${name}'s Parent`,
        role: 'PARENT',
        department: null,
        collegeName: collegeName || DEFAULT_COLLEGE,
        relatedRegNo: cleanRegNo
      });
    }

    saveLocalDb(db);

    const session = {
      identifier: newUser.identifier,
      name: newUser.name,
      role: newUser.role,
      department: newUser.department,
      collegeName: newUser.collegeName,
      relatedRegNo: null
    };

    localStorage.setItem('pinkpass_user', JSON.stringify(session));
    return session;
  },

  getCurrentUser() {
    try {
      const u = localStorage.getItem('pinkpass_user') || localStorage.getItem('hostelease_user');
      return u ? JSON.parse(u) : null;
    } catch {
      return null;
    }
  },

  logout() {
    localStorage.removeItem('pinkpass_user');
    localStorage.removeItem('hostelease_user');
  },

  // Outpass APIs
  async getOutpasses(regNo = '', status = '') {
    const params = new URLSearchParams();
    if (regNo) params.append('regNo', regNo);
    if (status) params.append('status', status);

    const result = await safeFetch(`${API_BASE}/outpasses?${params.toString()}`);
    if (!result.isFallback) {
      return (result || []).map(normalizeOutpass);
    }

    const db = getLocalDb();
    let list = db.outpasses || [];
    if (regNo) {
      list = list.filter(op => (op.regNo || '').toLowerCase() === regNo.toLowerCase());
    }
    if (status) {
      list = list.filter(op => (op.status || '').toLowerCase() === status.toLowerCase());
    }
    return list.map(normalizeOutpass);
  },

  async getOutpassById(id) {
    const result = await safeFetch(`${API_BASE}/outpasses/${id}`);
    if (!result.isFallback) return normalizeOutpass(result);

    const db = getLocalDb();
    const op = db.outpasses.find(o => (o.id || '').toLowerCase() === (id || '').toLowerCase());
    if (!op) throw new Error(`Outpass "${id}" not found`);
    return normalizeOutpass(op);
  },

  async createOutpass(outpassData) {
    const result = await safeFetch(`${API_BASE}/outpasses`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(outpassData)
    });
    if (!result.isFallback) return normalizeOutpass(result);

    const db = getLocalDb();
    const id = `OP-${Math.floor(1000 + Math.random() * 9000)}`;
    const otp = String(Math.floor(1000 + Math.random() * 9000));

    const newOp = {
      id,
      ...outpassData,
      status: 'parent_pending',
      otp,
      createdAt: new Date().toISOString()
    };

    db.outpasses.unshift(newOp);
    saveLocalDb(db);
    return normalizeOutpass(newOp);
  },

  async submitDepartureTime(id, departureTime) {
    const result = await safeFetch(`${API_BASE}/outpasses/${id}/departure-time`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ departureTime })
    });
    if (!result.isFallback) return normalizeOutpass(result);

    const db = getLocalDb();
    const op = db.outpasses.find(o => o.id === id);
    if (!op) throw new Error(`Outpass "${id}" not found`);
    op.confirmedDepartureTime = departureTime;
    op.status = 'warden_pending';
    saveLocalDb(db);
    return normalizeOutpass(op);
  },

  async verifyParentOtp(id, otp) {
    const result = await safeFetch(`${API_BASE}/outpasses/${id}/verify-otp`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ otp })
    });
    if (!result.isFallback) return normalizeOutpass(result);

    const db = getLocalDb();
    const op = db.outpasses.find(o => o.id === id);
    if (!op) throw new Error(`Outpass "${id}" not found`);
    if (op.otp !== otp) throw new Error('Invalid OTP code. Please check and try again.');
    op.status = 'advisor_pending';
    saveLocalDb(db);
    return normalizeOutpass(op);
  },

  async makeDecision(id, role, decision, reason = '', otp = '') {
    const result = await safeFetch(`${API_BASE}/outpasses/${id}/decision`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ role, decision, reason, otp })
    });
    if (!result.isFallback) return normalizeOutpass(result);

    const db = getLocalDb();
    const op = db.outpasses.find(o => o.id === id);
    if (!op) throw new Error(`Outpass "${id}" not found`);

    const r = (role || '').toLowerCase();
    const isApprove = decision === 'approve';

    if (r === 'parent') {
      if (isApprove) {
        if (otp && op.otp !== otp) throw new Error('Invalid Parent 4-digit OTP code.');
        op.status = 'advisor_pending';
      } else {
        op.status = 'rejected';
        op.rejectReason = 'Denied by Parent: ' + (reason || 'Permission denied.');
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
        op.rejectReason = 'Rejected by Warden: ' + (reason || 'Hostel clearance protocol.');
      }
    }

    saveLocalDb(db);
    return normalizeOutpass(op);
  },

  async cancelOutpass(id) {
    const result = await safeFetch(`${API_BASE}/outpasses/${id}`, {
      method: 'DELETE'
    });
    if (!result.isFallback) return normalizeOutpass(result);

    const db = getLocalDb();
    const idx = db.outpasses.findIndex(o => o.id === id);
    if (idx === -1) throw new Error(`Outpass "${id}" not found`);
    const removed = db.outpasses.splice(idx, 1)[0];
    saveLocalDb(db);
    return normalizeOutpass(removed);
  },

  // Gate APIs
  async getGateLogs() {
    const result = await safeFetch(`${API_BASE}/gate/logs`);
    if (!result.isFallback) return result || [];

    const db = getLocalDb();
    return db.gateLogs || [];
  },

  async scanGate(outpassId, scanType) {
    const result = await safeFetch(`${API_BASE}/gate/scan`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ outpassId, scanType })
    });
    if (!result.isFallback) return result;

    const db = getLocalDb();
    const cleanId = (outpassId || '').replace(/^PINKPASS:/i, '').trim();
    const op = db.outpasses.find(o => (o.id || '').toLowerCase() === cleanId.toLowerCase());
    if (!op) throw new Error(`Outpass "${cleanId}" not found in system.`);

    const now = new Date();
    let type = (scanType || '').toLowerCase();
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
        message: `Warden camera verified: ${op.name} (${op.id}) CHECKED OUT through Gate`,
        loggedAt: now.toISOString()
      };
      db.gateLogs.unshift(log);
      saveLocalDb(db);
      return log;
    } else {
      op.status = 'checked_in';
      op.checkinTime = now.toISOString();
      const log = {
        id: db.gateLogs.length + 1,
        outpassId: op.id,
        studentName: op.name,
        regNo: op.regNo,
        scanType: 'ENTRY',
        message: `Warden camera verified: ${op.name} (${op.id}) CHECKED IN through Gate`,
        loggedAt: now.toISOString()
      };
      db.gateLogs.unshift(log);
      saveLocalDb(db);
      return log;
    }
  },

  // Student APIs
  async getStudent(regNo) {
    const result = await safeFetch(`${API_BASE}/students/${regNo}`);
    if (!result.isFallback) return result;

    const db = getLocalDb();
    return db.students[regNo] || {
      name: 'Student',
      regNo,
      department: 'Computer Science & Engineering',
      yearOfStudy: '2nd Year',
      collegeName: db.collegeName || DEFAULT_COLLEGE
    };
  },

  async updateStudent(regNo, studentData) {
    const result = await safeFetch(`${API_BASE}/students/${regNo}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(studentData)
    });
    if (!result.isFallback) return result;

    const db = getLocalDb();
    db.students[regNo] = {
      ...(db.students[regNo] || {}),
      ...studentData
    };
    saveLocalDb(db);
    return db.students[regNo];
  },

  async updateCollegeName(collegeName) {
    const result = await safeFetch(`${API_BASE}/college-name`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ collegeName })
    });
    if (!result.isFallback) return result;

    const db = getLocalDb();
    db.collegeName = collegeName;
    saveLocalDb(db);
    return { collegeName };
  }
};
