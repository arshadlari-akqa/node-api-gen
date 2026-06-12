# Node + Express JSON API

A minimal but well-structured Express API that always returns JSON.

## Getting started

```bash
npm install
npm run dev      # development (auto-reload with nodemon)
npm start        # production
```

Server starts on **http://localhost:3000** by default.  
Set `PORT` env var to override.

## Endpoints

| Method | URL | Description |
|--------|-----|-------------|
| GET | `/` | API info & available routes |
| GET | `/api/health` | Health check |
| GET | `/api/status` | Server status |
| GET | `/api/contact` | List contact submissions |
| POST | `/api/contact` | Submit contact form |

All responses follow the shape:

```json
{ "success": true, "data": { ... } }
{ "success": false, "error": { "message": "...", "status": 404 } }
```
