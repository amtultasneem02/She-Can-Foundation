const fs = require('fs');
const path = require('path');
const bcrypt = require('bcryptjs');

const DB_PATH = path.join(__dirname, 'db.json');

function initDb() {
  if (!fs.existsSync(DB_PATH)) {
    // Default admin: admin / admin123
    const defaultPassword = 'admin123';
    const salt = bcrypt.genSaltSync(10);
    const passwordHash = bcrypt.hashSync(defaultPassword, salt);
    
    const initialData = {
      submissions: [],
      admin: {
        username: 'admin',
        passwordHash: passwordHash
      }
    };
    fs.writeFileSync(DB_PATH, JSON.stringify(initialData, null, 2), 'utf8');
    console.log('[DB] Database initialized. Default admin username: "admin", password: "admin123"');
  }
}

function readDb() {
  initDb();
  try {
    const data = fs.readFileSync(DB_PATH, 'utf8');
    return JSON.parse(data);
  } catch (err) {
    console.error('Error reading database file:', err);
    return { submissions: [], admin: {} };
  }
}

function writeDb(data) {
  try {
    fs.writeFileSync(DB_PATH, JSON.stringify(data, null, 2), 'utf8');
  } catch (err) {
    console.error('Error writing to database file:', err);
  }
}

const db = {
  getSubmissions: () => {
    const data = readDb();
    // Return newest first
    return data.submissions.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  },
  
  addSubmission: (name, email, message) => {
    const data = readDb();
    const newSubmission = {
      id: '_' + Math.random().toString(36).substr(2, 9),
      name,
      email,
      message,
      createdAt: new Date().toISOString(),
      status: 'unread'
    };
    data.submissions.push(newSubmission);
    writeDb(data);
    return newSubmission;
  },
  
  markAsRead: (id, isRead) => {
    const data = readDb();
    const submission = data.submissions.find(s => s.id === id);
    if (submission) {
      submission.status = isRead ? 'read' : 'unread';
      writeDb(data);
      return true;
    }
    return false;
  },
  
  deleteSubmission: (id) => {
    const data = readDb();
    const initialLength = data.submissions.length;
    data.submissions = data.submissions.filter(s => s.id !== id);
    if (data.submissions.length < initialLength) {
      writeDb(data);
      return true;
    }
    return false;
  },
  
  getAdmin: () => {
    const data = readDb();
    return data.admin;
  }
};

module.exports = db;
