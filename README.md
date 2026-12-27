# AI Game Art Factory

Cross-game AI game art generation and asset management platform.

## Vision
A mobile-friendly, cross-game workspace for creating, reviewing, organizing, versioning, and exporting 2D/3D game art.

## Initial projects
- **Apocalypse Survival** — Stylized Semi-Realistic 3D Anime RPG.
- **New City Plan** — Realistic modern 3D Asian city.

## Development principles
- Keep each game's visual profile isolated.
- Track asset source, license, status, and versions.
- Never label an asset commercially usable without verified rights.
- Keep AI provider credentials on the server; never expose secrets in frontend code.
- Build a usable mobile-first web prototype before adding paid AI integrations.

## Stack
- Frontend: React + TypeScript + Vite
- Backend (planned): Python + FastAPI
- Database (planned): PostgreSQL
- Asset storage (planned): S3-compatible object storage

## Current milestone
Milestone 1: mobile-first studio dashboard and local asset-library prototype.

## Run locally
```bash
npm install
npm run dev
```
