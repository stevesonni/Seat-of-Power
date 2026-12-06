// Voting Buddy V1: zero-dependency Node server (Node 22.5+).
const http = require('node:http');
const { q, code, token, getSetting, setSetting, db } = require('./lib/db');
const V = require('./lib/views');
const { STATES, PVC, MODE, CHECKIN, CHECKINS, INCIDENTS, WILL_VOTE } = require('./lib/content');

const PORT = Number(process.env.PORT) || 3000;
const ADMIN_KEYS = [...(process.env.ADMIN_KEYS || '').split(','), process.env.ADMIN_KEY || '']
  .map((k) => k.trim()).filter((k) => k.length >= 12);
const SMS_KEY = (process.env.SMS_KEY || '').length >= 12 ? process.env.SMS_KEY : '';
const SMS_NUMBER = process.env.SMS_NUMBER || '';
// Optional national sign-up link (any campus): /join?n=<NATIONAL_INVITE>
const NATIONAL_INVITE = (process.env.NATIONAL_INVITE || '').length >= 16 ? process.env.NATIONAL_INVITE : '';
const NATIONAL_NAME = process.env.NATIONAL_INVITE_NAME || 'Voting Buddy Team';
const MAX_GROUP = 5;

/* ---------- helpers ---------- */

const prettyPhone = (p) => (p && p.startsWith('234') ? '0' + p.slice(3) : p || '');
function normPhone(raw) {
  const d = String(raw || '').replace(/\D/g, '');
  if (/^0[789][01]\d{8}$/.test(d)) return '234' + d.slice(1);
  if (/^234[789][01]\d{8}$/.test(d)) return d;
  if (/^[789][01]\d{8}$/.test(d)) return '234' + d;
  return null;
}
const clean = (s, max = 80) => String(s ?? '').replace(/\s+/g, ' ').trim().slice(0, max);

function baseUrl(req) {
  if (process.env.BASE_URL) return process.env.BASE_URL.replace(/\/$/, '');
  const proto = (req.headers['x-forwarded-proto'] || 'http').split(',')[0];
  return `${proto}://${req.headers.host}`;
}
function cookies(req) {
  return Object.fromEntries((req.headers.cookie || '').split(';').map((c) => c.trim().split('=')).filter((p) => p[0]));
}
function send(res, status, body, headers = {}) {
  res.writeHead(status, { 'Content-Type': 'text/html; charset=utf-8', ...headers });
  res.end(body);
}
const redirect = (res, to, headers = {}) => { res.writeHead(303, { Location: to, ...headers }); res.end(); };
const userCookie = (t) => ({ 'Set-Cookie': `vb=${t}; Path=/; Max-Age=31536000; HttpOnly; SameSite=Lax` });

function readBody(req) {
  return new Promise((resolve, reject) => {
    let data = '';
    req.on('data', (c) => {
      data += c;
      if (data.length > 16_000) { reject(new Error('too large')); req.destroy(); }
    });
    req.on('end', () => {
      if ((req.headers['content-type'] || '').includes('application/json')) {
        try { return resolve(JSON.parse(data || '{}')); } catch { return resolve({}); }
      }
      resolve(Object.fromEntries(new URLSearchParams(data)));
    });
    req.on('error', reject);
  });
}

// In-memory rate limits (per IP, per action).
const hits = new Map();
const ipOf = (req) => (req.headers['x-forwarded-for'] || req.socket.remoteAddress || '').split(',')[0].trim();
function limited(req, action, max, windowMs) {
  const k = `${action}:${ipOf(req)}`;
  const now = Date.now();
  const arr = (hits.get(k) || []).filter((t) => now - t < windowMs);
  arr.push(now);
  hits.set(k, arr);
  return arr.length > max;
}
setInterval(() => { const now = Date.now(); for (const [k, a] of hits) if (!a.some((t) => now - t < 3600_000)) hits.delete(k); }, 600_000).unref();

// Any failed lookup of a secret link counts towards a per-IP limit, to stop link guessing.
function badLink(req, res, title, text) {
  if (limited(req, 'badlink', 20, 600_000)) return send(res, 429, V.message('Slow down', 'Too many invalid links from this connection. Try again later.'));
  return send(res, 404, V.message(title, text));
}

/* ---------- election state, banner, ticker ---------- */

const electionOn = () => getSetting('election_mode') === '1';
const electionSince = () => getSetting('election_started_at', '1970-01-01 00:00:00');
const nowSql = () => new Date().toISOString().slice(0, 19).replace('T', ' ');
const minutesSince = (s) => (Date.now() - new Date(s.replace(' ', 'T') + 'Z').getTime()) / 60000;

function inBlackout() {
  const d = getSetting('election_date');
  if (!/^\d{4}-\d{2}-\d{2}$/.test(d)) return false;
  const todayWat = new Date(Date.now() + 3600_000).toISOString().slice(0, 10);
  const eve = new Date(Date.parse(d + 'T00:00:00Z') - 86400_000).toISOString().slice(0, 10);
  return todayWat >= eve && todayWat <= d;
}
function tickerLive() {
  const text = getSetting('ticker_text');
  return !!text && !electionOn() && !inBlackout();
}
V.setChrome(() => ({
  banner: getSetting('banner'),
  ticker: tickerLive() ? { text: getSetting('ticker_text'), link: getSetting('ticker_link') } : null,
}));

/* ---------- data access ---------- */

const userByToken = (t) => q('SELECT * FROM users WHERE token = ?').get(t);
const groupMembers = (gid) => q('SELECT * FROM users WHERE group_id = ? ORDER BY id').all(gid);
const groupCount = (gid) => q('SELECT COUNT(*) n FROM users WHERE group_id = ?').get(gid).n;
const campusCoord = (cid) => q('SELECT * FROM coordinators WHERE campus_id = ? AND active = 1 ORDER BY id LIMIT 1').get(cid);

function uniqueCode(table, col, len = 6) {
  for (;;) { const c = code(len); if (!q(`SELECT 1 FROM ${table} WHERE ${col} = ?`).get(c)) return c; }
}

// Latest check-in per user since election mode started.
function latestCheckins(where, ...args) {
  const rows = q(`SELECT c.* FROM checkins c JOIN (
      SELECT ci.user_id, MAX(ci.id) mid FROM checkins ci JOIN users u ON u.id = ci.user_id
      WHERE ci.created_at >= ? AND ${where} GROUP BY ci.user_id) x ON c.id = x.mid`).all(electionSince(), ...args);
  return Object.fromEntries(rows.map((r) => [r.user_id, r]));
}

function joinGroup(user, invite) {
  const g = q('SELECT * FROM groups WHERE invite = ?').get(clean(invite, 64));
  if (!g) return 'That invite link is not valid any more. Ask the group leader for a new one.';
  if (g.campus_id !== user.campus_id) return 'That group is on a different campus.';
  if (user.group_id === g.id) return null;
  if (user.group_id) return 'Leave your current group first.';
  if (groupCount(g.id) >= MAX_GROUP) return 'That group is full (5 max).';
  q('UPDATE users SET group_id = ? WHERE id = ?').run(g.id, user.id);
  return null;
}

function leaveGroup(user) {
  if (!user.group_id) return;
  const g = q('SELECT * FROM groups WHERE id = ?').get(user.group_id);
  q('UPDATE users SET group_id = NULL WHERE id = ?').run(user.id);
  const rest = groupMembers(g.id);
  if (!rest.length) q('DELETE FROM groups WHERE id = ?').run(g.id);
  else if (g.leader_id === user.id) q('UPDATE groups SET leader_id = ? WHERE id = ?').run(rest[0].id, g.id);
}

function renderMe(req, res, user, msg, err) {
  const campus = q('SELECT * FROM campuses WHERE id = ?').get(user.campus_id);
  const group = user.group_id ? q('SELECT * FROM groups WHERE id = ?').get(user.group_id) : null;
  const members = group ? groupMembers(group.id) : [];
  const latest = group ? latestCheckins('u.group_id = ?', group.id) : {};
  const mine = q('SELECT * FROM checkins WHERE user_id = ? AND created_at >= ? ORDER BY id').all(user.id, electionSince());
  send(res, 200, V.me({ user, campus, group, members, latest, mine, base: baseUrl(req), msg, err, election: electionOn(), smsNumber: SMS_NUMBER }));
}

/* ---------- campus stats, board, matching ---------- */

function electionBoard(cid) {
  const since = electionSince();
  const latest = latestCheckins('u.campus_id = ?', cid);
  const open = Object.fromEntries(q('SELECT group_id, COUNT(*) n FROM incidents WHERE campus_id = ? AND resolved = 0 AND group_id IS NOT NULL GROUP BY group_id').all(cid).map((r) => [r.group_id, r.n]));
  const live = electionOn();
  const groups = q(`SELECT g.*, l.name leader_name, l.phone leader_phone FROM groups g LEFT JOIN users l ON l.id = g.leader_id WHERE g.campus_id = ?`).all(cid);
  const members = q('SELECT id, name, group_id FROM users WHERE campus_id = ? AND group_id IS NOT NULL ORDER BY id').all(cid);
  const board = groups.map((g) => {
    const ms = members.filter((m) => m.group_id === g.id).map((m) => ({ ...m, latest: latest[m.id] }));
    const last = ms.map((m) => m.latest?.created_at).filter(Boolean).sort().pop() || null;
    const allSafe = ms.length > 0 && ms.every((m) => m.latest?.status === 'home_safe');
    const silent = live && ((!last && minutesSince(since) >= 60) || (last && minutesSince(last) >= 120 && !allSafe));
    return { ...g, members: ms, last, silent: !!silent, problems: open[g.id] || 0 };
  });
  board.sort((a, b) => (b.silent - a.silent) || (b.problems - a.problems) || a.name.localeCompare(b.name));
  return board;
}

function campusStats(cid) {
  const one = (sql, ...a) => q(sql).get(cid, ...a).n;
  const since = electionSince();
  const byPvc = Object.fromEntries(q('SELECT pvc_status s, COUNT(*) n FROM users WHERE campus_id = ? GROUP BY pvc_status').all(cid).map((r) => [r.s, r.n]));
  const reached = (status) => q(`SELECT COUNT(DISTINCT ci.user_id) n FROM checkins ci JOIN users u ON u.id = ci.user_id
    WHERE u.campus_id = ? AND ci.status = ? AND ci.created_at >= ?`).get(cid, status, since).n;
  return {
    total: one('SELECT COUNT(*) n FROM users WHERE campus_id = ?'),
    verified: one('SELECT COUNT(*) n FROM users WHERE campus_id = ? AND verified = 1'),
    pvc: byPvc.have || 0,
    grouped: one('SELECT COUNT(*) n FROM users WHERE campus_id = ? AND group_id IS NOT NULL'),
    groups: one('SELECT COUNT(*) n FROM groups WHERE campus_id = ?'),
    planned: one("SELECT COUNT(*) n FROM groups WHERE campus_id = ? AND COALESCE(meet_point,'') <> ''"),
    home: one("SELECT COUNT(*) n FROM users WHERE campus_id = ? AND mode = 'home'"),
    voted: reached('voted'),
    homeSafe: reached('home_safe'),
    open: one('SELECT COUNT(*) n FROM incidents WHERE campus_id = ? AND resolved = 0'),
    byPvc,
  };
}

// Suggest groups with space for students without one: same PU code first, then same ward, then same LGA.
function addSuggestions(students, cid) {
  const groups = q(`SELECT g.id, g.name, g.invite, (SELECT COUNT(*) FROM users WHERE group_id = g.id) size FROM groups g WHERE g.campus_id = ?`).all(cid)
    .filter((g) => g.size < MAX_GROUP);
  const members = q('SELECT group_id, lower(trim(lga)) lga, lower(trim(COALESCE(ward,\'\'))) ward, upper(trim(COALESCE(pu_code,\'\'))) pu FROM users WHERE campus_id = ? AND group_id IS NOT NULL').all(cid);
  const loners = q("SELECT id, name, lower(trim(lga)) lga, lower(trim(COALESCE(ward,''))) ward, upper(trim(COALESCE(pu_code,''))) pu FROM users WHERE campus_id = ? AND group_id IS NULL AND mode = 'campus'").all(cid);
  for (const s of students) {
    if (s.group_id || s.mode !== 'campus') continue;
    const me = { lga: s.lga.trim().toLowerCase(), ward: (s.ward || '').trim().toLowerCase(), pu: (s.pu_code || '').trim().toUpperCase() };
    const score = (m) => (me.pu && m.pu === me.pu ? 3 : me.ward && m.ward === me.ward && m.lga === me.lga ? 2 : m.lga === me.lga ? 1 : 0);
    const reason = { 3: 'Same polling unit', 2: 'Same ward', 1: 'Same LGA' };
    s.suggestions = groups.map((g) => {
      const best = Math.max(0, ...members.filter((m) => m.group_id === g.id).map(score));
      return { ...g, best, reason: reason[best] };
    }).filter((g) => g.best > 0).sort((a, b) => b.best - a.best || a.size - b.size).slice(0, 2);
    s.peers = loners.filter((p) => p.id !== s.id && score(p) >= 2).map((p) => p.name).slice(0, 5);
  }
  return students;
}

function campusData(cid, filter) {
  const where = { nogroup: 'AND u.group_id IS NULL', unverified: 'AND u.verified = 0', nopvc: "AND u.pvc_status <> 'have'", home: "AND u.mode = 'home'", all: '' }[filter] ?? '';
  const students = addSuggestions(q(`SELECT u.*, g.name group_name, c.name captain_name FROM users u
    LEFT JOIN groups g ON g.id = u.group_id LEFT JOIN captains c ON c.id = u.captain_id
    WHERE u.campus_id = ? ${where} ORDER BY u.state, u.lga, u.ward, u.id DESC LIMIT 500`).all(cid), cid);
  const groups = q(`SELECT g.*, l.name leader_name, l.phone leader_phone,
    (SELECT COUNT(*) FROM users WHERE group_id = g.id) size,
    (SELECT COUNT(*) FROM users WHERE group_id = g.id AND pvc_status = 'have') pvc_ready,
    (SELECT GROUP_CONCAT(DISTINCT COALESCE(NULLIF(ward,''), lga)) FROM users WHERE group_id = g.id) wards
    FROM groups g LEFT JOIN users l ON l.id = g.leader_id WHERE g.campus_id = ? ORDER BY g.id DESC`).all(cid);
  const captains = q(`SELECT c.*, COUNT(u.id) signups, COUNT(u.group_id) grouped FROM captains c
    LEFT JOIN users u ON u.captain_id = c.id WHERE c.campus_id = ? GROUP BY c.id ORDER BY signups DESC`).all(cid);
  const homeSquads = q(`SELECT state, lga, COUNT(*) n, GROUP_CONCAT(name, ', ') names FROM users
    WHERE campus_id = ? AND mode = 'home' GROUP BY state, lower(lga) ORDER BY n DESC`).all(cid);
  const incidents = q(`SELECT i.*, u.name, u.phone, g.name group_name FROM incidents i JOIN users u ON u.id = i.user_id
    LEFT JOIN groups g ON g.id = i.group_id WHERE i.campus_id = ? AND i.resolved = 0 ORDER BY i.id DESC`).all(cid);
  const requests = q(`SELECT u.*, c.name captain_name FROM users u LEFT JOIN captains c ON c.id = u.captain_id
    WHERE u.campus_id = ? AND u.verified = 0 AND u.group_request_at IS NOT NULL ORDER BY u.group_request_at`).all(cid);
  return { stats: campusStats(cid), students, groups, captains, homeSquads, board: electionBoard(cid), incidents, requests };
}

function csvCell(v) {
  let s = String(v ?? '');
  if (/^[=+\-@\t\r]/.test(s)) s = "'" + s; // block spreadsheet formula injection
  return `"${s.replace(/"/g, '""')}"`;
}

// Shared by the coordinator link and the admin's per-campus view.
function campusRoute(req, res, { cid, root, viewer, coord, action, body, url, isPost }) {
  const campus = q('SELECT * FROM campuses WHERE id = ?').get(cid);
  if (!campus) return send(res, 404, V.message('Not found', 'Campus not found.'));
  let r;
  if (isPost && action === '/captain' && clean(body.name, 40)) {
    q('INSERT INTO captains (code,name,campus_id) VALUES (?,?,?)').run(uniqueCode('captains', 'code', 12), clean(body.name, 40), cid);
    return redirect(res, root);
  }
  if (isPost && (r = action.match(/^\/(verify|unverify)\/(\d+)$/))) {
    q(`UPDATE users SET verified = ?, verified_at = ${r[1] === 'verify' ? "datetime('now')" : 'NULL'} WHERE id = ? AND campus_id = ?`)
      .run(r[1] === 'verify' ? 1 : 0, Number(r[2]), cid);
    const back = `${root}?f=${encodeURIComponent(url.searchParams.get('f') || body.f || 'unverified')}`;
    return redirect(res, r[1] === 'verify' ? `${back}&ok=${Number(r[2])}` : back);
  }
  if (isPost && (r = action.match(/^\/incident\/(\d+)\/resolve$/))) {
    q('UPDATE incidents SET resolved = 1 WHERE id = ? AND campus_id = ?').run(Number(r[1]), cid);
    return redirect(res, root);
  }
  if (action === '/export.csv') {
    const rows = q(`SELECT u.name, u.phone, u.verified, u.pvc_status, u.mode, u.state, u.lga, u.ward, u.pu_code, g.code group_code, g.name group_name,
      g.meet_point, g.meet_time, c.name captain, u.created_at FROM users u LEFT JOIN groups g ON g.id = u.group_id
      LEFT JOIN captains c ON c.id = u.captain_id WHERE u.campus_id = ? ORDER BY u.state, u.lga, u.ward`).all(cid);
    const cols = ['name', 'phone', 'verified', 'pvc_status', 'mode', 'state', 'lga', 'ward', 'pu_code', 'group_code', 'group_name', 'meet_point', 'meet_time', 'captain', 'created_at'];
    const csv = [cols.join(','), ...rows.map((row) => cols.map((c) => csvCell(row[c])).join(','))].join('\n');
    res.writeHead(200, { 'Content-Type': 'text/csv; charset=utf-8', 'Content-Disposition': `attachment; filename="voting-buddy-${cid}.csv"` });
    return res.end(csv);
  }
  if (isPost) return redirect(res, root);
  const f = url.searchParams.get('f');
  const filter = ['nogroup', 'unverified', 'nopvc', 'home', 'all'].includes(f) ? f : 'nogroup';
  const approved = url.searchParams.get('ok') ? q('SELECT * FROM users WHERE id = ? AND campus_id = ? AND verified = 1').get(Number(url.searchParams.get('ok')), cid) : null;
  return send(res, 200, V.campusView({ root, viewer, coord, campus, filter, base: baseUrl(req), election: electionOn(), approved, ...campusData(cid, filter) }));
}

function findOrCreateCampus(name, state) {
  const existing = q('SELECT id FROM campuses WHERE lower(name) = lower(?)').get(name);
  return existing ? existing.id : q('INSERT INTO campuses (name,state) VALUES (?,?)').run(name, state).lastInsertRowid;
}

function resolveInvite({ cap, i, n, r }) {
  if (r) {
    const lr = q("SELECT * FROM link_requests WHERE invite = ? AND status = 'approved' AND used_by IS NULL").get(clean(r, 64));
    if (!lr) return null;
    return { kind: 'request', token: lr.invite, linkRequest: lr, campusId: null, campusName: lr.campus_name, captainId: null, label: 'Your personal sign-up link',
      prefill: { name: lr.name.split(' ')[0], phone: prettyPhone(lr.phone), pvc_status: lr.pvc_status } };
  }
  if (n) return NATIONAL_INVITE && n === NATIONAL_INVITE ? { kind: 'national', token: n, campusId: null, campusName: '', captainId: null, label: `Invited by ${NATIONAL_NAME}` } : null;
  if (i) {
    const g = q('SELECT * FROM groups WHERE invite = ?').get(clean(i, 64));
    if (!g) return null;
    const leader = q('SELECT name, captain_id FROM users WHERE id = ?').get(g.leader_id);
    const campus = q('SELECT name FROM campuses WHERE id = ?').get(g.campus_id);
    return { kind: 'group', token: g.invite, group: g, campusId: g.campus_id, campusName: campus.name, captainId: leader?.captain_id ?? null, label: `Joining ${leader?.name || 'a friend'}'s group` };
  }
  if (cap) {
    const c = q('SELECT * FROM captains WHERE code = ?').get(clean(cap, 20).toUpperCase());
    if (!c) return null;
    const campus = q('SELECT name FROM campuses WHERE id = ?').get(c.campus_id);
    return { kind: 'captain', token: c.code, campusId: c.campus_id, campusName: campus.name, captainId: c.id, label: `Invited by ${c.name}` };
  }
  return null;
}

function recordCheckin(user, status, source) {
  const last = q('SELECT status FROM checkins WHERE user_id = ? AND created_at >= ? ORDER BY id DESC LIMIT 1').get(user.id, electionSince());
  if (last?.status !== status) q('INSERT INTO checkins (user_id,status,source) VALUES (?,?,?)').run(user.id, status, source);
}
const recordIncident = (user, kind, note, source) =>
  q('INSERT INTO incidents (user_id,campus_id,group_id,kind,note,source) VALUES (?,?,?,?,?,?)').run(user.id, user.campus_id, user.group_id, kind, clean(note, 200), source);

/* ---------- routes ---------- */

async function handle(req, res) {
  const url = new URL(req.url, 'http://x');
  const path = url.pathname.replace(/\/+$/, '') || '/';
  const m = (re) => path.match(re);
  const isPost = req.method === 'POST';
  const body = isPost ? await readBody(req) : {};
  let r;

  if (path === '/' && !isPost) return send(res, 200, V.home());
  if (path === '/pvc') return send(res, 200, V.pvcGuide());
  if (path === '/election-day') return send(res, 200, V.electionDay());
  if (path === '/privacy') return send(res, 200, V.privacy());

  // Public "Request a link" form. Requests wait for admin approval.
  if (path === '/request') {
    const campuses = q('SELECT name FROM campuses ORDER BY name').all();
    if (!isPost) return send(res, 200, V.requestForm({ campuses }));
    const v = {
      name: clean(body.name, 60), email: clean(body.email, 100).toLowerCase(), phone: clean(body.phone, 20), campus_name: clean(body.campus_name, 80),
      course: clean(body.course, 80), level: clean(body.level, 20), pvc_status: body.pvc_status, will_vote: body.will_vote, note: clean(body.note, 200),
    };
    const fail = (error) => send(res, 400, V.requestForm({ values: v, error, campuses }));
    if (body.website) return send(res, 200, V.requestThanks(v.name || 'there')); // honeypot: silently drop bots
    if (limited(req, 'linkreq', 5, 3600_000)) return fail('Too many requests from this connection. Try again in an hour.');
    const phone = normPhone(v.phone);
    if (v.name.length < 2) return fail('Please enter your full name.');
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.email)) return fail('Please enter a valid email address.');
    if (!phone) return fail('Please enter a valid Nigerian WhatsApp number, e.g. 0803 123 4567.');
    if (v.campus_name.length < 3) return fail('Please enter your university, polytechnic or college.');
    if (v.course.length < 2) return fail('Please enter your course of study.');
    if (!PVC[v.pvc_status]) return fail('Please choose your PVC status.');
    if (!WILL_VOTE[v.will_vote]) return fail('Please tell us if you will vote.');
    if (q('SELECT 1 FROM users WHERE phone = ?').get(phone)) return fail('This number is already signed up. Open your private link instead.');
    if (q("SELECT 1 FROM link_requests WHERE (phone = ? OR email = ?) AND status IN ('pending','approved') AND used_by IS NULL").get(phone, v.email)) {
      return send(res, 200, V.requestThanks(v.name.split(' ')[0]));
    }
    q('INSERT INTO link_requests (name,email,phone,campus_name,course,level,pvc_status,will_vote,note) VALUES (?,?,?,?,?,?,?,?,?)')
      .run(v.name, v.email, phone, v.campus_name, v.course, v.level, v.pvc_status, v.will_vote, v.note);
    return send(res, 200, V.requestThanks(v.name.split(' ')[0]));
  }
  if (path === '/healthz') return send(res, 200, 'ok', { 'Content-Type': 'text/plain' });
  if (path === '/robots.txt') return send(res, 200, 'User-agent: *\nDisallow: /\n', { 'Content-Type': 'text/plain' });

  // Sign up: invite only (captain link or group invite link).
  if (path === '/join') {
    const src = isPost ? body : Object.fromEntries(url.searchParams);
    const invite = resolveInvite({ cap: src.cap, i: src.i, n: src.n, r: src.r });
    const campuses = q('SELECT name FROM campuses ORDER BY name').all();
    if (!invite) {
      if (src.cap || src.i || src.n || src.r) return badLink(req, res, 'Invite not valid', 'This link is not valid, has already been used, or has been reset. Request a new one.');
      return send(res, 403, V.inviteOnly());
    }
    if (invite.kind === 'group' && groupCount(invite.group.id) >= MAX_GROUP) return send(res, 409, V.message('Group full', 'This group is full. Ask your class rep about another group.'));
    if (!isPost) return send(res, 200, V.signup({ invite, campuses }));
    const v = {
      name: clean(body.name, 40), phone: clean(body.phone, 20), pvc_status: body.pvc_status, mode: body.mode, state: body.state,
      lga: clean(body.lga, 60), ward: clean(body.ward, 60), pu_code: clean(body.pu_code, 20), consent: body.consent,
    };
    v.campus_name = clean(body.campus_name, 80);
    const fail = (error) => send(res, 400, V.signup({ values: v, error, invite, campuses }));
    if (limited(req, 'signup', 20, 3600_000)) return fail('Too many sign-ups from this connection. Try again in an hour.');
    const phone = normPhone(v.phone);
    if (!v.name) return fail('Please enter your first name.');
    if (!phone) return fail('Please enter a valid Nigerian phone number, e.g. 0803 123 4567.');
    if (!PVC[v.pvc_status]) return fail('Please choose your PVC status.');
    if (!MODE[v.mode]) return fail('Please tell us where your PVC is registered.');
    if (!STATES.includes(v.state) || !v.lga) return fail('Please enter the state and LGA where you are registered.');
    if (!v.consent) return fail('Please tick the consent box to continue.');
    if (q('SELECT 1 FROM users WHERE phone = ?').get(phone)) return fail('This number is already signed up. Open your private link, or ask your coordinator to resend it.');
    if (invite.kind === 'national') {
      if (v.campus_name.length < 3) return fail('Please enter your university, polytechnic or college.');
      invite.campusId = findOrCreateCampus(v.campus_name, v.state);
    }
    if (invite.kind === 'request') invite.campusId = findOrCreateCampus(invite.linkRequest.campus_name, v.state);
    const t = token();
    q(`INSERT INTO users (token,name,phone,campus_id,captain_id,pvc_status,mode,state,lga,ward,pu_code) VALUES (?,?,?,?,?,?,?,?,?,?,?)`)
      .run(t, v.name, phone, invite.campusId, invite.captainId, v.pvc_status, v.mode, v.state, v.lga, v.ward, v.pu_code.toUpperCase());
    const user = userByToken(t);
    if (invite.kind === 'group') joinGroup(user, invite.token);
    if (invite.kind === 'request') {
      // Admin already vetted this person: verify them so they can start a group straight away.
      const lr = invite.linkRequest;
      q("UPDATE users SET verified = 1, verified_at = datetime('now'), email = ?, course = ? WHERE id = ?").run(lr.email, [lr.course, lr.level].filter(Boolean).join(', '), user.id);
      q('UPDATE link_requests SET used_by = ? WHERE id = ?').run(user.id, lr.id);
    }
    return send(res, 200, V.welcome(user, `${baseUrl(req)}/me/${t}`), userCookie(t));
  }

  // Group invite landing (the only way into a group).
  if ((r = m(/^\/g\/([A-Za-z0-9_-]{16,64})$/))) {
    const g = q('SELECT * FROM groups WHERE invite = ?').get(r[1]);
    if (!g) return badLink(req, res, 'Invite not valid', 'This invite link is not valid or has been reset. Ask the group leader for a new one.');
    const ck = cookies(req).vb;
    const user = ck ? userByToken(ck) : null;
    const leader = g.leader_id ? q('SELECT name FROM users WHERE id = ?').get(g.leader_id) : null;
    return send(res, 200, V.groupInvite({ group: g, leader, count: groupCount(g.id), user, base: baseUrl(req) }));
  }

  // Student private pages.
  if ((r = m(/^\/me\/([A-Za-z0-9_-]{20,})(\/.*)?$/))) {
    const user = userByToken(r[1]);
    if (!user) return badLink(req, res, 'Link not found', 'This private link is not valid. Ask your coordinator to resend yours.');
    const action = r[2] || '';
    const back = `/me/${user.token}`;
    const cookie = userCookie(user.token);

    if (!isPost && (action === '/card' || action === '/card.svg')) {
      const group = user.group_id ? q('SELECT * FROM groups WHERE id = ?').get(user.group_id) : null;
      const data = { user, group, members: group ? groupMembers(group.id) : [], coord: campusCoord(user.campus_id) };
      if (action === '/card.svg') {
        return send(res, 200, V.cardSvg(data, SMS_NUMBER), { 'Content-Type': 'image/svg+xml; charset=utf-8', 'Content-Disposition': 'attachment; filename="election-day-card.svg"' });
      }
      return send(res, 200, V.card(data, SMS_NUMBER, user.token));
    }
    if (!isPost) return renderMe(req, res, user);

    if (action === '/pvc' && PVC[body.pvc_status]) {
      q('UPDATE users SET pvc_status = ? WHERE id = ?').run(body.pvc_status, user.id);
      return redirect(res, back, cookie);
    }
    if (action === '/group/create') {
      if (!user.verified) return renderMe(req, res, user, null, 'Your coordinator needs to verify you before you can start a group.');
      if (user.group_id) return renderMe(req, res, user, null, 'You are already in a group.');
      const name = clean(body.name, 40) || `${user.name}'s group`;
      const { lastInsertRowid } = q('INSERT INTO groups (code,name,campus_id,leader_id,invite) VALUES (?,?,?,?,?)')
        .run(uniqueCode('groups', 'code'), name, user.campus_id, user.id, token(16));
      q('UPDATE users SET group_id = ? WHERE id = ?').run(lastInsertRowid, user.id);
      return redirect(res, back, cookie);
    }
    if (action === '/group/join') {
      if (limited(req, 'join', 30, 600_000)) return renderMe(req, res, user, null, 'Too many attempts. Wait a few minutes.');
      const err = joinGroup(user, body.invite);
      if (err) return renderMe(req, res, userByToken(user.token), null, err);
      return redirect(res, back, cookie);
    }
    if (action.startsWith('/group/') && user.group_id) {
      const g = q('SELECT * FROM groups WHERE id = ?').get(user.group_id);
      if (action === '/group/leave') { leaveGroup(user); return redirect(res, back, cookie); }
      if (g.leader_id !== user.id) return renderMe(req, res, user, null, 'Only the group leader can do that.');
      if (action === '/group/invite-reset') {
        q('UPDATE groups SET invite = ? WHERE id = ?').run(token(16), g.id);
        return renderMe(req, res, user, 'New invite link created. The old link no longer works.');
      }
      if (action === '/group/plan') {
        const wa = clean(body.wa_link, 200);
        if (wa && !/^https:\/\/chat\.whatsapp\.com\/[A-Za-z0-9]+$/.test(wa)) return renderMe(req, res, user, null, 'WhatsApp link must look like https://chat.whatsapp.com/...');
        q('UPDATE groups SET meet_point = ?, meet_time = ?, wa_link = ? WHERE id = ?').run(clean(body.meet_point, 120), clean(body.meet_time, 40), wa, g.id);
        return renderMe(req, res, userByToken(user.token), 'Plan saved. Tell your buddies!');
      }
    }
    if (action === '/request') {
      if (!user.verified && !user.group_request_at) q("UPDATE users SET group_request_at = datetime('now') WHERE id = ?").run(user.id);
      return renderMe(req, res, userByToken(user.token), "Request sent. You'll get a WhatsApp message when you're approved.");
    }
    if (action === '/checkin') {
      if (!electionOn()) return renderMe(req, res, user, null, 'Check-ins open on election day.');
      if (!CHECKIN[body.status]) return redirect(res, back);
      recordCheckin(user, body.status, 'web');
      return renderMe(req, res, user, `Checked in: ${CHECKIN[body.status].label}.`);
    }
    if (action === '/problem') {
      if (!electionOn()) return renderMe(req, res, user, null, 'Problem reports open on election day. Before then, message your coordinator on WhatsApp.');
      if (limited(req, 'problem', 10, 600_000)) return renderMe(req, res, user, null, 'Too many reports. Message your coordinator directly.');
      recordIncident(user, INCIDENTS[body.kind] ? body.kind : 'other', body.note, 'web');
      return renderMe(req, res, user, 'Sent to your coordinator. Stay with your buddies.');
    }
    return redirect(res, back);
  }

  // Coordinator (own campus only).
  if ((r = m(/^\/coord\/([A-Za-z0-9_-]{20,})(\/.*)?$/))) {
    const coord = q('SELECT * FROM coordinators WHERE token = ? AND active = 1').get(r[1]);
    if (!coord) return badLink(req, res, 'Not found', 'This coordinator link is not valid.');
    return campusRoute(req, res, { cid: coord.campus_id, root: `/coord/${coord.token}`, viewer: 'coord', coord, action: r[2] || '', body, url, isPost });
  }

  // Admin: the full picture. Each admin has their own key (ADMIN_KEYS=key1,key2).
  if ((r = m(/^\/admin\/([^/]+)(\/.*)?$/))) {
    if (!ADMIN_KEYS.includes(r[1])) return badLink(req, res, 'Not found', 'Page not found.');
    const root = `/admin/${r[1]}`;
    const action = r[2] || '';
    let c;
    if ((c = action.match(/^\/campus\/(\d+)(\/.*)?$/))) {
      const cid = Number(c[1]);
      return campusRoute(req, res, { cid, root: `${root}/campus/${cid}`, viewer: 'admin', coord: campusCoord(cid), action: c[2] || '', body, url, isPost });
    }
    if (isPost) {
      if (action === '/campus' && clean(body.name) && STATES.includes(body.state)) {
        try { q('INSERT INTO campuses (name,state) VALUES (?,?)').run(clean(body.name), body.state); } catch { /* duplicate */ }
      } else if (action === '/coordinator' && clean(body.name, 60) && q('SELECT 1 FROM campuses WHERE id = ?').get(Number(body.campus_id))) {
        q('INSERT INTO coordinators (token,name,phone,campus_id) VALUES (?,?,?,?)').run(token(), clean(body.name, 60), normPhone(body.phone), Number(body.campus_id));
      } else if ((c = action.match(/^\/coordinator\/(\d+)\/(toggle|rotate)$/))) {
        if (c[2] === 'toggle') q('UPDATE coordinators SET active = 1 - active WHERE id = ?').run(Number(c[1]));
        else q('UPDATE coordinators SET token = ? WHERE id = ?').run(token(), Number(c[1]));
      } else if (action === '/election') {
        if (body.on === '1') { setSetting('election_mode', '1'); setSetting('election_started_at', nowSql()); } else setSetting('election_mode', '0');
      } else if (action === '/election-date') {
        setSetting('election_date', /^\d{4}-\d{2}-\d{2}$/.test(body.date || '') ? body.date : '');
      } else if (action === '/banner') {
        setSetting('banner', body.clear ? '' : clean(body.banner, 200));
      } else if ((c = action.match(/^\/linkreq\/(\d+)\/(approve|reject)$/))) {
        const id = Number(c[1]);
        if (c[2] === 'approve') {
          q("UPDATE link_requests SET status = 'approved', invite = COALESCE(invite, ?), decided_at = datetime('now') WHERE id = ? AND status = 'pending'").run(token(16), id);
          return redirect(res, `${root}?sent=${id}#linkreqs`);
        }
        q("UPDATE link_requests SET status = 'rejected', decided_at = datetime('now') WHERE id = ? AND status = 'pending'").run(id);
        return redirect(res, `${root}#linkreqs`);
      } else if (action === '/ticker') {
        const link = clean(body.link, 300);
        setSetting('ticker_text', body.clear ? '' : clean(body.text, 200));
        setSetting('ticker_link', body.clear || !/^https:\/\/\S+$/.test(link) ? '' : link);
      }
      return redirect(res, root);
    }
    const campuses = q('SELECT * FROM campuses ORDER BY name').all().map((cp) => {
      const s = campusStats(cp.id);
      return { ...cp, ...s, silent: electionOn() ? electionBoard(cp.id).filter((g) => g.silent).length : 0 };
    });
    const sum = (k) => campuses.reduce((a, cp) => a + (cp[k] || 0), 0);
    const totals = Object.fromEntries(['total', 'verified', 'pvc', 'grouped', 'groups', 'voted', 'homeSafe', 'silent', 'open'].map((k) => [k, sum(k)]));
    const coordinators = q('SELECT co.*, ca.name campus FROM coordinators co JOIN campuses ca ON ca.id = co.campus_id ORDER BY ca.name').all();
    const incidents = q(`SELECT i.*, u.name, u.phone, ca.name campus FROM incidents i JOIN users u ON u.id = i.user_id JOIN campuses ca ON ca.id = i.campus_id
      WHERE i.resolved = 0 ORDER BY i.id DESC LIMIT 100`).all();
    const national = NATIONAL_INVITE ? { link: `${baseUrl(req)}/join?n=${NATIONAL_INVITE}`, count: q('SELECT COUNT(*) n FROM users WHERE captain_id IS NULL').get().n } : null;
    const linkReqs = {
      pending: q("SELECT * FROM link_requests WHERE status = 'pending' ORDER BY id").all(),
      approved: q("SELECT * FROM link_requests WHERE status = 'approved' ORDER BY decided_at DESC LIMIT 50").all(),
    };
    const sentReq = url.searchParams.get('sent') ? q("SELECT * FROM link_requests WHERE id = ? AND status = 'approved'").get(Number(url.searchParams.get('sent'))) : null;
    return send(res, 200, V.admin({ linkReqs, sentReq, national,
      key: r[1], totals, campuses, coordinators, incidents,
      requests: q(`SELECT u.*, ca.name campus, c.name captain_name FROM users u JOIN campuses ca ON ca.id = u.campus_id LEFT JOIN captains c ON c.id = u.captain_id
        WHERE u.verified = 0 AND u.group_request_at IS NOT NULL ORDER BY u.group_request_at LIMIT 200`).all(), election: electionOn(), electionDate: getSetting('election_date'), banner: getSetting('banner'),
      ticker: { text: getSetting('ticker_text'), link: getSetting('ticker_link') }, tickerLive: tickerLive(), base: baseUrl(req),
    }));
  }

  // SMS fallback: point your SMS provider's inbound webhook at POST /sms/inbound/<SMS_KEY>.
  if ((r = m(/^\/sms\/inbound\/([^/]+)$/)) && isPost) {
    if (!SMS_KEY || r[1] !== SMS_KEY) return badLink(req, res, 'Not found', 'Not found.');
    const lower = Object.fromEntries(Object.entries(body).map(([k, v]) => [k.toLowerCase(), v]));
    const phone = normPhone(lower.from || lower.sender || lower.phonenumber || lower.msisdn);
    const text = clean(lower.text || lower.message || lower.body || lower.content, 300);
    const user = phone ? q('SELECT * FROM users WHERE phone = ?').get(phone) : null;
    let reply = 'Number not registered with Voting Buddy.';
    if (user) {
      const step = CHECKINS.find((c) => c.sms === text.trim());
      if (!electionOn()) reply = 'Check-ins open on election day.';
      else if (step) { recordCheckin(user, step.key, 'sms'); reply = `Checked in: ${step.label}.`; }
      else if (/^(help|6)\b/i.test(text)) { recordIncident(user, 'other', text.replace(/^(help|6)\s*/i, ''), 'sms'); reply = 'Sent to your coordinator. Stay with your buddies.'; }
      else reply = 'Reply 1 Met up, 2 At PU, 3 Accredited, 4 Voted, 5 Home safe, or HELP + message.';
    }
    return send(res, 200, reply, { 'Content-Type': 'text/plain; charset=utf-8' });
  }

  return send(res, 404, V.message('Not found', 'Page not found.'));
}

const server = http.createServer(async (req, res) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('Referrer-Policy', 'no-referrer'); // private links live in URLs
  res.setHeader('X-Robots-Tag', 'noindex, nofollow');
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('Content-Security-Policy', "default-src 'none'; style-src 'unsafe-inline'; img-src 'self' data:; form-action 'self'; frame-ancestors 'none'; base-uri 'none'");
  try {
    await handle(req, res);
  } catch (e) {
    console.error(e);
    if (!res.headersSent) send(res, 500, V.message('Something went wrong', 'Please try again.'));
  }
});

if (require.main === module) {
  server.listen(PORT, () => console.log(`Voting Buddy running on http://localhost:${PORT}${ADMIN_KEYS.length ? '' : '  (set ADMIN_KEYS to enable /admin)'}`));
}
module.exports = { server, db };
