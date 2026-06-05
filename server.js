const express = require('express');
const cookieParser = require('cookie-parser');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const path = require('path');
const db = require('./db');

const app = express();
const PORT = process.env.PORT || 3000;
const JWT_SECRET = 'she-can-foundation-super-secret-key-2026';

// Middleware
app.parseJson = express.json(); // Reference in case we need to adapt it
app.use(express.json());
app.use(cookieParser());

// Serve static files from /public
app.use(express.static(path.join(__dirname, 'public')));

// Authentication middleware
function authenticateAdmin(req, res, next) {
  const token = req.cookies.token;
  if (!token) {
    return res.status(401).json({ error: 'Access denied. Please log in.' });
  }

  try {
    const verified = jwt.verify(token, JWT_SECRET);
    req.admin = verified;
    next();
  } catch (err) {
    res.clearCookie('token');
    return res.status(401).json({ error: 'Invalid or expired session. Please log in again.' });
  }
}

// Route: Contact form submission
app.post('/api/contact', (req, res) => {
  const { name, email, message } = req.body;
  const errors = {};

  // Server-side validation
  if (!name || name.trim() === '') {
    errors.name = 'Name is required.';
  }
  
  if (!email || email.trim() === '') {
    errors.email = 'Email is required.';
  } else {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      errors.email = 'Invalid email address format.';
    }
  }

  if (!message || message.trim() === '') {
    errors.message = 'Message is required.';
  }

  if (Object.keys(errors).length > 0) {
    return res.status(400).json({ error: 'Validation failed', fields: errors });
  }

  try {
    const submission = db.addSubmission(name.trim(), email.trim(), message.trim());
    return res.status(200).json({ 
      success: true, 
      message: 'Form Submitted Successfully',
      data: submission
    });
  } catch (err) {
    console.error('Error handling contact form submission:', err);
    return res.status(500).json({ error: 'Internal server error. Please try again later.' });
  }
});

// Route: Admin Login
app.post('/api/admin/login', (req, res) => {
  const { username, password } = req.body;

  if (!username || !password) {
    return res.status(400).json({ error: 'Username and password are required.' });
  }

  const admin = db.getAdmin();

  if (admin && admin.username === username.trim()) {
    const isValid = bcrypt.compareSync(password, admin.passwordHash);
    if (isValid) {
      // Create JWT token (valid for 2 hours)
      const token = jwt.sign({ username: admin.username }, JWT_SECRET, { expiresIn: '2h' });
      
      // Set token as HttpOnly cookie
      res.cookie('token', token, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        maxAge: 2 * 60 * 60 * 1000 // 2 hours
      });

      return res.status(200).json({ success: true, message: 'Logged in successfully.' });
    }
  }

  return res.status(401).json({ error: 'Invalid username or password.' });
});

// Route: Admin Logout
app.post('/api/admin/logout', (req, res) => {
  res.clearCookie('token');
  return res.status(200).json({ success: true, message: 'Logged out successfully.' });
});

// Route: Admin Status Check
app.get('/api/admin/status', (req, res) => {
  const token = req.cookies.token;
  if (!token) {
    return res.json({ authenticated: false });
  }

  try {
    jwt.verify(token, JWT_SECRET);
    return res.json({ authenticated: true });
  } catch (err) {
    return res.json({ authenticated: false });
  }
});

// Route: Get Submissions (Protected)
app.get('/api/admin/messages', authenticateAdmin, (req, res) => {
  try {
    const submissions = db.getSubmissions();
    return res.json({ success: true, data: submissions });
  } catch (err) {
    return res.status(500).json({ error: 'Could not fetch messages.' });
  }
});

// Route: Mark Message as Read (Protected)
app.post('/api/admin/messages/:id/read', authenticateAdmin, (req, res) => {
  const { id } = req.params;
  const { isRead } = req.body;
  
  if (isRead === undefined) {
    return res.status(400).json({ error: 'isRead value is required.' });
  }

  try {
    const success = db.markAsRead(id, isRead);
    if (success) {
      return res.json({ success: true, message: `Message marked as ${isRead ? 'read' : 'unread'}.` });
    }
    return res.status(404).json({ error: 'Message not found.' });
  } catch (err) {
    return res.status(500).json({ error: 'Failed to update message status.' });
  }
});

// Route: Delete Message (Protected)
app.delete('/api/admin/messages/:id', authenticateAdmin, (req, res) => {
  const { id } = req.params;

  try {
    const success = db.deleteSubmission(id);
    if (success) {
      return res.json({ success: true, message: 'Message deleted successfully.' });
    }
    return res.status(404).json({ error: 'Message not found.' });
  } catch (err) {
    return res.status(500).json({ error: 'Failed to delete message.' });
  }
});

// Catch-all route to redirect back to index.html or handle unknown errors
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).send('Something went wrong!');
});

// Start Server
app.listen(PORT, () => {
  console.log(`=======================================================`);
  console.log(`She Can Foundation Web Server running on port ${PORT}`);
  console.log(`Client URL: http://localhost:${PORT}`);
  console.log(`Admin Panel URL: http://localhost:${PORT}/admin.html`);
  console.log(`Default credentials -> Username: admin | Password: admin123`);
  console.log(`=======================================================`);
});
