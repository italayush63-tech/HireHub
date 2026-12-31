# HireHub Frontend

HireHub is a job-search interface built with Next.js, React, and TypeScript.
This repository contains the frontend only. The backend API is not included.

## Run locally

Requirements: Node.js and npm.

```powershell
npm install
npm run dev
```

Open `http://localhost:3000`.

The frontend reads `NEXT_PUBLIC_API_URL` from `.env.local`. Copy
`.env.example` to `.env.local` and set it to an available API URL ending in
`/api`. Live job listings, login, saved jobs, and applications require an API;
the frontend can build without one, but those features will not work.

## Checks

```powershell
npm run lint
npx tsc --noEmit
npm run build
```
