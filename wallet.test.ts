import assert from 'node:assert/strict';
import { once } from 'node:events';
import { test, type TestContext } from 'node:test';
import type { AddressInfo } from 'node:net';
import { createApp } from './app.ts';

async function fixture(t: TestContext) {
  const server = createApp().listen(0, '127.0.0.1');
  t.after(() => server[Symbol.asyncDispose]());
  await once(server, 'listening');
  const base = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
  const post = (path: string, body = {}) => fetch(base + path, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body)
  });
  async function account() {
    const response = await post('/accounts');
    assert.equal(response.status, 201);
    const { id, balancePaise } = await response.json();
    assert.equal(balancePaise, 0);
    return id as string;
  }
  const fromAccountId = await account();
  const toAccountId = await account();
  const deposit = await post(`/accounts/${fromAccountId}/deposits`, { amountPaise: 100 });
  assert.equal(deposit.status, 200);
  async function balance(id: string) {
    const response = await fetch(`${base}/accounts/${id}/balance`);
    assert.equal(response.status, 200);
    return (await response.json()).balancePaise;
  }
  return {
    transfer: (amountPaise: number) => post('/transfers', { fromAccountId, toAccountId, amountPaise }),
    balances: () => Promise.all([balance(fromAccountId), balance(toAccountId)])
  };
}

test('transfer credits the recipient and debits the sender', async t => {
  const wallet = await fixture(t);
  assert.equal((await wallet.transfer(35)).status, 200);
  assert.deepEqual(await wallet.balances(), [65, 35]);
});

test('insufficient funds leave both balances intact', async t => {
  const wallet = await fixture(t);
  const refused = await wallet.transfer(101);
  assert.equal(refused.status, 409);
  assert.deepEqual(await refused.json(), { error: 'Insufficient funds' });
  assert.deepEqual(await wallet.balances(), [100, 0]);
});

test('concurrent transfers conserve paise and stop at zero', async t => {
  const wallet = await fixture(t);
  const results = await Promise.all(Array.from({ length: 12 }, () => wallet.transfer(10)));
  assert.deepEqual(results.map(r => r.status).sort(), [...Array(10).fill(200), 409, 409]);
  assert.deepEqual(await wallet.balances(), [0, 100]);
});
