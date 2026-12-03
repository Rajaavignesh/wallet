import type { AccountStore } from '../database/account-store.ts';
import { WalletError } from '../errors/wallet-error.ts';

function positivePaise(value: unknown): number {
  if (typeof value !== 'number' || !Number.isSafeInteger(value) || value <= 0) {
    throw new WalletError(400, 'amountPaise must be a positive safe integer');
  }
  return value;
}

function credit(balance: number, amount: number): number {
  const result = balance + amount;
  if (!Number.isSafeInteger(result)) throw new WalletError(409, 'Balance limit exceeded');
  return result;
}

export class WalletService {
  private readonly accounts: AccountStore;

  constructor(accounts: AccountStore) {
    this.accounts = accounts;
  }

  createAccount() {
    return this.accounts.create();
  }

  getBalance(id: unknown) {
    if (typeof id !== 'string' || !id) throw new WalletError(400, 'Account ID required');
    const balancePaise = this.accounts.getBalance(id);
    if (balancePaise === undefined) throw new WalletError(404, 'Account not found');
    return { id, balancePaise };
  }

  deposit(id: unknown, amountPaise: unknown) {
    const account = this.getBalance(id);
    const balancePaise = credit(account.balancePaise, positivePaise(amountPaise));
    this.accounts.setBalance(account.id, balancePaise);
    return { id: account.id, balancePaise };
  }

  transfer(fromAccountId: unknown, toAccountId: unknown, amountPaise: unknown) {
    const amount = positivePaise(amountPaise);
    const source = this.getBalance(fromAccountId);
    const destination = this.getBalance(toAccountId);
    if (source.id === destination.id) throw new WalletError(400, 'Choose two different accounts');
    if (source.balancePaise < amount) throw new WalletError(409, 'Insufficient funds');
    const credited = credit(destination.balancePaise, amount);

    // Both writes run in one event-loop turn after all checks succeed.
    this.accounts.setBalance(source.id, source.balancePaise - amount);
    this.accounts.setBalance(destination.id, credited);
    return { fromAccountId: source.id, toAccountId: destination.id, amountPaise: amount };
  }
}
