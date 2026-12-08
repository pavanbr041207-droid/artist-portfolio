# API_DOCUMENTATION.md
No endpoints exist yet (S-001). Document each endpoint's request, response, auth and errors when built.

## Local admin API (S-005): http://127.0.0.1:3100, localhost only, not on the internet
All changes need headers `X-Admin-Request: 1` and a matching Origin. Everything except the first two needs the session cookie.
| Method and path | Purpose |
|---|---|
| GET /api/session | `{authenticated}` |
| POST /api/login | `{password}`. 200 sets the cookie. 401 wrong. 429 locked. |
| POST /api/logout | ends the session |
| GET /api/content | all content + list of unused pictures |
| PUT /api/content | validate and save all content. 400 `{errors:[...]}` in plain words |
| PUT /api/upload | raw picture bytes. 200 `{src}`. 400 wrong type. 413 over 2 MB |
| POST /api/unused/clean | delete pictures no page uses |
| GET /uploads/<16 hex>.<webp|jpg|png> | picture for the admin screen |
