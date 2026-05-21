# NodejsRestApi

Express + MySQL REST API (JWT, refresh tokens, file storage).

## Setup

```bash
npm install
cp .env.example .env   # set DB_* and secrets
npm run migrate
npm run dev
```

Default: `http://localhost:3000`

**Migrations** use `CREATE TABLE IF NOT EXISTS`. To recreate tables after SQL changes: drop `files`, `tokens`, `users`, then run `npm run migrate` again.



## Auth headers

- `Authorization: Bearer <token>` — protected routes
- `X-Device-Id` — device id (optional on signup/signin; returned in response if generated)
