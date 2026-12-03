import { randomUUID } from 'node:crypto';

export class AccountStore {
  private balances = new Map<string, number>();

  create() {
    const id = randomUUID();
    this.balances.set(id, 0);
    return { id, balancePaise: 0 };
  }

  getBalance(id: string) {
    return this.balances.get(id);
  }

  setBalance(id: string, balancePaise: number) {
    this.balances.set(id, balancePaise);
  }
}
