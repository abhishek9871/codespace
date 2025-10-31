const express = require('express');
const router = express.Router();
const db = require('../db');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
require('dotenv').config();

const JWT_SECRET = process.env.JWT_SECRET || 'dev-secret-change-me';

router.post('/register', async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) return res.status(400).json({ error: 'email+password required' });
  const hash = await bcrypt.hash(password, 10);
  try {
    const existing = db.getUserByEmail(email.toLowerCase());
    if (existing) return res.status(400).json({ error: 'email in use' });
    const id = db.createUser(email.toLowerCase(), hash);
    const user = { id, email: email.toLowerCase() };
    const token = jwt.sign(user, JWT_SECRET);
    res.json({ token, user });
  } catch (e) {
    res.status(400).json({ error: 'could not create user' });
  }
});

router.post('/login', async (req, res) => {
  const { email, password } = req.body;
  const row = db.getUserByEmail(email.toLowerCase());
  if (!row) return res.status(401).json({ error: 'invalid creds' });
  const ok = await bcrypt.compare(password, row.password_hash);
  if (!ok) return res.status(401).json({ error: 'invalid creds' });
  const user = { id: row.id, email: row.email };
  const token = jwt.sign(user, JWT_SECRET);
  res.json({ token, user });
});

module.exports = router;
