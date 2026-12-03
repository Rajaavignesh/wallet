import express from 'express';
import { AccountStore } from './database/account-store.ts';
import { handleError } from './middleware/handle-error.ts';
import { createWalletRouter } from './routers/wallet-router.ts';
import { WalletService } from './services/wallet-service.ts';

export function createApp() {
  const app = express();
  const wallet = new WalletService(new AccountStore());
  app.use(express.json({ limit: '8kb' }));
  app.use(createWalletRouter(wallet));
  app.use(handleError);
  return app;
}
