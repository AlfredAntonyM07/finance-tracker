# Personal Finance Tracker Frontend

This frontend is the React + Vite application for the Personal Finance Tracker web app.

## Local development

1. Start the backend API first from the `backend/` folder.
2. Open a new terminal in `frontend/`.
3. Install dependencies:
```bash
npm install
```
4. Start the Vite development server:
```bash
npm run dev
```

The frontend runs on **http://localhost:3000** and proxies API requests to `http://localhost:5000`.

## Notes

- The frontend uses `axios` with a token interceptor in `src/utils/api.js`.
- The app includes authentication, expense and income management, budgets, savings goals, charts, PDF export, and CSV export.
- For the complete backend setup, environment variables, and demo seeding instructions, see the repository root `README.md`.

## Docker deployment

This project supports containerized deployment via `docker-compose` from the repository root.

```bash
docker compose up --build
```

Then browse to `http://localhost:3000`.
