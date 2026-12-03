import { Router } from 'express';
import { createWalletController } from '../controllers/wallet-controller.ts';
import type { WalletService } from '../services/wallet-service.ts';

export function createWalletRouter(wallet: WalletService) {
  const router = Router();
  const controller = createWalletController(wallet);
  router.post('/accounts', controller.createAccount);
  router.get('/accounts/:id/balance', controller.getBalance);
  router.post('/accounts/:id/deposits', controller.deposit);
  router.post('/transfers', controller.transfer);
  return router;
}
