import type { Request, Response } from 'express';
import type { WalletService } from '../services/wallet-service.ts';

export function createWalletController(wallet: WalletService) {
  return {
    createAccount(_req: Request, res: Response) {
      res.status(201).json(wallet.createAccount());
    },
    getBalance(req: Request, res: Response) {
      res.json(wallet.getBalance(req.params.id));
    },
    deposit(req: Request, res: Response) {
      res.json(wallet.deposit(req.params.id, req.body?.amountPaise));
    },
    transfer(req: Request, res: Response) {
      const { fromAccountId, toAccountId, amountPaise } = req.body ?? {};
      res.json(wallet.transfer(fromAccountId, toAccountId, amountPaise));
    }
  };
}
