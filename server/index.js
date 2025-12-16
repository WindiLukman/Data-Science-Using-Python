const express = require('express');
const cors = require('cors');
const path = require('path');
const { loadData } = require('./dataLoader');

const app = express();
const PORT = process.env.PORT || 4000;

app.use(cors());
app.use(express.json());

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

app.get('/api/data', (req, res) => {
  const refresh = String(req.query.refresh).toLowerCase() === 'true';
  try {
    const payload = loadData({ refresh });
    res.json(payload);
  } catch (err) {
    console.error('Failed to load data', err);
    res.status(500).json({ error: err.message || 'Unknown error loading data' });
  }
});

// Optional: serve raw CSVs in case you want to inspect them from the browser
app.use('/public-data', express.static(path.join(__dirname, '..', 'data')));

app.listen(PORT, () => {
  console.log(`Express API running on http://localhost:${PORT}`);
});
