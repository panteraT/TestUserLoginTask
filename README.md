# NodejsRestApi

Express + MySQL REST API (JWT, refresh tokens, file storage).

## Setup

```bash
npm install
```

Copy `.env.example` to `.env` and specify `DB_*`, `JWT_SECRET`, etc.

```bash
npm run migrate
npm run dev
```

Default: `http://localhost:3000`



## Migrations 

The database schema is extracted into SQL files in `migrations/` for ease of development and project delivery. Separate migration packages (Knex, Sequelize, TypeORM, etc.) were not included: they are launched via `migrations/run.js` on an already installed `mysql2` and built-in Node modules (`fs`, `path`).



## Auth headers

- `Authorization: Bearer <token>` — protected routes
- `X-Device-Id` — device id (optional on signup/signin; returned in response if generated)
