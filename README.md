# Paise wallet

A small Express API written in TypeScript. Accounts start at zero and hold balances in whole paise (100 paise = ₹1). A transfer moves paise between two accounts in a single operation.

## Run locally

With Node.js 24 or later, run these commands from the project root.

```sh
npm ci
npm start
```

The default address is `http://localhost:3000`. Set the `PORT` environment variable before starting the server to use another port.

## API

Send request bodies as `application/json`. Use the account IDs returned by `POST /accounts` in subsequent requests.

| Method and path | Request body | Success response |
| --- | --- | --- |
| `POST /accounts` | None | `201` with `id` and `balancePaise` |
| `POST /accounts/:id/deposits` | `{"amountPaise":1000}` | `200` with `id` and the updated `balancePaise` |
| `POST /transfers` | `{"fromAccountId":"<sender id>","toAccountId":"<recipient id>","amountPaise":250}` | `200` with both account IDs and the transferred `amountPaise` |
| `GET /accounts/:id/balance` | None | `200` with `id` and `balancePaise` |

Amounts must be positive safe integers, and balances can grow up to `Number.MAX_SAFE_INTEGER` paise. A transfer above the sender’s balance returns HTTP `409` with `{"error":"Insufficient funds"}` and preserves both balances.

## Try a transfer in PowerShell

With the service running, open a second terminal. This example deposits 1,000 paise, transfers 250, then reads both balances.

```powershell
$base = 'http://localhost:3000'
$sender = Invoke-RestMethod -Method Post -Uri "$base/accounts"
$recipient = Invoke-RestMethod -Method Post -Uri "$base/accounts"

Invoke-RestMethod -Method Post -Uri "$base/accounts/$($sender.id)/deposits" -ContentType 'application/json' -Body '{"amountPaise":1000}'

$transfer = @{
    fromAccountId = $sender.id
    toAccountId = $recipient.id
    amountPaise = 250
} | ConvertTo-Json
Invoke-RestMethod -Method Post -Uri "$base/transfers" -ContentType 'application/json' -Body $transfer

(Invoke-RestMethod -Uri "$base/accounts/$($sender.id)/balance").balancePaise    # 750
(Invoke-RestMethod -Uri "$base/accounts/$($recipient.id)/balance").balancePaise # 250
```

## Project layout

| Location | Responsibility |
| --- | --- |
| `server.ts` | Starts the HTTP listener |
| `app.ts` | Creates the store and service, then registers routes and middleware |
| `routers/` | Maps HTTP methods and paths to controller handlers |
| `controllers/` | Reads request data and sends JSON responses |
| `services/` | Validates amounts and applies deposit and transfer rules |
| `database/` | Creates account IDs and stores balances in memory |
| `errors/`, `middleware/` | Define wallet errors and translate errors into HTTP responses |
| `wallet.test.ts` | Exercises the wallet through its HTTP endpoints |

Balances live in one Node.js process and reset on restart. Each successful deposit or transfer applies once per request, so retrying it can move money again.

## Verification

Run `npm test` for the HTTP tests and `npm run typecheck` for the TypeScript check. The tests cover a successful transfer, refusal for insufficient funds, and simultaneous transfers competing for the same balance.
