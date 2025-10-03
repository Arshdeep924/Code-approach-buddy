require('dotenv').config();
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const Cache = require('./cache');
const { callLLM } = require('./llm');

const app = express();
app.use(express.json());
app.use(cors());
app.use(cors({ origin: process.env.ALLOWED_ORIGINS?.split(',') || '*' }));
app.use(helmet());

const limiter = rateLimit({
  windowMs: 60 * 1000,
  max: process.env.RATE_LIMIT_PER_MIN || 120,
});
app.use(limiter);

const cache = new Cache(
  process.env.CACHE_MAX_ENTRIES || 2000,
  process.env.CACHE_TTL_MS || 24 * 60 * 60 * 1000
);

// root test
app.get('/', (req, res) => res.send('Code Approach Buddy API running'));

// get AI plans
app.post('/api/get_plans', async (req, res) => {
  try {
    const { problem } = req.body;
    if (!problem) return res.status(400).json({ error: 'Problem required' });

    const cached = cache.get(problem);
    if (cached) return res.json(cached);

    const result = await callLLM(problem);
    cache.set(problem, result);
    res.json(result);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'LLM request failed' });
  }
});

// score code
app.post('/api/score', (req, res) => {
  const { code } = req.body;
  if (!code) return res.status(400).json({ error: 'Code required' });

  let score = 50;
  if (code.includes('while') || code.includes('for')) score += 10;
  if (code.includes('Map') || code.includes('Hash')) score += 20;
  if (code.includes('sort')) score += 20;
  if (code.includes('O(n)')) score += 20;

  score = Math.min(100, Math.max(0, score));
  res.json({ score });
});

// start server
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Server listening on port ${PORT}`));
