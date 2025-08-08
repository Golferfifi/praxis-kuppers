# Praxis Dr. Agnes Küppers – Full-Stack Website

Express + EJS + SQLite + Nodemailer + Multer (Uploads) + Helmet + CSRF + Rate-Limit.
Ideal zum Hosten bei Railway/Render/Fly/Hetzner oder eigenem Server.

## Quickstart

```bash
cp .env.example .env
# .env Werte ergänzen (SMTP, Admin, Telefonnummer/E-Mail etc.)
npm i
npm run dev
# http://localhost:8080
```

**Admin-Login:** E-Mail/Passwort aus `.env` (wird beim ersten Start angelegt).

## Deploy mit Docker
```bash
docker build -t kuppers .
docker run -p 8080:8080 -v $(pwd)/data:/app/data --env-file .env kuppers
```

## Features
- Kontaktformular → speichert in SQLite und schickt E-Mail (Nodemailer)
- Admin: Nachrichten einsehen + Export (CSV/JSON), Galerie-Uploads, Passwort ändern
- Admin: **Einstellungen** (Adresse, Telefon, E-Mail, Kammer, Haftpflicht, USt-ID, Map-Koordinaten)
- **Geocoding**: Admin kann Adresse mit einem Klick in Koordinaten umwandeln (Nominatim)
- DSGVO: CSRF, Rate-Limit, Sessions, keine Tracker. Fonts extern weglassen oder lokal hosten.
