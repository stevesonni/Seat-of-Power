// SQLite storage using Node's built-in driver (Node 22.5+). No external dependencies.
const { DatabaseSync } = require('node:sqlite');
const crypto = require('node:crypto');
const path = require('node:path');
const fs = require('node:fs');

const DB_PATH = process.env.DB_PATH || path.join(__dirname, '..', 'data', 'voting-buddy.db');
fs.mkdirSync(path.dirname(DB_PATH), { recursive: true });

const db = new DatabaseSync(DB_PATH);
db.exec(`
PRAGMA journal_mode = WAL;
PRAGMA foreign_keys = ON;

CREATE TABLE IF NOT EXISTS campuses (
  id INTEGER PRIMARY KEY,
  name TEXT NOT NULL UNIQUE,
  state TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS coordinators (
  id INTEGER PRIMARY KEY,
  token TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  phone TEXT,
  campus_id INTEGER NOT NULL REFERENCES campuses(id)
);

CREATE TABLE IF NOT EXISTS captains (
  id INTEGER PRIMARY KEY,
  code TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  campus_id INTEGER NOT NULL REFERENCES campuses(id)
);

CREATE TABLE IF NOT EXISTS groups (
  id INTEGER PRIMARY KEY,
  code TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  campus_id INTEGER NOT NULL REFERENCES campuses(id),
  leader_id INTEGER,
  meet_point TEXT,
  meet_time TEXT,
  wa_link TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS users (
  id INTEGER PRIMARY KEY,
  token TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  phone TEXT NOT NULL UNIQUE,
  campus_id INTEGER NOT NULL REFERENCES campuses(id),
  captain_id INTEGER REFERENCES captains(id),
  group_id INTEGER REFERENCES groups(id),
  pvc_status TEXT NOT NULL,
  mode TEXT NOT NULL,
  state TEXT NOT NULL,
  lga TEXT NOT NULL,
  ward TEXT,
  pu_code TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX IF NOT EXISTS users_campus ON users(campus_id);
CREATE INDEX IF NOT EXISTS users_group ON users(group_id);
`);

const ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; // no 0/O/1/I confusion
function code(len = 6) {
  const bytes = crypto.randomBytes(len);
  let s = '';
  for (const b of bytes) s += ALPHABET[b % ALPHABET.length];
  return s;
}
const token = () => crypto.randomBytes(18).toString('base64url');

const q = (sql) => db.prepare(sql);

module.exports = { db, q, code, token };
