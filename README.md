# HussleMatch Frontend

The frontend application for **HussleMatch**, a South African opportunity and networking platform.

This project provides the web interface through which users interact with HussleMatch. It is built with React, TypeScript, Vite and Tailwind CSS.

## Tech stack

- React 19
- TypeScript
- Vite
- Tailwind CSS 3
- React Router
- Firebase client SDK for authentication
- Zod for schema validation
- Playwright for end-to-end testing

## Requirements

- Git
- Node.js (use a currently supported LTS release)
- npm
- Access to the Firebase project used for your development environment
- A running HussleMatch backend API for features that require server data

## Getting started

### 1. Clone the repository

You can clone this repository on its own:

```bash
git clone https://github.com/Utopianboy99/HM-Frontend.git
cd HM-Frontend
```

Or clone the complete workspace using the [monorepo repository](https://github.com/Utopianboy99/HussleMatch-Monorepo).

### 2. Install dependencies

```bash
npm install
```

### 3. Configure environment variables

Copy the example file:

```bash
cp .env.example .env
```

On Windows PowerShell:

```powershell
Copy-Item .env.example .env
```

Set the Firebase client configuration values and the backend URL in `.env`.

| Variable | Purpose |
|---|---|
| `VITE_FIREBASE_API_KEY` | Firebase web app API key |
| `VITE_FIREBASE_AUTH_DOMAIN` | Firebase authentication domain |
| `VITE_FIREBASE_PROJECT_ID` | Firebase project ID |
| `VITE_FIREBASE_STORAGE_BUCKET` | Firebase storage bucket |
| `VITE_FIREBASE_MESSAGING_SENDER_ID` | Firebase messaging sender ID |
| `VITE_FIREBASE_APP_ID` | Firebase web app ID |
| `VITE_FIREBASE_MEASUREMENT_ID` | Firebase measurement ID, if configured |
| `VITE_API_BASE_URL` | Base URL of the HussleMatch backend API |

Vite exposes variables prefixed with `VITE_` to browser-side code. **Never put private keys, service-account credentials, database passwords or other server secrets in frontend environment variables.**

The frontend currently defaults to `http://localhost:3001` for its API URL. Make sure the backend is configured to listen on the same port, or set `VITE_API_BASE_URL` to the actual backend address.

### 4. Start the development server

```bash
npm run dev
```

Vite is configured to use:

```text
http://localhost:5173
```

## Available scripts

| Command | Description |
|---|---|
| `npm run dev` | Start the Vite development server |
| `npm run build` | Run TypeScript project checks and build the app |
| `npm run lint` | Run ESLint |
| `npm run preview` | Preview the production build |
| `npm run e2e` | Run Playwright end-to-end tests |

Run the relevant checks before submitting a pull request.

## Authentication and API requests

The frontend uses Firebase Authentication. API requests are handled through the shared HTTP client, which obtains a current Firebase ID token and sends it as a Bearer token for authenticated requests.

The backend must verify the token and enforce permissions. Hiding a button or route in the frontend is not a replacement for backend authorisation.

## Project structure

The source code is organised under `src/`, including API helpers, Firebase setup, reusable components, hooks, pages and validation schemas. The exact structure may evolve as the application grows.

## Contributing

Contributions are welcome. Read [CONTRIBUTION.md](./CONTRIBUTION.md) before opening a pull request. Follow the [Code of Conduct](./CODE_OF_CONDUCT.md).

## Security

Do not report vulnerabilities in public issues. Follow the instructions in [SECURITY.md](./SECURITY.md).

## Licence

This project is licensed under the MIT Licence. See [LICENSE](./LICENSE).

## Related repository

The backend API is maintained separately:

https://github.com/Utopianboy99/HM-Backend

The combined development workspace is:

https://github.com/Utopianboy99/HussleMatch-Monorepo
