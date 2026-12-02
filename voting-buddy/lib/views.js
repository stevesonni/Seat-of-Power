// Server-rendered HTML. No client JavaScript, no web fonts, no images: pages stay tiny for 2G/Opera Mini.
const { STATES, PVC, MODE } = require('./content');

const esc = (v) =>
  String(v ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

const CSS = `
*{box-sizing:border-box}body{margin:0;font:16px/1.5 system-ui,-apple-system,Segoe UI,Roboto,sans-serif;background:#f4f7f2;color:#14210d}
a{color:#006b40}header{background:#008751;color:#fff;padding:12px 16px}header a{color:#fff;text-decoration:none;font-weight:700}
main{max-width:640px;margin:0 auto;padding:16px}h1{font-size:1.6rem;line-height:1.2;margin:.4em 0}h2{font-size:1.2rem;margin:1.2em 0 .4em}
.card{background:#fff;border:1px solid #d5dfcc;border-radius:10px;padding:16px;margin:12px 0}
.btn{display:inline-block;background:#008751;color:#fff;border:0;border-radius:8px;padding:12px 18px;font:inherit;font-weight:700;text-decoration:none;cursor:pointer}
.btn.alt{background:#fff;color:#006b40;border:2px solid #008751}.btn.wa{background:#1fa855}.btn.sm{padding:6px 10px;font-size:.9rem}.btn.danger{background:#fff;color:#b42318;border:1px solid #b42318}
label{display:block;font-weight:600;margin:12px 0 4px}input,select{width:100%;padding:10px;font:inherit;border:1px solid #b8c6ad;border-radius:8px;background:#fff}
.radio label,.check label{font-weight:400;display:flex;gap:8px;align-items:flex-start}.radio input,.check input{width:auto;margin-top:5px}
.hint{color:#55684a;font-size:.88rem;margin:2px 0}.muted{color:#55684a}
.flash{padding:12px;border-radius:8px;margin:12px 0}.flash.ok{background:#e3f5e9;border:1px solid #8fd1a8}.flash.err{background:#fdecea;border:1px solid #f1a39b}
.tag{display:inline-block;font-size:.78rem;padding:2px 8px;border-radius:99px;font-weight:600;white-space:nowrap}
.tag.ok{background:#d9f2e2;color:#0b5d33}.tag.warn{background:#fff1d1;color:#7a4b00}.tag.bad{background:#fde2df;color:#9a1c12}.tag.info{background:#e4ecfb;color:#1d3f8a}
.code{font:700 1.5rem ui-monospace,monospace;letter-spacing:.15em}
.tiles{display:grid;grid-template-columns:repeat(auto-fit,minmax(130px,1fr));gap:8px}.tile{background:#fff;border:1px solid #d5dfcc;border-radius:10px;padding:12px}
.tile b{display:block;font-size:1.5rem}.tile span{font-size:.85rem;color:#55684a}
ul.members{list-style:none;padding:0;margin:0}ul.members li{padding:10px 0;border-bottom:1px solid #e5ebdf;display:flex;justify-content:space-between;gap:8px;flex-wrap:wrap}
.tbl{overflow-x:auto}table{border-collapse:collapse;width:100%;font-size:.88rem;background:#fff}th,td{text-align:left;padding:6px 8px;border-bottom:1px solid #e5ebdf;vertical-align:top}th{background:#eef3ea}
.row{display:flex;gap:8px;flex-wrap:wrap;align-items:center}.steps{padding-left:1.2em}.steps li{margin:6px 0}
nav.f{display:flex;gap:6px;flex-wrap:wrap;margin:8px 0}nav.f a{padding:4px 10px;border-radius:99px;border:1px solid #b8c6ad;text-decoration:none;font-size:.88rem}nav.f a.on{background:#008751;color:#fff;border-color:#008751}
footer{max-width:640px;margin:24px auto;padding:0 16px 24px;font-size:.85rem;color:#55684a}
`;

function layout(title, body, { wide = false } = {}) {
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(title)} · Voting Buddy</title><meta name="referrer" content="no-referrer"><style>${CSS}${wide ? 'main{max-width:1000px}' : ''}</style></head>
<body><header><a href="/">🗳️ Voting Buddy</a></header><main>${body}</main>
<footer>Non-partisan. We never tell you who to vote for. Don't go alone, go with your buddies.<br>
<a href="/pvc">PVC help</a> · <a href="/election-day">Election day guide</a> · <a href="/privacy">Privacy</a></footer></body></html>`;
}

const flash = (msg, kind = 'ok') => (msg ? `<div class="flash ${kind}">${esc(msg)}</div>` : '');
const pvcTag = (s) => `<span class="tag ${PVC[s]?.tone || 'info'}">${esc(PVC[s]?.short || s)}</span>`;
const waText = (text) => `https://wa.me/?text=${encodeURIComponent(text)}`;
const waTo = (phone, text = '') => `https://wa.me/${phone}${text ? `?text=${encodeURIComponent(text)}` : ''}`;
const prettyPhone = (p) => (p.startsWith('234') ? '0' + p.slice(3) : p);
const options = (list, selected) =>
  list.map(([v, l]) => `<option value="${esc(v)}"${v === selected ? ' selected' : ''}>${esc(l)}</option>`).join('');

/* ---------- Public pages ---------- */

function home() {
  return layout('Go vote together', `
<h1>Don't go to vote alone.<br>Go with your buddies.</h1>
<p>Get 2–5 students together, meet at one point, and walk to your polling unit as a group on election day. It's safer, easier, and you're much more likely to actually go.</p>
<p><a class="btn" href="/join">Sign up (1 minute)</a></p>
<div class="card"><h2 style="margin-top:0">How it works</h2><ol class="steps">
<li><b>Sign up</b> and tell us your PVC status and where you're registered.</li>
<li><b>Form a buddy group</b> of 2–5. Best if you all vote at the same polling unit or ward.</li>
<li><b>Agree a meeting point and time</b>, and walk the route once before election day.</li>
<li><b>Election day:</b> meet, go together, vote, come back together.</li></ol></div>
<div class="card"><b>No PVC yet?</b> Sign up anyway. We'll help you sort it out. <a href="/pvc">PVC help →</a></div>
<p class="muted">Already signed up? Open the private link we gave you (check your WhatsApp "message yourself" chat). Lost it? Ask your campus coordinator to resend it.</p>`);
}

function signup({ campuses, values = {}, error, groupCode, captain }) {
  const v = values;
  const campusOpts = options([['', 'Choose your campus'], ...campuses.map((c) => [String(c.id), c.name])], String(v.campus_id || captain?.campus_id || ''));
  const stateOpts = options([['', 'Choose state'], ...STATES.map((s) => [s, s])], v.state || '');
  const pvcRadios = Object.entries(PVC)
    .map(([k, o]) => `<label><input type="radio" name="pvc_status" value="${k}"${v.pvc_status === k ? ' checked' : ''} required> ${esc(o.label)}</label>`).join('');
  const modeRadios = Object.entries(MODE)
    .map(([k, o]) => `<label><input type="radio" name="mode" value="${k}"${v.mode === k ? ' checked' : ''} required> ${esc(o.label)}</label>`).join('');
  return layout('Sign up', `
<h1>Sign up</h1>
${groupCode ? `<div class="flash ok">You'll join group <b>${esc(groupCode)}</b> right after signing up.</div>` : ''}
${captain ? `<p class="muted">Invited by ${esc(captain.name)}</p>` : ''}
${flash(error, 'err')}
<form method="post" action="/join" class="card">
<input type="hidden" name="g" value="${esc(groupCode || '')}"><input type="hidden" name="cap" value="${esc(captain?.code || '')}">
<label for="name">First name</label><input id="name" name="name" maxlength="40" required value="${esc(v.name)}" autocomplete="given-name">
<label for="phone">WhatsApp number</label><input id="phone" name="phone" inputmode="tel" required placeholder="0803 123 4567" value="${esc(v.phone)}">
<label for="campus">Campus</label><select id="campus" name="campus_id" required>${campusOpts}</select>
<label>Where is your PVC registered?</label><div class="radio">${modeRadios}</div>
<label>PVC status</label><div class="radio">${pvcRadios}</div>
<label for="state">State you're registered in</label><select id="state" name="state" required>${stateOpts}</select>
<label for="lga">LGA</label><input id="lga" name="lga" maxlength="60" required value="${esc(v.lga)}">
<label for="ward">Ward / Registration Area <span class="muted">(if you know it)</span></label><input id="ward" name="ward" maxlength="60" value="${esc(v.ward)}">
<label for="pu">Polling Unit code <span class="muted">(optional)</span></label><input id="pu" name="pu_code" maxlength="20" placeholder="e.g. 24-15-03-007" value="${esc(v.pu_code)}">
<p class="hint">It's printed on your PVC. Helps us match you with buddies at the same polling unit. We never ask for your VIN.</p>
<div class="check"><label><input type="checkbox" name="consent" value="1" required${v.consent ? ' checked' : ''}> I agree that my buddy group and my campus coordinator can see my first name and WhatsApp number. My data is deleted after the elections.</label></div>
<p><button class="btn" type="submit">Sign up</button></p>
</form>`);
}

function welcome(user, link) {
  return layout('Saved', `
<h1>You're in, ${esc(user.name)} 🎉</h1>
<div class="card"><b>Save your private link now.</b> It's how you get back to your group, so no password is needed. Don't share it.
<p><a class="btn wa" href="${esc(waTo(user.phone, `My Voting Buddy private link (don't share): ${link}`))}">Send it to my WhatsApp</a></p>
<p class="hint">Opens a chat with yourself so the link is always there.</p></div>
<p><a class="btn" href="/me/${esc(user.token)}">Continue to my page →</a></p>`);
}

function me({ user, campus, group, members, base, msg, err }) {
  const link = `${base}/me/${user.token}`;
  const isLeader = group && group.leader_id === user.id;
  const pvcForm = `<form method="post" action="/me/${esc(user.token)}/pvc" class="row">
<select name="pvc_status" style="flex:1;min-width:200px">${options(Object.entries(PVC).map(([k, o]) => [k, o.label]), user.pvc_status)}</select>
<button class="btn sm" type="submit">Update</button></form>
${user.pvc_status !== 'have' ? '<p class="hint">Need help? <a href="/pvc">See the PVC guide</a>. Go to collect it with a buddy.</p>' : ''}`;

  const homeNote = user.mode === 'home' ? `<div class="card"><b>You vote at home (${esc(user.state)}, ${esc(user.lga)}).</b>
<ul class="steps"><li>Travel 1–2 days before election day, in daylight, with your home squad. Your coordinator will connect you with others going your way.</li>
<li>Your buddies at home can be a sibling, cousin or neighbour registered at your polling unit.</li>
<li>Come back the day after or later, never on election night.</li></ul></div>` : '';

  let groupBlock;
  if (!group) {
    groupBlock = `<h2>Your buddy group</h2>
<div class="card"><b>Start a group</b><p class="hint">Then invite 1–4 friends. Best if you all vote at the same polling unit or ward.</p>
<form method="post" action="/me/${esc(user.token)}/group/create"><label for="gname">Group name <span class="muted">(optional)</span></label>
<input id="gname" name="name" maxlength="40" placeholder="e.g. Moremi Hall Squad"><p><button class="btn" type="submit">Create group</button></p></form></div>
<div class="card"><b>Join a friend's group</b><form method="post" action="/me/${esc(user.token)}/group/join">
<label for="code">Group code</label><input id="code" name="code" maxlength="6" placeholder="6 letters, e.g. K7PQ2M" style="text-transform:uppercase">
<p><button class="btn alt" type="submit">Join group</button></p></form></div>
<p class="muted">Don't know anyone at your polling unit? Your class rep or coordinator can match you.</p>`;
  } else {
    const invite = `Join my Voting Buddy group "${group.name}" so we go to vote together on election day 🗳️ ${base}/g/${group.code} (code: ${group.code})`;
    const wards = new Set(members.map((m) => (m.ward || '').trim().toLowerCase()).filter(Boolean));
    const mixed = wards.size > 1 || new Set(members.map((m) => m.lga.trim().toLowerCase())).size > 1;
    const memberList = members.map((m) => `<li><div><b>${esc(m.name)}</b>${m.id === group.leader_id ? ' <span class="tag info">Leader</span>' : ''}${m.id === user.id ? ' <span class="muted">(you)</span>' : ''}<br>
<span class="hint">${esc(m.lga)}${m.ward ? ` · ${esc(m.ward)}` : ''}${m.pu_code ? ` · PU ${esc(m.pu_code)}` : ''}</span></div>
<div>${pvcTag(m.pvc_status)} ${m.id !== user.id ? `<a class="btn sm wa" href="${esc(waTo(m.phone))}">Chat</a>` : ''}</div></li>`).join('');
    const plan = isLeader
      ? `<form method="post" action="/me/${esc(user.token)}/group/plan">
<label for="mp">Meeting point</label><input id="mp" name="meet_point" maxlength="120" placeholder="e.g. Front of Moremi Hall gate" value="${esc(group.meet_point)}">
<p class="hint">Pick somewhere within walking distance of your polling unit, since vehicles are restricted on election day.</p>
<label for="mt">Meeting time on election day</label><input id="mt" name="meet_time" maxlength="40" placeholder="e.g. 7:30am" value="${esc(group.meet_time)}">
<label for="wa">WhatsApp group link <span class="muted">(optional)</span></label><input id="wa" name="wa_link" maxlength="200" placeholder="https://chat.whatsapp.com/..." value="${esc(group.wa_link)}">
<p><button class="btn" type="submit">Save plan</button></p></form>`
      : group.meet_point
        ? `<p><b>Meet at:</b> ${esc(group.meet_point)}<br><b>Time:</b> ${esc(group.meet_time || 'TBC')}</p>${group.wa_link ? `<p><a class="btn wa" href="${esc(group.wa_link)}">Open group WhatsApp</a></p>` : ''}`
        : '<p class="muted">Your group leader hasn\'t set the meeting point yet.</p>';
    groupBlock = `<h2>Your buddy group</h2>
<div class="card"><div class="row" style="justify-content:space-between"><b>${esc(group.name)}</b><span class="muted">${members.length}/5 buddies</span></div>
<p>Group code: <span class="code">${esc(group.code)}</span></p>
${members.length < 5 ? `<p><a class="btn wa" href="${esc(waText(invite))}">Invite buddies on WhatsApp</a></p>` : ''}
<ul class="members">${memberList}</ul>
${mixed ? '<div class="flash err" style="margin-top:12px">Heads up: your buddies are registered in different wards or LGAs. Make sure everyone can walk to their own polling unit from your meeting point.</div>' : ''}
${members.length < 2 ? '<p class="hint">A group needs at least 2 people. Invite someone!</p>' : ''}</div>
<div class="card"><b>Election day plan</b>${plan}
${group.meet_point && isLeader && group.wa_link ? `<p><a class="btn wa sm" href="${esc(group.wa_link)}">Open group WhatsApp</a></p>` : ''}
<p class="hint">Before election day: walk the route to your polling unit once, together.</p></div>
<form method="post" action="/me/${esc(user.token)}/group/leave"><button class="btn danger sm" type="submit">Leave this group</button></form>`;
  }

  return layout('My page', `
${flash(msg)}${flash(err, 'err')}
<h1>Hi ${esc(user.name)}</h1>
<p class="muted">${esc(campus.name)} · ${esc(MODE[user.mode].short)}</p>
<div class="card"><b>My PVC</b> ${pvcTag(user.pvc_status)}${pvcForm}</div>
${homeNote}${groupBlock}
<div class="card"><b>Your private link</b><p class="hint">Bookmark this page. Don't share it, it gets you into your account.</p>
<a class="btn sm alt" href="${esc(waTo(user.phone, `My Voting Buddy private link (don't share): ${link}`))}">Send link to my WhatsApp</a></div>
<p><a href="/election-day">Election day guide →</a></p>`);
}

function groupInvite({ group, leader, count, user }) {
  const full = count >= 5;
  return layout('Group invite', `
<h1>Join "${esc(group.name)}"</h1>
<p>${esc(leader?.name || 'A friend')} wants you as a voting buddy. ${count}/5 people are in this group.</p>
${full ? '<div class="flash err">This group is full. Start your own group instead.</div>'
    : user ? `<form method="post" action="/me/${esc(user.token)}/group/join"><input type="hidden" name="code" value="${esc(group.code)}">
<button class="btn" type="submit">Join as ${esc(user.name)}</button></form>`
      : `<p><a class="btn" href="/join?g=${esc(group.code)}">Sign up and join</a></p>`}`);
}

/* ---------- Coordinator ---------- */

function coordinator({ coord, campus, stats, students, groups, captains, homeSquads, filter, base, msg }) {
  const t = esc(coord.token);
  const pct = (a, b) => (b ? Math.round((100 * a) / b) : 0);
  const tiles = [
    [stats.total, 'Signups'],
    [`${pct(stats.pvc, stats.total)}%`, `PVC in hand (${stats.pvc})`],
    [`${pct(stats.grouped, stats.total)}%`, `In a group (${stats.grouped})`],
    [stats.groups, 'Groups'],
    [`${stats.planned}/${stats.groups}`, 'Groups with meeting point'],
    [stats.home, 'Home voters'],
  ].map(([b, s]) => `<div class="tile"><b>${esc(b)}</b><span>${esc(s)}</span></div>`).join('');

  const pipeline = Object.entries(PVC).map(([k, o]) => `<li>${esc(o.label)}: <b>${stats.byPvc[k] || 0}</b></li>`).join('');
  const filters = [['nogroup', 'No group'], ['nopvc', 'No PVC yet'], ['home', 'Home voters'], ['all', 'All']]
    .map(([k, l]) => `<a href="/coord/${t}?f=${k}"${filter === k ? ' class="on"' : ''}>${l}</a>`).join('');

  const studentRows = students.map((s) => `<tr><td><b>${esc(s.name)}</b><br><span class="hint">${esc(prettyPhone(s.phone))}</span></td>
<td>${pvcTag(s.pvc_status)}<br><span class="hint">${esc(MODE[s.mode].short)}</span></td>
<td>${esc(s.state)} / ${esc(s.lga)}${s.ward ? `<br>${esc(s.ward)}` : ''}${s.pu_code ? `<br>PU ${esc(s.pu_code)}` : ''}</td>
<td>${s.group_code ? esc(s.group_code) : '<span class="tag warn">none</span>'}</td><td>${esc(s.captain_name || '–')}</td>
<td><a class="btn sm wa" href="${esc(waTo(s.phone))}">Chat</a><br><a class="hint" href="${esc(waTo(s.phone, `Hi ${s.name}, here's your Voting Buddy private link again (don't share it): ${base}/me/${s.token}`))}">Resend link</a></td></tr>`).join('');

  const groupRows = groups.map((g) => `<tr><td><b>${esc(g.name)}</b><br><span class="hint">${esc(g.code)}</span></td><td>${g.size}/5</td>
<td>${esc(g.leader_name || '–')}${g.leader_phone ? `<br><a class="hint" href="${esc(waTo(g.leader_phone))}">${esc(prettyPhone(g.leader_phone))}</a>` : ''}</td>
<td>${g.meet_point ? `${esc(g.meet_point)}<br><span class="hint">${esc(g.meet_time || '')}</span>` : '<span class="tag warn">not set</span>'}</td>
<td>${g.pvc_ready}/${g.size}</td><td>${esc(g.wards || '–')}</td></tr>`).join('');

  const capRows = captains.map((c) => {
    const link = `${base}/join?cap=${c.code}`;
    return `<tr><td><b>${esc(c.name)}</b></td><td>${c.signups}</td><td>${c.grouped}</td>
<td><a class="btn sm wa" href="${esc(waText(`Hi ${c.name}, this is your Voting Buddy captain link. Share it with your class/hall: ${link}`))}">Send link</a><br><span class="hint">${esc(link)}</span></td></tr>`;
  }).join('');

  const squads = homeSquads.map((h) => `<li><b>${esc(h.state)} / ${esc(h.lga)}</b>: ${h.n} student${h.n > 1 ? 's' : ''} <span class="hint">(${esc(h.names)})</span></li>`).join('');

  return layout(`${campus.name} dashboard`, `
${flash(msg)}
<h1>${esc(campus.name)}</h1><p class="muted">Coordinator: ${esc(coord.name)} · <a href="/coord/${t}/export.csv">Download CSV</a></p>
<div class="tiles">${tiles}</div>
<div class="card"><b>PVC pipeline</b><ul>${pipeline}</ul><p class="hint">Push "not collected" students into group trips to the INEC office.</p></div>

<h2>Students</h2><nav class="f">${filters}</nav>
<div class="tbl"><table><tr><th>Name</th><th>PVC</th><th>Registered at</th><th>Group</th><th>Captain</th><th></th></tr>${studentRows || '<tr><td colspan="6" class="muted">Nobody here. 🎉</td></tr>'}</table></div>

<h2>Groups</h2>
<div class="tbl"><table><tr><th>Group</th><th>Size</th><th>Leader</th><th>Meeting point</th><th>PVC ready</th><th>Wards</th></tr>${groupRows || '<tr><td colspan="6" class="muted">No groups yet.</td></tr>'}</table></div>

<h2>Home squads (by state / LGA)</h2>
<div class="card">${squads ? `<ul>${squads}</ul><p class="hint">Put people going the same way into one squad (3–8) with a Squad Lead. Travel 1–2 days before, in daylight, with a registered transport operator. Get the manifest (names, operator, plate number, time).</p>` : '<span class="muted">No home voters yet.</span>'}</div>

<h2>Captains</h2>
<div class="tbl"><table><tr><th>Captain</th><th>Signups</th><th>In a group</th><th>Link</th></tr>${capRows || '<tr><td colspan="4" class="muted">No captains yet. Add your class reps and hall reps.</td></tr>'}</table></div>
<form method="post" action="/coord/${t}/captain" class="card row"><input name="name" maxlength="40" placeholder="Captain name, e.g. Tobi (300L Law class rep)" required style="flex:1;min-width:220px"><button class="btn sm" type="submit">Add captain</button></form>`, { wide: true });
}

/* ---------- Admin ---------- */

function admin({ key, campuses, coordinators, base, msg }) {
  const k = esc(key);
  const campusOpts = options(campuses.map((c) => [String(c.id), c.name]), '');
  const coordRows = coordinators.map((c) => `<tr><td>${esc(c.name)}</td><td>${esc(c.campus)}</td><td><span class="hint">${esc(`${base}/coord/${c.token}`)}</span></td></tr>`).join('');
  return layout('Admin', `
${flash(msg)}<h1>Admin</h1>
<div class="card"><b>Campuses</b><ul>${campuses.map((c) => `<li>${esc(c.name)} <span class="muted">(${esc(c.state)}) · ${c.signups} signups</span></li>`).join('') || '<li class="muted">None yet</li>'}</ul>
<form method="post" action="/admin/${k}/campus"><label>Campus name</label><input name="name" required maxlength="80" placeholder="University of Lagos (UNILAG)">
<label>State</label><select name="state" required>${options(STATES.map((s) => [s, s]), '')}</select><p><button class="btn sm" type="submit">Add campus</button></p></form></div>
<div class="card"><b>Coordinators</b><p class="hint">Only add people you've vetted (call + reference). Their link is their login. Send it privately.</p>
<div class="tbl"><table><tr><th>Name</th><th>Campus</th><th>Private link</th></tr>${coordRows}</table></div>
${campuses.length ? `<form method="post" action="/admin/${k}/coordinator"><label>Name</label><input name="name" required maxlength="60">
<label>WhatsApp</label><input name="phone" maxlength="20"><label>Campus</label><select name="campus_id">${campusOpts}</select>
<p><button class="btn sm" type="submit">Add coordinator</button></p></form>` : ''}</div>`, { wide: true });
}

/* ---------- Guides ---------- */

function pvcGuide() {
  return layout('PVC help', `
<h1>PVC help</h1><p>Your Permanent Voter's Card (PVC) is what lets you vote. Find your situation below.</p>
<div class="card"><b>✅ I have my PVC</b><ul><li>Check your name and details are correct.</li><li>Keep it somewhere safe and dry. Don't give it to anyone, for any reason.</li>
<li>Note your Polling Unit code (printed on the card) and add it to your profile so we can match you with buddies.</li></ul></div>
<div class="card"><b>📮 Registered but not collected</b><ul><li>PVCs are usually collected at the INEC office in the LGA where you registered, or at centres INEC announces.</li>
<li>Bring your registration slip or details and a means of ID.</li><li>Go with a buddy. Ask your coordinator about group collection trips.</li>
<li>Check the collection deadline on INEC's official channels (inecnigeria.org). Don't leave it late.</li></ul></div>
<div class="card"><b>⚠️ Lost or damaged</b><ul><li>Replacement is only possible while INEC's registration window is open. Ask at your INEC LGA office.</li>
<li>If it isn't possible this time, you can still help: be a buddy organiser for others.</li></ul></div>
<div class="card"><b>❓ Not registered / not sure</b><ul><li>Check your registration status and polling unit on INEC's official website (inecnigeria.org).</li>
<li>Check whether Continuous Voter Registration is currently open. If it's closed, you can't register for this election, but you can help others go.</li></ul></div>
<p class="hint">Always confirm dates and locations from INEC's official channels. Ignore forwarded messages you can't verify.</p>`);
}

function electionDay() {
  return layout('Election day guide', `
<h1>Election day guide</h1>
<div class="card"><b>Bring</b><ul><li>Your PVC (the only thing you truly need)</li><li>Charged phone, water, small snack</li><li>Your group's meeting point and time, plus buddies' numbers written on paper in case the network is bad</li></ul></div>
<div class="card"><b>The buddy rules</b><ol class="steps"><li>Arrive together, stay together, leave together.</li><li>No party colours, caps or campaign items.</li>
<li>If there's any trouble, leave together immediately and tell your coordinator.</li><li>Nobody walks home alone.</li></ol></div>
<div class="card"><b>At the polling unit</b><ul><li>Get there early. Queue for accreditation (your PVC and fingerprint/face are checked on the BVAS machine).</li>
<li>Vote in secret. Never show or photograph your marked ballot.</li><li>Never accept money or gifts for your vote. It's a crime, and it's your future.</li>
<li>Follow the instructions of INEC officials and stay calm.</li></ul></div>
<div class="card"><b>If the election is postponed</b><ul><li>Only trust INEC's official announcements and your coordinator. Fake "postponed" messages are used to stop people voting.</li>
<li>If you're already out, walk home together.</li><li>Your group stays the same. We'll confirm the new plan.</li></ul></div>`);
}

function privacy() {
  return layout('Privacy', `<h1>Privacy</h1><div class="card"><ul>
<li>We collect only: first name, WhatsApp number, campus, PVC status, and where you're registered (state, LGA, ward, polling unit).</li>
<li>We never collect your VIN or a photo of your PVC.</li><li>Your number is visible only to your buddy group and your campus coordinator.</li>
<li>We don't sell or share your data, and we don't tell you who to vote for.</li><li>Your data is deleted after the election period ends. Want it deleted sooner? Ask your coordinator.</li></ul></div>`);
}

function message(title, text, kind = 'err') {
  return layout(title, `<h1>${esc(title)}</h1>${flash(text, kind)}<p><a href="/">← Home</a></p>`);
}

module.exports = { home, signup, welcome, me, groupInvite, coordinator, admin, pvcGuide, electionDay, privacy, message, esc };
