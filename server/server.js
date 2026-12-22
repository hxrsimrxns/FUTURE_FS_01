require('dotenv').config();
const express = require('express');
const cors = require('cors');
const fs = require('fs');
const path = require('path');
const nodemailer = require('nodemailer');

const app = express();
const PORT = process.env.PORT || 3000;
const DATA_FILE = path.join(__dirname, 'messages.json');

app.use(express.json({ limit: '10kb' }));
app.use(cors({ origin: process.env.ALLOWED_ORIGIN || '*' }));

// very small rate limiter: max 5 messages per IP every 10 minutes
const hits = new Map();
function rateLimit(req, res, next) {
  const now = Date.now();
  const windowMs = 10 * 60 * 1000;
  const list = (hits.get(req.ip) || []).filter(t => now - t < windowMs);
  if (list.length >= 5) {
    return res.status(429).json({ error: 'Too many messages. Please try again later.' });
  }
  list.push(now);
  hits.set(req.ip, list);
  next();
}

function saveMessage(entry) {
  let all = [];
  try { all = JSON.parse(fs.readFileSync(DATA_FILE, 'utf8')); } catch (e) { /* first run */ }
  all.push(entry);
  fs.writeFileSync(DATA_FILE, JSON.stringify(all, null, 2));
}

function escapeHtml(s) {
  return String(s).replace(/[&<>"']/g, ch => (
    { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]
  ));
}

// only create the mail transport if credentials exist, so the app still runs without them
let transporter = null;
if (process.env.SMTP_USER && process.env.SMTP_PASS) {
  transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST || 'smtp.gmail.com',
    port: Number(process.env.SMTP_PORT) || 465,
    secure: (process.env.SMTP_PORT || '465') === '465',
    auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS }
  });
}

app.get('/api/health', (req, res) => res.json({ ok: true }));

app.post('/api/contact', rateLimit, async (req, res) => {
  const { name = '', email = '', message = '', website = '' } = req.body || {};

  // honeypot: pretend success so bots do not learn anything
  if (website) return res.json({ ok: true });

  if (!name.trim() || !message.trim()) {
    return res.status(400).json({ error: 'Name and message are required.' });
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return res.status(400).json({ error: 'Please enter a valid email address.' });
  }
  if (name.length > 80 || message.length > 2000) {
    return res.status(400).json({ error: 'Message is too long.' });
  }

  const entry = {
    id: Date.now(),
    name: name.trim(),
    email: email.trim(),
    message: message.trim(),
    receivedAt: new Date().toISOString()
  };

  saveMessage(entry);

  if (transporter) {
    try {
      await transporter.sendMail({
        from: '"Portfolio" <' + process.env.SMTP_USER + '>',
        to: process.env.NOTIFY_EMAIL || process.env.SMTP_USER,
        replyTo: entry.email,
        subject: 'New portfolio message from ' + entry.name,
        html:
          '<p><b>Name:</b> ' + escapeHtml(entry.name) + '</p>' +
          '<p><b>Email:</b> ' + escapeHtml(entry.email) + '</p>' +
          '<p><b>Message:</b><br>' + escapeHtml(entry.message).replace(/\n/g, '<br>') + '</p>'
      });
    } catch (err) {
      // the message is already saved, so do not fail the visitor's request
      console.error('Email failed:', err.message);
    }
  } else {
    console.log('SMTP not configured, message saved only:', entry.name);
  }

  res.json({ ok: true });
});

app.listen(PORT, () => console.log('Server running on port ' + PORT));
