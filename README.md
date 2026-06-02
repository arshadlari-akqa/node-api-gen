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
| GET | `/api/users` | List all users |
| GET | `/api/users/:id` | Get user by ID |
| POST | `/api/users` | Create a user (`{ name, email, role? }`) |
| PUT | `/api/users/:id` | Update a user |
| DELETE | `/api/users/:id` | Delete a user |

All responses follow the shape:

```json
{ "success": true, "data": { ... } }
{ "success": false, "error": { "message": "...", "status": 404 } }
```
