import type { ErrorRequestHandler } from 'express';
import { WalletError } from '../errors/wallet-error.ts';

export const handleError: ErrorRequestHandler = (err, _req, res, _next) => {
  if (err instanceof WalletError) {
    res.status(err.status).json({ error: err.message });
  } else if (Number.isInteger(err.status) && err.status >= 400 && err.status < 500) {
    res.status(err.status).json({ error: 'Invalid request' });
  } else {
    res.status(500).json({ error: 'Internal server error' });
  }
};
