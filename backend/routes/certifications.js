const express = require('express');
const router = express.Router();
const { query } = require('../db');
const verifyToken = require('../middleware/verifyToken');

// GET /api/certifications - Fetch all certifications
router.get('/', async (req, res) => {
  try {
    const result = await query('SELECT * FROM certifications ORDER BY id ASC');
    res.json(result.rows);
  } catch (err) {
    console.error('GET /api/certifications error:', err.message);
    res.status(500).json({ error: 'Failed to fetch certifications', details: err.message });
  }
});

// POST /api/certifications - Create a new certification (admin only)
router.post('/', verifyToken, async (req, res) => {
  try {
    const { title, issuer, description, image_url, credential_url, issue_date } = req.body;
    if (!title || !issuer) {
      return res.status(400).json({ error: 'Title and Issuer are required' });
    }

    const result = await query(
      `INSERT INTO certifications (title, issuer, description, image_url, credential_url, issue_date)
       VALUES ($1, $2, $3, $4, $5, $6)
       RETURNING *`,
      [title, issuer, description || '', image_url || '', credential_url || '', issue_date || '']
    );

    res.status(201).json(result.rows[0]);
  } catch (err) {
    console.error('POST /api/certifications error:', err.message);
    res.status(500).json({ error: 'Failed to create certification', details: err.message });
  }
});

// PUT /api/certifications/:id - Update certification (admin only)
router.put('/:id', verifyToken, async (req, res) => {
  try {
    const { id } = req.params;
    const { title, issuer, description, image_url, credential_url, issue_date } = req.body;

    const result = await query(
      `UPDATE certifications
       SET title = $1, issuer = $2, description = $3, image_url = $4, credential_url = $5, issue_date = $6
       WHERE id = $7
       RETURNING *`,
      [title, issuer, description, image_url, credential_url, issue_date, id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Certification not found' });
    }

    res.json(result.rows[0]);
  } catch (err) {
    console.error('PUT /api/certifications/:id error:', err.message);
    res.status(500).json({ error: 'Failed to update certification', details: err.message });
  }
});

// DELETE /api/certifications/:id - Delete certification (admin only)
router.delete('/:id', verifyToken, async (req, res) => {
  try {
    const { id } = req.params;
    const result = await query('DELETE FROM certifications WHERE id = $1 RETURNING *', [id]);

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Certification not found' });
    }

    res.json({ message: 'Certification deleted successfully' });
  } catch (err) {
    console.error('DELETE /api/certifications/:id error:', err.message);
    res.status(500).json({ error: 'Failed to delete certification', details: err.message });
  }
});

module.exports = router;
