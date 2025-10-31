const express = require('express');
const cors = require('cors');
require('dotenv').config();
const PORT = process.env.PORT || 4000;

const app = express();
app.use(cors());
app.use(express.json());

// initialize DB and tables
require('./models');

app.use('/api/auth', require('./routes/auth'));
app.use('/api/periods', require('./routes/periods'));

// Serve frontend static build if present
const path = require('path');
const fs = require('fs');
const distPath = path.join(__dirname, '..', 'frontend', 'dist');
if (fs.existsSync(distPath)) {
  app.use(express.static(distPath));
  // For any non-API route, serve index.html
  app.get('*', (req, res, next) => {
    if (req.path.startsWith('/api/')) return next();
    res.sendFile(path.join(distPath, 'index.html'));
  });
}

// simple server-side reminder job (logs)
const cron = require('node-cron');
const db = require('./db');
const { analyzePeriods } = require('./predictor');

cron.schedule('0 8 * * *', () => {
  // Adapt reminder job to use JSON DB API
  // db provides getAllUsersSummary and getPeriodsByUser
  
  try {
    const users = db.getAllUsersSummary();
    for (const u of users) {
      const rows = db.getPeriodsByUser(u.id).map(r => ({ start_date: r.start_date, length: r.length }));
      const pred = analyzePeriods(rows);
      if (!pred) continue;
      const now = new Date().toISOString().slice(0,10);
      const daysTo = (new Date(pred.nextPeriodStart) - new Date(now))/(1000*60*60*24);
      if (daysTo <= 3) {
        console.log(`[reminder] user ${u.email} has predicted period start ${pred.nextPeriodStart} (in ${Math.ceil(daysTo)}d)`);
      }
    }
  } catch(e){ console.error('reminder job error', e) }
});

app.get('/api/ping', (req,res) => res.json({ ok: true }));

app.listen(PORT, ()=> console.log(`Backend running on http://localhost:${PORT}`));
