const express = require('express');
const router = express.Router();
const { query } = require('../db');
const verifyToken = require('../middleware/verifyToken');
const nodemailer = require('nodemailer');
const multer = require('multer');

// Configure Multer for memory storage (max 4 images)
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 } // 5MB limit per file
}).array('images', 4);

const stripQuotes = (val = '') => val.trim().replace(/^["']|["']$/g, '');

const escapeHtml = (str = '') =>
  String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');

function buildEmailContent({ name, email, subject, message, attachment_link }) {
  const safeName = escapeHtml(name);
  const safeEmail = escapeHtml(email);
  const safeSubject = escapeHtml(subject);
  const safeMessage = escapeHtml(message);
  const safeLink = attachment_link ? escapeHtml(attachment_link) : '';

  return {
    subject: `New Portfolio Message: ${subject}`,
    text:
      `You have received a new message from your portfolio contact form.\n\n` +
      `Name: ${name}\n` +
      `Email: ${email}\n` +
      `Subject: ${subject}\n\n` +
      (attachment_link ? `Reference Link: ${attachment_link}\n\n` : '') +
      `Message:\n${message}`,
    html: `
      <div style="font-family: sans-serif; max-width: 600px; line-height: 1.6;">
        <h2 style="color: #494bd6;">New Contact Message</h2>
        <p><strong>Name:</strong> ${safeName}</p>
        <p><strong>Email:</strong> ${safeEmail}</p>
        <p><strong>Subject:</strong> ${safeSubject}</p>
        <hr style="border: 0; border-top: 1px solid #eee; margin: 20px 0;" />
        <p style="white-space: pre-wrap;"><strong>Message:</strong><br/>${safeMessage}</p>
        ${safeLink ? `<p><strong>Reference Link:</strong> <a href="${safeLink}">${safeLink}</a></p>` : ''}
        <p style="color: #666; font-size: 0.8em; margin-top: 30px;">Sent from your Portfolio System.</p>
      </div>
    `,
  };
}

async function sendViaResend({ email, content, images }) {
  const apiKey = stripQuotes(process.env.RESEND_API_KEY);
  const payload = {
    from: stripQuotes(process.env.RESEND_FROM) || 'Portfolio Contact <onboarding@resend.dev>',
    to: ['saadiqbalbse067@gmail.com'],
    reply_to: email,
    subject: content.subject,
    text: content.text,
    html: content.html,
  };

  if (images.length > 0) {
    payload.attachments = images.map(file => ({
      filename: file.originalname,
      content: file.buffer.toString('base64'),
    }));
  }

  const response = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(payload),
  });

  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.message || JSON.stringify(data));
  }
  return data;
}

// Configure Nodemailer transporter (fallback for local dev when RESEND_API_KEY is not set)
const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: stripQuotes(process.env.EMAIL_USER),
    pass: stripQuotes(process.env.EMAIL_PASS),
  },
});

// POST /api/contact — save contact form submission and send email
router.post('/', (req, res) => {
  upload(req, res, async (err) => {
    // Extensive logging for debugging
    console.log('--- Incoming Contact Submission ---');
    console.log('Body:', JSON.stringify(req.body, null, 2));
    console.log('Files count:', req.files ? req.files.length : 0);

    if (err instanceof multer.MulterError) {
      console.error('Multer Error:', err.message);
      return res.status(400).json({ error: `File upload error: ${err.message}` });
    } else if (err) {
      console.error('Upload Error:', err.message);
      return res.status(500).json({ error: 'Server error during upload' });
    }

    try {
      const { name, email, subject, message, attachment_link } = req.body;
      const images = req.files || [];

      if (!name || !email || !subject || !message) {
        console.warn('Missing required fields:', { name, email, subject, message });
        return res.status(400).json({ error: 'All fields (name, email, subject, message) are required' });
      }

      // 1. Save to Database (Postgres Syntax)
      await query(
        `INSERT INTO contacts (full_name, email, subject, message, attachment_link)
         VALUES ($1, $2, $3, $4, $5)`,
        [name, email, subject, message, attachment_link || null]
      );

      // 2. Send Email Notification (Resend HTTPS API preferred for Render; Nodemailer fallback)
      const content = buildEmailContent({ name, email, subject, message, attachment_link });

      try {
        if (process.env.RESEND_API_KEY) {
          const result = await sendViaResend({ email, content, images });
          console.log('✅ Email sent via Resend:', result.id);
        } else {
          await transporter.sendMail({
            from: `"Portfolio Contact" <${stripQuotes(process.env.EMAIL_USER)}>`,
            to: 'saadiqbalbse067@gmail.com',
            subject: content.subject,
            text: content.text,
            html: content.html,
            attachments: images.map(file => ({
              filename: file.originalname,
              content: file.buffer,
            })),
            replyTo: email,
          });
          console.log('✅ Email sent via Nodemailer');
        }
      } catch (mailErr) {
        console.error('❌ Email Send Error:', mailErr.message);
      }

      res.status(201).json({ message: 'Message received! I will get back to you soon.' });
    } catch (saveErr) {
      console.error('POST /api/contact error:', saveErr.message);
      res.status(500).json({ error: 'Failed to save contact message' });
    }
  });
});

// GET /api/contact — admin: view all submissions (Secured)
router.get('/', verifyToken, async (req, res) => {
  try {
    const result = await query(
      `SELECT id, full_name, email, subject,
              to_char(submitted_at, 'YYYY-MM-DD HH24:MI') AS submitted_at
       FROM contacts
       ORDER BY submitted_at DESC`
    );
    res.json(result.rows);
  } catch (err) {
    console.error('GET /api/contact error:', err.message);
    res.status(500).json({ error: 'Failed to fetch contacts' });
  }
});

module.exports = router;
