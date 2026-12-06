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

CREATE TABLE IF NOT EXISTS checkins (
  id INTEGER PRIMARY KEY,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  status TEXT NOT NULL,
  source TEXT NOT NULL DEFAULT 'web',
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX IF NOT EXISTS checkins_user ON checkins(user_id, created_at);

CREATE TABLE IF NOT EXISTS incidents (
  id INTEGER PRIMARY KEY,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  campus_id INTEGER NOT NULL REFERENCES campuses(id),
  group_id INTEGER,
  kind TEXT NOT NULL,
  note TEXT,
  source TEXT NOT NULL DEFAULT 'web',
  resolved INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX IF NOT EXISTS incidents_campus ON incidents(campus_id, resolved);

CREATE TABLE IF NOT EXISTS settings (key TEXT PRIMARY KEY, value TEXT);
`);

// Migrations for databases created by V0.
function addCol(table, col, def) {
  const cols = db.prepare(`PRAGMA table_info(${table})`).all().map((c) => c.name);
  if (!cols.includes(col)) db.exec(`ALTER TABLE ${table} ADD COLUMN ${col} ${def}`);
}
addCol('users', 'verified', 'INTEGER NOT NULL DEFAULT 0');
addCol('users', 'verified_at', 'TEXT');
addCol('users', 'group_request_at', 'TEXT');
addCol('users', 'email', 'TEXT');
addCol('users', 'course', 'TEXT');
db.exec(`CREATE TABLE IF NOT EXISTS link_requests (
  id INTEGER PRIMARY KEY,
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  phone TEXT NOT NULL,
  campus_name TEXT NOT NULL,
  course TEXT NOT NULL,
  level TEXT,
  pvc_status TEXT NOT NULL,
  will_vote TEXT NOT NULL,
  note TEXT,
  status TEXT NOT NULL DEFAULT 'pending',
  invite TEXT UNIQUE,
  used_by INTEGER,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  decided_at TEXT
)`);
addCol('groups', 'invite', 'TEXT');
addCol('coordinators', 'active', 'INTEGER NOT NULL DEFAULT 1');
db.exec('CREATE UNIQUE INDEX IF NOT EXISTS groups_invite ON groups(invite)');

const ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; // no 0/O/1/I confusion
function code(len = 6) {
  const bytes = crypto.randomBytes(len);
  let s = '';
  for (const b of bytes) s += ALPHABET[b % ALPHABET.length];
  return s;
}
const token = (bytes = 18) => crypto.randomBytes(bytes).toString('base64url');

// Backfill unguessable invite tokens for old groups.
for (const g of db.prepare('SELECT id FROM groups WHERE invite IS NULL').all()) {
  db.prepare('UPDATE groups SET invite = ? WHERE id = ?').run(token(16), g.id);
}

const q = (sql) => db.prepare(sql);
const getSetting = (k, d = '') => q('SELECT value FROM settings WHERE key = ?').get(k)?.value ?? d;
const setSetting = (k, v) => q('INSERT INTO settings (key,value) VALUES (?,?) ON CONFLICT(key) DO UPDATE SET value = excluded.value').run(k, v);

module.exports = { db, q, code, token, getSetting, setSetting };
