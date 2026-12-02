// Voting Buddy V0: zero-dependency Node server (Node 22.5+).
const http = require('node:http');
const { q, code, token, db } = require('./lib/db');
const V = require('./lib/views');
const { STATES, PVC, MODE } = require('./lib/content');

const PORT = Number(process.env.PORT) || 3000;
const ADMIN_KEY = process.env.ADMIN_KEY || '';
const MAX_GROUP = 5;

/* ---------- helpers ---------- */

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
function send(res, status, html, headers = {}) {
  res.writeHead(status, { 'Content-Type': 'text/html; charset=utf-8', ...headers });
  res.end(html);
}
const redirect = (res, to, headers = {}) => { res.writeHead(303, { Location: to, ...headers }); res.end(); };

function readBody(req) {
  return new Promise((resolve, reject) => {
    let data = '';
    req.on('data', (c) => {
      data += c;
      if (data.length > 16_000) { reject(new Error('too large')); req.destroy(); }
    });
    req.on('end', () => resolve(Object.fromEntries(new URLSearchParams(data))));
    req.on('error', reject);
  });
}

// Simple in-memory rate limit (per IP, per action).
const hits = new Map();
function limited(req, action, max, windowMs) {
  const ip = (req.headers['x-forwarded-for'] || req.socket.remoteAddress || '').split(',')[0].trim();
  const k = `${action}:${ip}`;
  const now = Date.now();
  const arr = (hits.get(k) || []).filter((t) => now - t < windowMs);
  arr.push(now);
  hits.set(k, arr);
  return arr.length > max;
}

/* ---------- data access ---------- */

const userByToken = (t) => q('SELECT * FROM users WHERE token = ?').get(t);
const groupMembers = (gid) => q('SELECT * FROM users WHERE group_id = ? ORDER BY id').all(gid);
const groupCount = (gid) => q('SELECT COUNT(*) n FROM users WHERE group_id = ?').get(gid).n;

function uniqueCode(table, col) {
  for (;;) { const c = code(); if (!q(`SELECT 1 FROM ${table} WHERE ${col} = ?`).get(c)) return c; }
}

function joinGroup(user, groupCode) {
  const g = q('SELECT * FROM groups WHERE code = ?').get(clean(groupCode, 10).toUpperCase());
  if (!g) return 'No group with that code. Check the 6 letters and try again.';
  if (g.campus_id !== user.campus_id) return 'That group is on a different campus.';
  if (user.group_id === g.id) return null;
  if (user.group_id) return 'Leave your current group first.';
  if (groupCount(g.id) >= MAX_GROUP) return 'That group is full (5 max). Start your own group instead.';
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
  send(res, 200, V.me({ user, campus, group, members, base: baseUrl(req), msg, err }));
}

function coordData(coord, filter) {
  const cid = coord.campus_id;
  const one = (sql, ...a) => q(sql).get(cid, ...a).n;
  const byPvc = Object.fromEntries(q('SELECT pvc_status s, COUNT(*) n FROM users WHERE campus_id = ? GROUP BY pvc_status').all(cid).map((r) => [r.s, r.n]));
  const stats = {
    total: one('SELECT COUNT(*) n FROM users WHERE campus_id = ?'),
    pvc: byPvc.have || 0,
    grouped: one('SELECT COUNT(*) n FROM users WHERE campus_id = ? AND group_id IS NOT NULL'),
    groups: one('SELECT COUNT(*) n FROM groups WHERE campus_id = ?'),
    planned: one("SELECT COUNT(*) n FROM groups WHERE campus_id = ? AND COALESCE(meet_point,'') <> ''"),
    home: one("SELECT COUNT(*) n FROM users WHERE campus_id = ? AND mode = 'home'"),
    byPvc,
  };
  const where = { nogroup: 'AND u.group_id IS NULL', nopvc: "AND u.pvc_status <> 'have'", home: "AND u.mode = 'home'", all: '' }[filter] ?? '';
  const students = q(`SELECT u.*, g.code group_code, c.name captain_name FROM users u
    LEFT JOIN groups g ON g.id = u.group_id LEFT JOIN captains c ON c.id = u.captain_id
    WHERE u.campus_id = ? ${where} ORDER BY u.state, u.lga, u.ward, u.id DESC LIMIT 500`).all(cid);
  const groups = q(`SELECT g.*, l.name leader_name, l.phone leader_phone,
    (SELECT COUNT(*) FROM users WHERE group_id = g.id) size,
    (SELECT COUNT(*) FROM users WHERE group_id = g.id AND pvc_status = 'have') pvc_ready,
    (SELECT GROUP_CONCAT(DISTINCT COALESCE(NULLIF(ward,''), lga)) FROM users WHERE group_id = g.id) wards
    FROM groups g LEFT JOIN users l ON l.id = g.leader_id WHERE g.campus_id = ? ORDER BY g.id DESC`).all(cid);
  const captains = q(`SELECT c.*, COUNT(u.id) signups, COUNT(u.group_id) grouped FROM captains c
    LEFT JOIN users u ON u.captain_id = c.id WHERE c.campus_id = ? GROUP BY c.id ORDER BY signups DESC`).all(cid);
  const homeSquads = q(`SELECT state, lga, COUNT(*) n, GROUP_CONCAT(name, ', ') names FROM users
    WHERE campus_id = ? AND mode = 'home' GROUP BY state, lower(lga) ORDER BY n DESC`).all(cid);
  return { stats, students, groups, captains, homeSquads };
}

function csvCell(v) {
  let s = String(v ?? '');
  if (/^[=+\-@]/.test(s)) s = "'" + s; // block spreadsheet formula injection
  return `"${s.replace(/"/g, '""')}"`;
}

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
  if (path === '/healthz') return send(res, 200, 'ok');

  // Sign up
  if (path === '/join') {
    const campuses = q('SELECT * FROM campuses ORDER BY name').all();
    const capCode = clean(isPost ? body.cap : url.searchParams.get('cap'), 10).toUpperCase();
    const captain = capCode ? q('SELECT * FROM captains WHERE code = ?').get(capCode) : null;
    const groupCode = clean(isPost ? body.g : url.searchParams.get('g'), 10).toUpperCase();
    if (!isPost) {
      const g = groupCode ? q('SELECT campus_id FROM groups WHERE code = ?').get(groupCode) : null;
      return send(res, 200, V.signup({ campuses, groupCode: g ? groupCode : '', captain, values: g ? { campus_id: g.campus_id } : {} }));
    }
    const v = {
      name: clean(body.name, 40), phone: clean(body.phone, 20), campus_id: Number(body.campus_id), pvc_status: body.pvc_status,
      mode: body.mode, state: body.state, lga: clean(body.lga, 60), ward: clean(body.ward, 60), pu_code: clean(body.pu_code, 20), consent: body.consent,
    };
    const fail = (error) => send(res, 400, V.signup({ campuses, values: v, error, groupCode, captain }));
    if (limited(req, 'signup', 20, 3600_000)) return fail('Too many sign-ups from this connection. Try again in an hour.');
    const phone = normPhone(v.phone);
    if (!v.name) return fail('Please enter your first name.');
    if (!phone) return fail('Please enter a valid Nigerian phone number, e.g. 0803 123 4567.');
    if (!campuses.some((c) => c.id === v.campus_id)) return fail('Please choose your campus.');
    if (!PVC[v.pvc_status]) return fail('Please choose your PVC status.');
    if (!MODE[v.mode]) return fail('Please tell us where your PVC is registered.');
    if (!STATES.includes(v.state) || !v.lga) return fail('Please enter the state and LGA where you are registered.');
    if (!v.consent) return fail('Please tick the consent box to continue.');
    if (q('SELECT 1 FROM users WHERE phone = ?').get(phone)) return fail('This number is already signed up. Use your private link, or ask your coordinator to resend it.');
    const t = token();
    q(`INSERT INTO users (token,name,phone,campus_id,captain_id,pvc_status,mode,state,lga,ward,pu_code) VALUES (?,?,?,?,?,?,?,?,?,?,?)`)
      .run(t, v.name, phone, v.campus_id, captain && captain.campus_id === v.campus_id ? captain.id : null, v.pvc_status, v.mode, v.state, v.lga, v.ward, v.pu_code.toUpperCase());
    const user = userByToken(t);
    if (groupCode) joinGroup(user, groupCode); // best effort; errors show on their page if they retry
    return send(res, 200, V.welcome(user, `${baseUrl(req)}/me/${t}`), {
      'Set-Cookie': `vb=${t}; Path=/; Max-Age=31536000; HttpOnly; SameSite=Lax`,
    });
  }

  // Group invite landing
  if ((r = m(/^\/g\/([A-Za-z0-9]{6})$/))) {
    const g = q('SELECT * FROM groups WHERE code = ?').get(r[1].toUpperCase());
    if (!g) return send(res, 404, V.message('Group not found', 'That invite link is not valid. Ask your friend for the 6-letter code.'));
    const user = cookies(req).vb ? userByToken(cookies(req).vb) : null;
    const leader = g.leader_id ? q('SELECT name FROM users WHERE id = ?').get(g.leader_id) : null;
    return send(res, 200, V.groupInvite({ group: g, leader, count: groupCount(g.id), user }));
  }

  // Student private pages
  if ((r = m(/^\/me\/([A-Za-z0-9_-]{20,})(\/.*)?$/))) {
    const user = userByToken(r[1]);
    if (!user) return send(res, 404, V.message('Link not found', 'This private link is not valid. Ask your coordinator to resend yours.'));
    const action = r[2] || '';
    const back = `/me/${user.token}`;
    const cookie = { 'Set-Cookie': `vb=${user.token}; Path=/; Max-Age=31536000; HttpOnly; SameSite=Lax` };
    if (!isPost) return renderMe(req, res, user);

    if (action === '/pvc' && PVC[body.pvc_status]) {
      q('UPDATE users SET pvc_status = ? WHERE id = ?').run(body.pvc_status, user.id);
      return redirect(res, back, cookie);
    }
    if (action === '/group/create') {
      if (user.group_id) return renderMe(req, res, user, null, 'You are already in a group.');
      const gc = uniqueCode('groups', 'code');
      const name = clean(body.name, 40) || `${user.name}'s group`;
      const { lastInsertRowid } = q('INSERT INTO groups (code,name,campus_id,leader_id) VALUES (?,?,?,?)').run(gc, name, user.campus_id, user.id);
      q('UPDATE users SET group_id = ? WHERE id = ?').run(lastInsertRowid, user.id);
      return redirect(res, back, cookie);
    }
    if (action === '/group/join') {
      if (limited(req, 'join', 30, 600_000)) return renderMe(req, res, user, null, 'Too many attempts. Wait a few minutes.');
      const err = joinGroup(user, body.code);
      if (err) return renderMe(req, res, userByToken(user.token), null, err);
      return redirect(res, back, cookie);
    }
    if (action === '/group/plan' && user.group_id) {
      const g = q('SELECT * FROM groups WHERE id = ?').get(user.group_id);
      if (g.leader_id !== user.id) return renderMe(req, res, user, null, 'Only the group leader can change the plan.');
      const wa = clean(body.wa_link, 200);
      if (wa && !/^https:\/\/chat\.whatsapp\.com\/[A-Za-z0-9]+$/.test(wa)) return renderMe(req, res, user, null, 'WhatsApp link must look like https://chat.whatsapp.com/...');
      q('UPDATE groups SET meet_point = ?, meet_time = ?, wa_link = ? WHERE id = ?').run(clean(body.meet_point, 120), clean(body.meet_time, 40), wa, g.id);
      return renderMe(req, res, userByToken(user.token), 'Plan saved. Tell your buddies!');
    }
    if (action === '/group/leave') {
      leaveGroup(user);
      return redirect(res, back, cookie);
    }
    return redirect(res, back);
  }

  // Coordinator
  if ((r = m(/^\/coord\/([A-Za-z0-9_-]{20,})(\/.*)?$/))) {
    const coord = q('SELECT * FROM coordinators WHERE token = ?').get(r[1]);
    if (!coord) return send(res, 404, V.message('Not found', 'This coordinator link is not valid.'));
    const campus = q('SELECT * FROM campuses WHERE id = ?').get(coord.campus_id);
    const action = r[2] || '';
    if (isPost && action === '/captain' && clean(body.name, 40)) {
      q('INSERT INTO captains (code,name,campus_id) VALUES (?,?,?)').run(uniqueCode('captains', 'code'), clean(body.name, 40), coord.campus_id);
      return redirect(res, `/coord/${coord.token}`);
    }
    if (action === '/export.csv') {
      const rows = q(`SELECT u.name, u.phone, u.pvc_status, u.mode, u.state, u.lga, u.ward, u.pu_code, g.code group_code, g.name group_name,
        g.meet_point, g.meet_time, c.name captain, u.created_at FROM users u LEFT JOIN groups g ON g.id = u.group_id
        LEFT JOIN captains c ON c.id = u.captain_id WHERE u.campus_id = ? ORDER BY u.state, u.lga, u.ward`).all(coord.campus_id);
      const cols = ['name', 'phone', 'pvc_status', 'mode', 'state', 'lga', 'ward', 'pu_code', 'group_code', 'group_name', 'meet_point', 'meet_time', 'captain', 'created_at'];
      const csv = [cols.join(','), ...rows.map((row) => cols.map((c) => csvCell(row[c])).join(','))].join('\n');
      res.writeHead(200, { 'Content-Type': 'text/csv; charset=utf-8', 'Content-Disposition': `attachment; filename="voting-buddy-${campus.id}.csv"` });
      return res.end(csv);
    }
    const filter = ['nogroup', 'nopvc', 'home', 'all'].includes(url.searchParams.get('f')) ? url.searchParams.get('f') : 'nogroup';
    return send(res, 200, V.coordinator({ coord, campus, filter, base: baseUrl(req), ...coordData(coord, filter) }));
  }

  // Admin (core team)
  if ((r = m(/^\/admin\/([^/]+)(\/.*)?$/))) {
    if (!ADMIN_KEY || ADMIN_KEY.length < 12 || r[1] !== ADMIN_KEY) return send(res, 404, V.message('Not found', 'Page not found.'));
    const back = `/admin/${ADMIN_KEY}`;
    if (isPost && r[2] === '/campus' && clean(body.name) && STATES.includes(body.state)) {
      try { q('INSERT INTO campuses (name,state) VALUES (?,?)').run(clean(body.name), body.state); } catch { /* duplicate */ }
      return redirect(res, back);
    }
    if (isPost && r[2] === '/coordinator' && clean(body.name, 60)) {
      q('INSERT INTO coordinators (token,name,phone,campus_id) VALUES (?,?,?,?)').run(token(), clean(body.name, 60), normPhone(body.phone), Number(body.campus_id));
      return redirect(res, back);
    }
    const campuses = q('SELECT c.*, (SELECT COUNT(*) FROM users WHERE campus_id = c.id) signups FROM campuses c ORDER BY name').all();
    const coordinators = q('SELECT co.*, ca.name campus FROM coordinators co JOIN campuses ca ON ca.id = co.campus_id ORDER BY ca.name').all();
    return send(res, 200, V.admin({ key: ADMIN_KEY, campuses, coordinators, base: baseUrl(req) }));
  }

  return send(res, 404, V.message('Not found', 'Page not found.'));
}

const server = http.createServer(async (req, res) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('Referrer-Policy', 'no-referrer'); // private links live in URLs
  res.setHeader('Cache-Control', 'no-store');
  try {
    await handle(req, res);
  } catch (e) {
    console.error(e);
    if (!res.headersSent) send(res, 500, V.message('Something went wrong', 'Please try again.'));
  }
});

if (require.main === module) {
  server.listen(PORT, () => console.log(`Voting Buddy running on http://localhost:${PORT}${ADMIN_KEY ? '' : '  (set ADMIN_KEY to enable /admin)'}`));
}
module.exports = { server, db };
