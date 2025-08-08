import Database from 'better-sqlite3';
import bcrypt from 'bcrypt';
import { config } from './config.js';

const db = new Database('./data/praxis.db');

const migrations = `
PRAGMA journal_mode = WAL;

CREATE TABLE IF NOT EXISTS users (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  email TEXT UNIQUE NOT NULL,
  password_hash TEXT NOT NULL,
  created_at TEXT DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS messages (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  message TEXT,
  consent INTEGER DEFAULT 0,
  ip TEXT,
  user_agent TEXT,
  created_at TEXT DEFAULT (datetime('now')),
  read_at TEXT
);

CREATE TABLE IF NOT EXISTS gallery (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  filename TEXT NOT NULL,
  caption TEXT,
  created_at TEXT DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS settings (
  key TEXT PRIMARY KEY,
  value TEXT
);
`;

db.exec(migrations);

// helper
export function getSetting(key, fallback=null){
  const row = db.prepare('SELECT value FROM settings WHERE key=?').get(key);
  return row ? JSON.parse(row.value) : fallback;
}
export function setSetting(key, value){
  const val = JSON.stringify(value);
  db.prepare('INSERT INTO settings (key,value) VALUES (?,?) ON CONFLICT(key) DO UPDATE SET value=excluded.value').run(key, val);
}

// Seed admin
const countUsers = db.prepare('SELECT COUNT(*) as c FROM users').get().c;
if(countUsers === 0){
  const hash = bcrypt.hashSync(config.admin.password, 12);
  db.prepare('INSERT INTO users (email, password_hash) VALUES (?, ?)').run(config.admin.email, hash);
  console.log(`[DB] Admin-User angelegt: ${config.admin.email}`);
}

// Seed default settings if not present
if(getSetting('contact') == null){
  setSetting('contact', {
    address_line1: config.defaults.address_line1,
    address_zip: config.defaults.address_zip,
    address_city: config.defaults.address_city,
    phone: config.defaults.phone,
    email: config.defaults.email,
    chamber: config.defaults.chamber,
    legal_rules: config.defaults.legal_rules,
    liability: config.defaults.liability,
    ustid: config.defaults.ustid
  });
}
if(getSetting('map') == null){
  setSetting('map', { lat: config.defaults.map_lat, lng: config.defaults.map_lng, zoom: config.defaults.map_zoom });
}

export default db;
