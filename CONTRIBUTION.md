# Contributing to HM-Frontend

Thank you for considering a contribution to the HussleMatch frontend.

## Before you begin

- Read the repository README and Code of Conduct.
- Search existing issues and pull requests.
- For larger changes, open an issue first to discuss the problem and proposed solution.
- Check whether the backend API also needs to change.

## Local development

```bash
git clone https://github.com/Utopianboy99/HM-Frontend.git
cd HM-Frontend
npm install
```

Copy `.env.example` to `.env` and configure your Firebase web app settings and backend API URL. Never commit `.env` or real credentials.

Start the app:

```bash
npm run dev
```

## Make your change

Create a focused branch:

```bash
git switch -c feat/short-description
```

Use the existing React, TypeScript, Tailwind CSS and validation patterns where practical. Keep components focused, handle loading and error states, and consider keyboard navigation and accessible labels when building UI.

Do not put server secrets in frontend code or variables beginning with `VITE_`; those values are bundled for browser use.

## Checks

Before opening a pull request, run:

```bash
npm run lint
npm run build
```

Run end-to-end tests when relevant:

```bash
npm run e2e
```

If a check cannot be run, explain why in the pull request.

## Pull requests

Include:

- A clear summary of the change and the reason for it.
- Screenshots or a recording for meaningful visual changes.
- Steps to test the change.
- Any new or changed environment variables.
- Any backend endpoint or API contract changes.
- Known limitations or follow-up work.

Keep pull requests focused and avoid unrelated formatting changes.

## Commit messages

Use clear messages, for example:

- `feat: improve opportunity search filters`
- `fix: show an error when profile loading fails`
- `test: cover sign-in validation`
- `docs: explain frontend setup`

## Licence and contribution terms

By submitting a contribution, you agree that it may be distributed under this repository's MIT Licence. You confirm that you have the right to submit it and that you identify any third-party code or assets and their licences.
