# AI Investment Dashboard

Line charts for the three CSVs in `data/`, powered by a Python processing step, an Express API, and a Next.js frontend.

## Prerequisites
- Node.js 18+ and npm
- Python 3 (available as `python`, `python3`, or `py` on PATH)

## Setup
```bash
npm install
```

## Run in development
Runs Express on port 4000 and Next.js on port 3000.
```bash
npm run dev
```

## API
- `GET http://localhost:4000/api/data` – return cached processed data.
- `GET http://localhost:4000/api/data?refresh=true` – reprocess CSVs via Python before responding.
- `GET http://localhost:4000/api/health` – simple health check.

## Process data manually
```bash
npm run process-data
```

## Deployment notes
- Build the frontend with `npm run build`; start it with `npm start` (backend would still need to run via `npm run server` or a process manager).
- CSVs live in `data/`; the Python script reads from there by default or a `--data-dir` argument.
