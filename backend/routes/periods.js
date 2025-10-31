const express = require('express');
const router = express.Router();
const db = require('../db');
const { analyzePeriods } = require('../predictor');

const jwt = require('jsonwebtoken');
require('dotenv').config();
const JWT_SECRET = process.env.JWT_SECRET || 'dev-secret-change-me';
function auth(req,res,next){
  const h = req.headers.authorization;
  if (!h) return res.status(401).json({error:'no auth'});
  const token = h.split(' ')[1];
  try {
    const user = jwt.verify(token, JWT_SECRET);
    req.user = user;
    next();
  } catch(e){ res.status(401).json({error:'invalid token'}) }
}

router.use(auth);

router.get('/', (req,res)=> {
  const rows = db.getPeriodsByUser(req.user.id);
  res.json(rows);
});

router.post('/', (req,res)=>{
  const { start_date, length=5, notes='', symptoms } = req.body;
  const id = db.addPeriod(req.user.id, start_date, length, notes, JSON.stringify(symptoms||{}));
  res.json({ id });
});

router.delete('/:id', (req,res)=>{
  const changes = db.deletePeriodByIdAndUser(Number(req.params.id), req.user.id);
  res.json({ deleted: changes });
});

router.get('/predict', (req,res)=>{
  const rows = db.getPeriodsByUser(req.user.id).map(r => ({ start_date: r.start_date, length: r.length }));
  const prediction = analyzePeriods(rows);
  res.json({ prediction });
});

router.get('/export', (req,res)=>{
  const rows = db.getPeriodsByUser(req.user.id);
  let csv = 'id,start_date,length,notes,symptoms,created_at\n';
  for (const r of rows) csv += `${r.id},${r.start_date},${r.length},"${(r.notes||'').replace(/"/g,'""')}","${(r.symptoms||'').replace(/"/g,'""')}",${r.created_at}\n`;
  res.setHeader('Content-Disposition','attachment; filename=periods.csv');
  res.setHeader('Content-Type','text/csv');
  res.send(csv);
});

module.exports = router;
