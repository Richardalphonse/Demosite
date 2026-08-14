// EternalUnion - simple backend
// Serves the frontend (public/) and provides a small API to receive
// contact form submissions, storing them in a local SQLite database.

const path = require('path');
const express = require('express');
const cors = require('cors');
const Database = require('better-sqlite3');

const app = express();
const PORT = process.env.PORT || 3000;

// ---------- Database setup ----------
const dbPath = path.join(__dirname, 'data.db');
const db = new Database(dbPath);

db.exec(`
  CREATE TABLE IF NOT EXISTS messages (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    email TEXT NOT NULL,
    intent TEXT,
    message TEXT NOT NULL,
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  )
`);

const insertMessage = db.prepare(`
  INSERT INTO messages (name, email, intent, message)
  VALUES (@name, @email, @intent, @message)
`);

// ---------- Middleware ----------
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, '..', 'public')));

// ---------- API routes ----------

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok' });
});

// Receive contact form submissions
app.post('/api/contact', (req, res) => {
  const { name, email, intent, message } = req.body || {};

  // Basic validation
  if (!name || !email || !message) {
    return res.status(400).json({ error: 'Name, email, and message are required.' });
  }

  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailPattern.test(email)) {
    return res.status(400).json({ error: 'Please provide a valid email address.' });
  }

  try {
    insertMessage.run({
      name: String(name).slice(0, 200),
      email: String(email).slice(0, 200),
      intent: intent ? String(intent).slice(0, 100) : 'other',
      message: String(message).slice(0, 5000)
    });

    return res.status(201).json({ success: true });
  } catch (err) {
    console.error('Error saving contact message:', err);
    return res.status(500).json({ error: 'Could not save your message. Please try again later.' });
  }
});

// Simple protected admin view of submitted messages.
// Visit /api/messages?key=YOUR_ADMIN_KEY to view them as JSON.
app.get('/api/messages', (req, res) => {
  const adminKey = process.env.ADMIN_KEY || 'changeme';
  if (req.query.key !== adminKey) {
    return res.status(401).json({ error: 'Unauthorized' });
  }

  const rows = db.prepare('SELECT * FROM messages ORDER BY created_at DESC').all();
  res.json(rows);
});

// Fallback: send index.html for any other route (single-page site)
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, '..', 'public', 'index.html'));
});

app.listen(PORT, () => {
  console.log(`EternalUnion server running on http://localhost:${PORT}`);
});
