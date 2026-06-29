import express from 'express';
import vinRoutes from './routes/vinRoutes.js';
import plateRoutes from './routes/plateRoutes.js';

const app = express();

app.use(express.json());

app.use('/api/decode', vinRoutes);
app.use('/api/plate', plateRoutes);

app.use((req, res) => {
  res.status(404).json({ error: 'Not Found', message: `Route ${req.method} ${req.path} not found` });
});

// eslint-disable-next-line no-unused-vars
app.use((err, req, res, next) => {
  const isTimeout = err.code === 'ECONNABORTED' || err.code === 'ETIMEDOUT';
  const isNetworkError = err.code === 'ENOTFOUND' || err.code === 'ECONNREFUSED';

  if (isTimeout) {
    return res.status(504).json({ error: 'Gateway Timeout', message: 'Upstream API timed out.' });
  }
  if (isNetworkError) {
    return res.status(503).json({ error: 'Service Unavailable', message: 'Could not reach upstream API.' });
  }

  const status = err.status || 500;
  res.status(status).json({ error: status === 500 ? 'Internal Server Error' : err.error || 'Error', message: err.message });
});

export default app;
