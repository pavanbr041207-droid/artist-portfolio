# DATABASE_SCHEMA.md  (updated 2026-11-24)
There is no database. All content is one JSON file, `content/site.json`, plus picture files in `public/uploads/`.
The exact shape and every rule (limits, required fields, picture address pattern) are in `src/content/schema.ts` and are tested by `tests/content.test.ts`.
Top level: `settings`, `contact`, `about`, `series`, `artworks`, `achievements`, `services`, `steps`.
If a database is added later (D-008) this shape moves into tables almost one to one.
