import express from 'express';
import cors from 'cors';
import routes from './routes.js';

const app = express();
app.use(cors());
app.use(express.json({ limit: '10kb' }));
app.use('/api/applications', routes);
app.use((req, res) => res.status(404).json({ error: 'Route not found' }));

// Express 5 forwards errors from async handlers here.
app.use((err, req, res, next) => {
  if (err.name === 'ValidationError' || err.name === 'CastError') {
    const message = Object.values(err.errors ?? {}).map((e) => e.message).join(', ');
    return res.status(400).json({ error: message || 'Invalid value' });
  }
  if (err.status && err.status < 500) return res.status(err.status).json({ error: 'Invalid request body' });
  console.error(err);
  res.status(500).json({ error: 'Something went wrong on the server' });
});

export default app;
