# Vibely

A small social network: short posts, photos, favorites, profiles, follows and private messages. New posts and messages appear without reloading the page.

## Stack

| Part    | Technologies                                              |
| ------- | --------------------------------------------------------- |
| Server  | NestJS, TypeScript, TypeORM, PostgreSQL, Redis, Socket.IO |
| Client  | Next.js, React, TanStack Query, Tailwind CSS, Motion      |
| Shared  | Zod schemas and types used by both sides                  |
| Tests   | Vitest, supertest, Playwright                             |
| Hosting | Vercel, Neon, Upstash, Vercel Blob, GitHub Actions        |

## Run locally

You need Node.js 24 and Docker.

1. Install packages: `npm install`
2. Copy `server/.env.example` to `server/.env` and fill in the values. `BLOB_READ_WRITE_TOKEN` comes from a public Vercel Blob store. `SMTP_USER` and `SMTP_PASS` are needed only for a real mail server, not for Mailpit.
3. Start PostgreSQL, Redis and Mailpit: `npm run db:up`
4. Create the tables: `npm run migration:run -w server`
5. Add demo users: `npm run seed`
6. Start the server and the client in two terminals: `npm run dev:server` and `npm run dev:client`

| Address                        | What is there               |
| ------------------------------ | --------------------------- |
| http://localhost:3000          | Application                 |
| http://localhost:3001/api-docs | API documentation (Swagger) |
| http://localhost:8025          | Emails (Mailpit)            |

## Demo users

`olena`, `maksym`, `iryna`, `taras`, `sofia`, `danylo`, `marta`, `andrii`. They share one password, `SEED_PASSWORD` from `server/.env`. Running the seed again restores their original data.

## Tests

| Command                             | What it checks                                |
| ----------------------------------- | --------------------------------------------- |
| `npm test`                          | Unit tests of services                        |
| `npm run test:api`                  | API with a real database and Redis            |
| `npm run build && npm run test:e2e` | Main scenarios in a browser, needs demo users |

Install the browser once before the first run: `npx playwright install chromium`

## Structure

```
server/src/
  auth/       registration, login, sessions, guards
  users/      profiles, search, follows
  posts/      feed, search, favorites
  messages/   private conversations
  realtime/   Socket.IO events
  storage/    image uploads
  database/   entities, migrations, demo data
client/src/
  app/        pages
  components/ interface parts
  lib/        requests, session, realtime
shared/src/   Zod schemas and types
e2e/          browser tests
```
