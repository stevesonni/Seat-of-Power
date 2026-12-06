// Server-rendered HTML. No client JavaScript, no web fonts, no images: pages stay tiny for 2G/Opera Mini.
const { STATES, PVC, MODE, CHECKINS, CHECKIN, INCIDENTS, WILL_VOTE } = require('./content');

const esc = (v) =>
  String(v ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

// Site-wide chrome (banner + ad ticker) is supplied by the server on each request.
let chrome = () => ({ banner: '', ticker: null });
const setChrome = (fn) => { chrome = fn; };

const CSS = `
*{box-sizing:border-box}body{margin:0;font:16px/1.5 system-ui,-apple-system,Segoe UI,Roboto,sans-serif;background:#f4f7f2;color:#14210d}
a{color:#006b40}header{background:#008751;color:#fff;padding:12px 16px}header a{color:#fff;text-decoration:none;font-weight:700}
main{max-width:640px;margin:0 auto;padding:16px}h1{font-size:1.6rem;line-height:1.2;margin:.4em 0}h2{font-size:1.2rem;margin:1.2em 0 .4em}
.card{background:#fff;border:1px solid #d5dfcc;border-radius:10px;padding:16px;margin:12px 0}
.btn{display:inline-block;background:#008751;color:#fff;border:0;border-radius:8px;padding:12px 18px;font:inherit;font-weight:700;text-decoration:none;cursor:pointer}
.btn.alt{background:#fff;color:#006b40;border:2px solid #008751}.btn.wa{background:#1fa855}.btn.sm{padding:6px 10px;font-size:.9rem}
.btn.danger{background:#fff;color:#b42318;border:1px solid #b42318}.btn.red{background:#b42318}.btn.grey{background:#e7ece3;color:#55684a}
label{display:block;font-weight:600;margin:12px 0 4px}input,select,textarea{width:100%;padding:10px;font:inherit;border:1px solid #b8c6ad;border-radius:8px;background:#fff}
.radio label,.check label{font-weight:400;display:flex;gap:8px;align-items:flex-start}.radio input,.check input{width:auto;margin-top:5px}
.hint{color:#55684a;font-size:.88rem;margin:2px 0}.muted{color:#55684a}
.flash{padding:12px;border-radius:8px;margin:12px 0}.flash.ok{background:#e3f5e9;border:1px solid #8fd1a8}.flash.err{background:#fdecea;border:1px solid #f1a39b}
.banner{background:#fff1d1;border-bottom:2px solid #e0a400;padding:10px 16px;font-weight:600;text-align:center}
.tag{display:inline-block;font-size:.78rem;padding:2px 8px;border-radius:99px;font-weight:600;white-space:nowrap}
.tag.ok{background:#d9f2e2;color:#0b5d33}.tag.warn{background:#fff1d1;color:#7a4b00}.tag.bad{background:#fde2df;color:#9a1c12}.tag.info{background:#e4ecfb;color:#1d3f8a}.tag.dim{background:#eef1ea;color:#55684a}
.code{font:700 1.2rem ui-monospace,monospace;letter-spacing:.1em}
.tiles{display:grid;grid-template-columns:repeat(auto-fit,minmax(130px,1fr));gap:8px}.tile{background:#fff;border:1px solid #d5dfcc;border-radius:10px;padding:12px}
.tile b{display:block;font-size:1.5rem}.tile span{font-size:.85rem;color:#55684a}.tile.alert{border-color:#f1a39b;background:#fff7f6}
ul.members{list-style:none;padding:0;margin:0}ul.members li{padding:10px 0;border-bottom:1px solid #e5ebdf;display:flex;justify-content:space-between;gap:8px;flex-wrap:wrap}
.tbl{overflow-x:auto}table{border-collapse:collapse;width:100%;font-size:.88rem;background:#fff}th,td{text-align:left;padding:6px 8px;border-bottom:1px solid #e5ebdf;vertical-align:top}th{background:#eef3ea}
tr.silent td{background:#fff7f6}
.row{display:flex;gap:8px;flex-wrap:wrap;align-items:center}.steps{padding-left:1.2em}.steps li{margin:6px 0}
nav.f{display:flex;gap:6px;flex-wrap:wrap;margin:8px 0}nav.f a{padding:4px 10px;border-radius:99px;border:1px solid #b8c6ad;text-decoration:none;font-size:.88rem}nav.f a.on{background:#008751;color:#fff;border-color:#008751}
.ci{display:grid;gap:8px}.ci .btn{text-align:left;width:100%}.ci .btn.done{background:#d9f2e2;color:#0b5d33}
.eday{border:2px solid #008751}
.ticker{background:#0b1f3a;color:#fff;font-size:.9rem;display:flex;align-items:center;overflow:hidden;white-space:nowrap}
.ticker .ad{background:#e0a400;color:#14210d;font-weight:800;font-size:.7rem;padding:8px;flex:none;letter-spacing:.05em}
.ticker .tw{overflow:hidden;flex:1}.ticker .tk{display:inline-block;padding:8px 0 8px 100%;animation:tk 22s linear infinite}.ticker a{color:#fff;text-decoration:none}
@keyframes tk{to{transform:translateX(-100%)}}@media (prefers-reduced-motion:reduce){.ticker .tk{animation:none;padding-left:12px}}
footer{max-width:640px;margin:24px auto;padding:0 16px 24px;font-size:.85rem;color:#55684a}
`;

function tickerHtml(t) {
  if (!t || !t.text) return '';
  const inner = t.link ? `<a href="${esc(t.link)}" rel="noopener noreferrer" target="_blank">${esc(t.text)}</a>` : esc(t.text);
  return `<div class="ticker" role="complementary" aria-label="Advertisement"><span class="ad">AD</span><div class="tw"><span class="tk">${inner}</span></div></div>`;
}

function layout(title, body, { wide = false } = {}) {
  const { banner, ticker } = chrome();
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="robots" content="noindex,nofollow"><meta name="referrer" content="no-referrer">
<title>${esc(title)} · Voting Buddy</title><style>${CSS}${wide ? 'main{max-width:1040px}' : ''}</style></head>
<body>${tickerHtml(ticker)}<header><a href="/">🗳️ Voting Buddy</a></header>${banner ? `<div class="banner">📢 ${esc(banner)}</div>` : ''}<main>${body}</main>
<footer>We never tell you who to vote for. Don't go alone, go with your buddies.<br>
<a href="/pvc">PVC help</a> · <a href="/election-day">Election day guide</a> · <a href="/privacy">Privacy</a></footer></body></html>`;
}

const flash = (msg, kind = 'ok') => (msg ? `<div class="flash ${kind}">${esc(msg)}</div>` : '');
const pvcTag = (s) => `<span class="tag ${PVC[s]?.tone || 'info'}">${esc(PVC[s]?.short || s)}</span>`;
const statusTag = (c) => (c ? `<span class="tag ${c.status === 'home_safe' || c.status === 'voted' ? 'ok' : 'info'}">${esc(CHECKIN[c.status]?.short || c.status)} · ${esc(wat(c.created_at))}</span>` : '<span class="tag dim">No check-in</span>');
const waText = (text) => `https://wa.me/?text=${encodeURIComponent(text)}`;
const waTo = (phone, text = '') => `https://wa.me/${phone}${text ? `?text=${encodeURIComponent(text)}` : ''}`;
const prettyPhone = (p) => (p && p.startsWith('234') ? '0' + p.slice(3) : p || '');
const options = (list, selected) =>
  list.map(([v, l]) => `<option value="${esc(v)}"${v === selected ? ' selected' : ''}>${esc(l)}</option>`).join('');
// SQLite stores UTC 'YYYY-MM-DD HH:MM:SS'; show Nigeria time (WAT, UTC+1).
function wat(s) {
  if (!s) return '';
  const d = new Date(s.replace(' ', 'T') + 'Z');
  d.setUTCHours(d.getUTCHours() + 1);
  return d.toISOString().slice(11, 16);
}
const smsHelp = (num) => (num ? `<p class="hint">No data? Text <b>1</b> Met up, <b>2</b> At PU, <b>3</b> Accredited, <b>4</b> Voted, <b>5</b> Home safe, or <b>HELP</b> + message to <b>${esc(num)}</b>.</p>` : '');

/* ---------- Public pages ---------- */

function home() {
  return layout('Go vote together', `
<h1>Don't go to vote alone.<br>Go with your buddies.</h1>
<p>Get 2–5 students together, meet at one point, and walk to your polling unit as a group on election day. It's safer, easier, and you're much more likely to actually go.</p>
<p><a class="btn" href="/request">Request a link</a></p>
<div class="card"><b>🔒 Invite only.</b> Request a link and we'll check your details and send you your own sign-up link on WhatsApp or email. Already got a link from a buddy or class rep? Just open it.</div>
<div class="card"><h2 style="margin-top:0">How it works</h2><ol class="steps">
<li><b>Open your invite link</b> and sign up. Tell us your PVC status and where you're registered.</li>
<li><b>Get into a buddy group</b> of 2–5, ideally at the same polling unit or ward.</li>
<li><b>Agree a meeting point and time</b>, and walk the route once before election day.</li>
<li><b>Election day:</b> meet, go together, vote, check in, and come back together.</li></ol></div>
<p class="muted">Already signed up? Open the private link we gave you (check your WhatsApp "message yourself" chat). Lost it? Ask your campus coordinator to resend it.</p>`);
}

function requestForm({ values = {}, error, campuses = [] }) {
  const v = values;
  const radios = (name, obj) => Object.entries(obj)
    .map(([k, o]) => `<label><input type="radio" name="${name}" value="${k}"${v[name] === k ? ' checked' : ''} required> ${esc(typeof o === 'string' ? o : o.label)}</label>`).join('');
  return layout('Request a link', `
<h1>Request a link</h1>
<p>Tell us a bit about you. We'll check your details and send your personal sign-up link to your WhatsApp or email.</p>
${flash(error, 'err')}
<form method="post" action="/request" class="card">
<div style="position:absolute;left:-9999px" aria-hidden="true"><label>Leave empty<input name="website" tabindex="-1" autocomplete="off"></label></div>
<label for="name">Full name</label><input id="name" name="name" maxlength="60" required value="${esc(v.name)}" autocomplete="name">
<label for="email">Email</label><input id="email" name="email" type="email" maxlength="100" required value="${esc(v.email)}" autocomplete="email">
<label for="phone">WhatsApp number</label><input id="phone" name="phone" inputmode="tel" required placeholder="0803 123 4567" value="${esc(v.phone)}">
<label for="campus">University / polytechnic / college</label>
<input id="campus" name="campus_name" list="campus-list" maxlength="80" required placeholder="e.g. University of Lagos (UNILAG)" value="${esc(v.campus_name)}">
<datalist id="campus-list">${campuses.map((c) => `<option value="${esc(c.name)}">`).join('')}</datalist>
<label for="course">Course of study</label><input id="course" name="course" maxlength="80" required placeholder="e.g. Law" value="${esc(v.course)}">
<label for="level">Level <span class="muted">(optional)</span></label><input id="level" name="level" maxlength="20" placeholder="e.g. 300L" value="${esc(v.level)}">
<label>PVC status</label><div class="radio">${radios('pvc_status', PVC)}</div>
<label>Will you vote in the next election?</label><div class="radio">${radios('will_vote', WILL_VOTE)}</div>
<label for="note">Anything else? <span class="muted">(optional)</span></label><input id="note" name="note" maxlength="200" placeholder="e.g. I want to bring my roommates">
<p><button class="btn" type="submit">Send request</button></p>
</form>`);
}

function requestThanks(name) {
  return layout('Request sent', `<h1>Thanks, ${esc(name)} 🙌</h1>
<div class="card">Your request has been sent. We'll check your details and send your personal sign-up link to your WhatsApp or email. It usually doesn't take long.</div>
<p class="hint">The link will be for you only and works once, so don't forward it.</p>`);
}

function inviteOnly() {
  return layout('Invite only', `<h1>Invite only 🔒</h1>
<div class="card">Voting Buddy is invite-only. Ask your class rep, hall rep, or a friend who's already in for an invite link, then open it to sign up.</div>
<p class="muted">Already signed up? Open your private link instead.</p>`);
}

function signup({ values = {}, error, invite, campuses = [] }) {
  const v = { ...(invite.prefill || {}), ...values };
  const stateOpts = options([['', 'Choose state'], ...STATES.map((s) => [s, s])], v.state || '');
  const radios = (name, obj) => Object.entries(obj)
    .map(([k, o]) => `<label><input type="radio" name="${name}" value="${k}"${v[name] === k ? ' checked' : ''} required> ${esc(o.label)}</label>`).join('');
  return layout('Sign up', `
<h1>Sign up</h1>
<p class="muted">${invite.kind === 'national' ? '' : `${esc(invite.campusName)} · `}${esc(invite.label || '')}</p>
${flash(error, 'err')}
<form method="post" action="/join" class="card">
<input type="hidden" name="${{ group: 'i', captain: 'cap', national: 'n', request: 'r' }[invite.kind]}" value="${esc(invite.token)}">
<label for="name">First name</label><input id="name" name="name" maxlength="40" required value="${esc(v.name)}" autocomplete="given-name">
<label for="phone">WhatsApp number</label><input id="phone" name="phone" inputmode="tel" required placeholder="0803 123 4567" value="${esc(v.phone)}">
${invite.kind === 'national' ? `<label for="campus">Your university / polytechnic / college</label>
<input id="campus" name="campus_name" list="campus-list" maxlength="80" required placeholder="e.g. University of Lagos (UNILAG)" value="${esc(v.campus_name)}">
<datalist id="campus-list">${campuses.map((c) => `<option value="${esc(c.name)}">`).join('')}</datalist>
<p class="hint">Pick from the list if your school is there, otherwise type its full name.</p>` : ''}
<label>Where is your PVC registered?</label><div class="radio">${radios('mode', MODE)}</div>
<label>PVC status</label><div class="radio">${radios('pvc_status', PVC)}</div>
<label for="state">State you're registered in</label><select id="state" name="state" required>${stateOpts}</select>
<label for="lga">LGA</label><input id="lga" name="lga" maxlength="60" required value="${esc(v.lga)}">
<label for="ward">Ward / Registration Area <span class="muted">(if you know it)</span></label><input id="ward" name="ward" maxlength="60" value="${esc(v.ward)}">
<label for="pu">Polling Unit code <span class="muted">(optional)</span></label><input id="pu" name="pu_code" maxlength="20" placeholder="e.g. 24-15-03-007" value="${esc(v.pu_code)}">
<p class="hint">It's printed on your PVC. Helps match you with buddies at the same polling unit. We never ask for your VIN.</p>
<div class="check"><label><input type="checkbox" name="consent" value="1" required${v.consent ? ' checked' : ''}> I agree that my buddy group and my campus coordinator can see my first name and WhatsApp number. My data is deleted after the elections.</label></div>
<p><button class="btn" type="submit">Sign up</button></p>
</form>`);
}

function welcome(user, link) {
  return layout('Saved', `
<h1>You're in, ${esc(user.name)} 🎉</h1>
<div class="card"><b>Save your private link now.</b> It's how you get back in, so there's no password. Never share it.
<p><a class="btn wa" href="${esc(waTo(user.phone, `My Voting Buddy private link (don't share): ${link}`))}">Send it to my WhatsApp</a></p>
<p class="hint">Opens a chat with yourself so the link is always there.</p></div>
<p><a class="btn" href="/me/${esc(user.token)}">Continue to my page →</a></p>`);
}

function checkinPanel(user, mine, smsNumber) {
  const t = esc(user.token);
  const done = new Set(mine.map((c) => c.status));
  const buttons = CHECKINS.map((c, i) => `<button class="btn${done.has(c.key) ? ' done' : ''}" name="status" value="${c.key}">${i + 1}. ${esc(c.label)}${done.has(c.key) ? ' ✓' : ''}</button>`).join('');
  return `<div class="card eday"><b>🗳️ Election day check-in</b><p class="hint">Tap each step as it happens. Your coordinator can see if your group goes quiet.</p>
<form method="post" action="/me/${t}/checkin" class="ci">${buttons}</form>${smsHelp(smsNumber)}
<details style="margin-top:12px"><summary><b style="color:#b42318">Report a problem</b></summary>
<p class="hint">If you're in danger, leave together first, then report.</p>
<form method="post" action="/me/${t}/problem"><select name="kind">${options(Object.entries(INCIDENTS), '')}</select>
<label for="note">What's happening? <span class="muted">(optional)</span></label><input id="note" name="note" maxlength="200">
<p><button class="btn red" type="submit">Send to coordinator</button></p></form></details></div>`;
}

function me({ user, campus, group, members, latest, mine, base, msg, err, election, smsNumber }) {
  const t = esc(user.token);
  const link = `${base}/me/${user.token}`;
  const isLeader = group && group.leader_id === user.id;
  const pvcForm = `<form method="post" action="/me/${t}/pvc" class="row">
<select name="pvc_status" style="flex:1;min-width:200px">${options(Object.entries(PVC).map(([k, o]) => [k, o.label]), user.pvc_status)}</select>
<button class="btn sm" type="submit">Update</button></form>
${user.pvc_status !== 'have' ? '<p class="hint">Need help? <a href="/pvc">See the PVC guide</a>. Go to collect it with a buddy.</p>' : ''}`;

  const homeNote = user.mode === 'home' ? `<div class="card"><b>You vote at home (${esc(user.state)}, ${esc(user.lga)}).</b>
<ul class="steps"><li>Travel 1–2 days before election day, in daylight, with your home squad. Your coordinator will connect you with others going your way.</li>
<li>Your buddies at home can be a sibling, cousin or neighbour registered at your polling unit.</li>
<li>Come back the day after or later, never on election night.</li></ul></div>` : '';

  let groupBlock;
  if (!group) {
    groupBlock = `<h2>Your buddy group</h2>` + (user.verified
      ? `<div class="card"><b>Start a group</b><p class="hint">You'll get a private invite link to send to 1–4 friends. Best if you all vote at the same polling unit or ward.</p>
<form method="post" action="/me/${t}/group/create"><label for="gname">Group name <span class="muted">(optional)</span></label>
<input id="gname" name="name" maxlength="40" placeholder="e.g. Moremi Hall Squad"><p><button class="btn" type="submit">Create group</button></p></form></div>`
      : user.group_request_at
        ? `<div class="card"><b>✅ Request sent</b><p>You asked to start a group. You'll get a WhatsApp message once you're approved. Then open your private link and tap <b>Create group</b>.</p></div>`
        : `<div class="card"><b>Want to start a group?</b><p>Leaders must be approved first. Tap below and we'll message you on WhatsApp once you're approved.</p>
<form method="post" action="/me/${t}/request"><button class="btn" type="submit">Ask to start a group</button></form></div>`)
      + `<div class="card"><b>Joining a friend's group?</b><p class="hint">Ask the group leader for their invite link and open it. That's the only way in.</p></div>`;
  } else {
    const inviteLink = `${base}/g/${group.invite}`;
    const invite = `Join my Voting Buddy group "${group.name}" so we go to vote together on election day 🗳️ ${inviteLink}\n(Private link, please don't forward.)`;
    const mixed = new Set(members.map((m) => (m.ward || m.lga).trim().toLowerCase())).size > 1;
    const memberList = members.map((m) => `<li><div><b>${esc(m.name)}</b>${m.id === group.leader_id ? ' <span class="tag info">Leader</span>' : ''}${m.id === user.id ? ' <span class="muted">(you)</span>' : ''}<br>
<span class="hint">${esc(m.lga)}${m.ward ? ` · ${esc(m.ward)}` : ''}${m.pu_code ? ` · PU ${esc(m.pu_code)}` : ''}</span></div>
<div>${election ? statusTag(latest[m.id]) : pvcTag(m.pvc_status)} ${m.id !== user.id ? `<a class="btn sm wa" href="${esc(waTo(m.phone))}">Chat</a>` : ''}</div></li>`).join('');
    const planView = group.meet_point
      ? `<p><b>Meet at:</b> ${esc(group.meet_point)}<br><b>Time:</b> ${esc(group.meet_time || 'TBC')}</p>${group.wa_link ? `<p><a class="btn wa" href="${esc(group.wa_link)}">Open group WhatsApp</a></p>` : ''}`
      : '<p class="muted">Your group leader hasn\'t set the meeting point yet.</p>';
    const plan = isLeader
      ? `<form method="post" action="/me/${t}/group/plan">
<label for="mp">Meeting point</label><input id="mp" name="meet_point" maxlength="120" placeholder="e.g. Front of Moremi Hall gate" value="${esc(group.meet_point)}">
<p class="hint">Pick somewhere within walking distance of your polling unit, since vehicles are restricted on election day.</p>
<label for="mt">Meeting time on election day</label><input id="mt" name="meet_time" maxlength="40" placeholder="e.g. 7:30am" value="${esc(group.meet_time)}">
<label for="wa">WhatsApp group link <span class="muted">(optional)</span></label><input id="wa" name="wa_link" maxlength="200" placeholder="https://chat.whatsapp.com/..." value="${esc(group.wa_link)}">
<p><button class="btn" type="submit">Save plan</button></p></form>`
      : planView;
    const inviteBlock = isLeader
      ? (members.length < 5 ? `<p><a class="btn wa" href="${esc(waText(invite))}">Send invite link on WhatsApp</a></p>
<form method="post" action="/me/${t}/group/invite-reset"><button class="btn sm grey" type="submit">Reset invite link</button> <span class="hint">Old link stops working. Use this if it leaked.</span></form>` : '<p class="hint">Group is full (5/5).</p>')
      : '<p class="hint">Only your group leader can invite new buddies.</p>';
    groupBlock = `<h2>Your buddy group</h2>
<div class="card"><div class="row" style="justify-content:space-between"><b>${esc(group.name)}</b><span class="muted">${members.length}/5 buddies</span></div>
${inviteBlock}
<ul class="members">${memberList}</ul>
${mixed ? '<div class="flash err" style="margin-top:12px">Heads up: your buddies are registered in different wards or LGAs. Make sure everyone can walk to their own polling unit from your meeting point.</div>' : ''}
${members.length < 2 ? '<p class="hint">A group needs at least 2 people.</p>' : ''}</div>
<div class="card"><b>Election day plan</b>${plan}
<p class="hint">Before election day: walk the route to your polling unit once, together.</p>
<p><a class="btn alt sm" href="/me/${t}/card">📇 My Election Day Card</a></p></div>
<form method="post" action="/me/${t}/group/leave"><button class="btn danger sm" type="submit">Leave this group</button></form>`;
  }

  return layout('My page', `
${flash(msg)}${flash(err, 'err')}
<h1>Hi ${esc(user.name)}</h1>
<p class="muted">${esc(campus.name)} · ${esc(MODE[user.mode].short)} · ${user.verified ? '<span class="tag ok">Verified</span>' : '<span class="tag warn">Not verified yet</span>'}</p>
${election ? checkinPanel(user, mine, smsNumber) : ''}
<div class="card"><b>My PVC</b> ${pvcTag(user.pvc_status)}${pvcForm}</div>
${homeNote}${groupBlock}
<div class="card"><b>Your private link</b><p class="hint">Bookmark this page. Never share it, it gets you into your account.</p>
<a class="btn sm alt" href="${esc(waTo(user.phone, `My Voting Buddy private link (don't share): ${link}`))}">Send link to my WhatsApp</a></div>
<p><a href="/election-day">Election day guide →</a></p>`);
}

function cardLines({ user, group, members, coord }) {
  return {
    title: 'ELECTION DAY CARD',
    name: user.name,
    group: group ? group.name : 'No group yet',
    meet: group?.meet_point || 'Meeting point not set',
    time: group?.meet_time || 'TBC',
    pu: user.pu_code || `${user.lga}${user.ward ? ', ' + user.ward : ''}`,
    buddies: members.filter((m) => m.id !== user.id).map((m) => `${m.name}: ${prettyPhone(m.phone)}`),
    coord: coord ? `${coord.name}: ${prettyPhone(coord.phone)}` : '',
  };
}

function card(data, smsNumber, token) {
  const c = cardLines(data);
  return layout('Election Day Card', `
<p class="hint">📸 Take a screenshot of this card. It works even when the network is down. Keep it private: it has your buddies' numbers.</p>
<div class="card" style="border:3px solid #008751">
<p style="margin:0;font-weight:800;color:#008751;letter-spacing:.08em">🗳️ ${c.title}</p>
<h1 style="margin:.2em 0">${esc(c.name)}</h1><p class="muted" style="margin:0">${esc(c.group)}</p>
<h2>📍 Meet at</h2><p style="font-size:1.2rem;margin:0"><b>${esc(c.meet)}</b><br>⏰ ${esc(c.time)}</p>
<h2>🏫 My polling unit</h2><p style="margin:0">${esc(c.pu)}</p>
<h2>👥 My buddies</h2><p style="margin:0">${c.buddies.map(esc).join('<br>') || 'None yet'}</p>
${c.coord ? `<h2>☎️ Coordinator</h2><p style="margin:0">${esc(c.coord)}</p>` : ''}
<h2>✅ Bring</h2><p style="margin:0">PVC · charged phone · water</p>
<p class="hint" style="margin-top:12px">Arrive together · stay together · leave together. No party colours. Never show your ballot.</p>
${smsHelp(smsNumber)}</div>
<p class="row"><a class="btn alt sm" href="/me/${esc(token)}/card.svg" download="election-day-card.svg">Download card</a><a class="btn grey sm" href="/me/${esc(token)}">← Back</a></p>`);
}

function cardSvg(data, smsNumber) {
  const c = cardLines(data);
  const cut = (s, n = 38) => (s.length > n ? s.slice(0, n - 1) + '…' : s);
  const lines = [];
  let y = 70;
  const add = (text, size = 22, weight = 400, color = '#14210d', gap = 10) => { y += size + gap; lines.push(`<text x="32" y="${y}" font-size="${size}" font-weight="${weight}" fill="${color}">${esc(cut(text))}</text>`); };
  add(c.name, 40, 800, '#14210d', 14); add(c.group, 20, 400, '#55684a');
  add('MEET AT', 16, 800, '#008751', 24); add(c.meet, 24, 700); add(`Time: ${c.time}`, 22);
  add('MY POLLING UNIT', 16, 800, '#008751', 24); add(c.pu);
  add('MY BUDDIES', 16, 800, '#008751', 24); (c.buddies.length ? c.buddies : ['None yet']).forEach((b) => add(b, 20));
  if (c.coord) { add('COORDINATOR', 16, 800, '#008751', 24); add(c.coord, 20); }
  add('Bring: PVC, charged phone, water', 18, 600, '#14210d', 24);
  add('Arrive together. Stay together. Leave together.', 16, 400, '#55684a');
  if (smsNumber) add(`No data? SMS 1-5 or HELP to ${smsNumber}`, 16, 400, '#55684a');
  const h = y + 40;
  return `<?xml version="1.0" encoding="UTF-8"?><svg xmlns="http://www.w3.org/2000/svg" width="600" height="${h}" viewBox="0 0 600 ${h}" font-family="Arial,Helvetica,sans-serif">
<rect width="600" height="${h}" fill="#ffffff"/><rect x="6" y="6" width="588" height="${h - 12}" rx="18" fill="none" stroke="#008751" stroke-width="6"/>
<rect x="6" y="6" width="588" height="56" rx="18" fill="#008751"/><text x="32" y="44" font-size="22" font-weight="800" fill="#fff">ELECTION DAY CARD · VOTING BUDDY</text>
${lines.join('\n')}</svg>`;
}

function groupInvite({ group, leader, count, user, base }) {
  const full = count >= 5;
  return layout('Group invite', `
<h1>You're invited 🔒</h1>
<p>${esc(leader?.name || 'A friend')} wants you as a voting buddy. ${count}/5 people are in this group.</p>
${full ? '<div class="flash err">This group is full. Ask your class rep about another group.</div>'
    : user ? `<form method="post" action="/me/${esc(user.token)}/group/join"><input type="hidden" name="invite" value="${esc(group.invite)}">
<button class="btn" type="submit">Join as ${esc(user.name)}</button></form>`
      : `<p><a class="btn" href="/join?i=${esc(group.invite)}">Sign up and join</a></p>
<p class="hint">Already signed up? Open your private link first, then open this invite again.</p>`}`);
}

/* ---------- Coordinator / admin campus view ---------- */

function electionBoard({ board, incidents, root, election }) {
  const silentN = board.filter((g) => g.silent).length;
  const rows = board.map((g) => `<tr class="${g.silent ? 'silent' : ''}"><td><b>${esc(g.name)}</b>${g.silent ? ' <span class="tag bad">SILENT</span>' : ''}${g.problems ? ` <span class="tag bad">${g.problems} problem${g.problems > 1 ? 's' : ''}</span>` : ''}<br>
<span class="hint">Leader: ${esc(g.leader_name || '–')}${g.leader_phone ? ` · <a href="${esc(waTo(g.leader_phone))}">${esc(prettyPhone(g.leader_phone))}</a>` : ''}</span></td>
<td>${g.members.map((m) => `${esc(m.name)} ${statusTag(m.latest)}`).join('<br>')}</td><td>${esc(g.last ? wat(g.last) : '–')}</td></tr>`).join('');
  const inc = incidents.map((i) => `<tr><td>${esc(wat(i.created_at))}</td><td><b>${esc(INCIDENTS[i.kind] || i.kind)}</b>${i.note ? `<br>${esc(i.note)}` : ''}<br><span class="hint">via ${esc(i.source)}</span></td>
<td>${esc(i.name)}<br><a class="hint" href="${esc(waTo(i.phone))}">${esc(prettyPhone(i.phone))}</a>${i.group_name ? `<br><span class="hint">${esc(i.group_name)}</span>` : ''}</td>
<td><form method="post" action="${esc(root)}/incident/${i.id}/resolve"><button class="btn sm alt" type="submit">Resolved</button></form></td></tr>`).join('');
  return `<h2>🗳️ Election day board ${election ? '<span class="tag ok">LIVE</span>' : '<span class="tag dim">off</span>'}</h2>
<p class="hint">A group is <b>SILENT</b> if nobody has checked in for over an hour since check-ins opened, or the last check-in was over 2 hours ago and not everyone is home safe. Call the leader.</p>
<div class="card"><b>Open problems (${incidents.length})</b>${inc ? `<div class="tbl"><table><tr><th>Time</th><th>Problem</th><th>Who</th><th></th></tr>${inc}</table></div>` : '<p class="muted">None.</p>'}</div>
<div class="tbl"><table><tr><th>Group (${silentN} silent)</th><th>Buddies</th><th>Last check-in</th></tr>${rows || '<tr><td colspan="3" class="muted">No groups.</td></tr>'}</table></div>`;
}

function approvedFlash(u, base) {
  if (!u) return '';
  const text = `Hi ${u.name}, you're approved to start a Voting Buddy group 🎉 Open your private link and tap "Create group", then send the invite link to your buddies: ${base}/me/${u.token}\n(Private link, don't share it.)`;
  return `<div class="flash ok"><b>${esc(u.name)} is approved.</b> Now tell them: <a class="btn sm wa" href="${esc(waTo(u.phone, text))}">Send approval on WhatsApp</a></div>`;
}

function requestsTable(requests, actionFor, base, showCampus = false) {
  if (!requests.length) return '<p class="muted">No pending requests.</p>';
  return `<div class="tbl"><table><tr><th>Name</th>${showCampus ? '<th>Campus</th>' : ''}<th>Registered at</th><th>PVC</th><th>Asked</th><th></th></tr>${requests.map((u) => `<tr>
<td><b>${esc(u.name)}</b><br><a class="hint" href="${esc(waTo(u.phone))}">${esc(prettyPhone(u.phone))}</a>${u.captain_name ? `<br><span class="hint">via ${esc(u.captain_name)}</span>` : ''}</td>
${showCampus ? `<td>${esc(u.campus)}</td>` : ''}<td>${esc(u.state)} / ${esc(u.lga)}${u.ward ? `<br>${esc(u.ward)}` : ''}</td><td>${pvcTag(u.pvc_status)}</td><td>${esc(wat(u.group_request_at))}</td>
<td><form method="post" action="${esc(actionFor(u))}"><button class="btn sm" type="submit">Approve</button></form>
<a class="hint" href="${esc(waTo(u.phone, `Hi ${u.name}, before I approve your Voting Buddy group, can you confirm who you are? (name, department, level)`))}">Check them first</a></td></tr>`).join('')}</table></div>`;
}

function campusView({ root, viewer, coord, campus, stats, students, groups, captains, homeSquads, filter, base, election, board, incidents, requests = [], approved, msg }) {
  const pct = (a, b) => (b ? Math.round((100 * a) / b) : 0);
  const tiles = [
    [stats.total, 'Signups'], [`${stats.verified}`, 'Verified'],
    [`${pct(stats.pvc, stats.total)}%`, `PVC in hand (${stats.pvc})`],
    [`${pct(stats.grouped, stats.total)}%`, `In a group (${stats.grouped})`],
    [`${stats.planned}/${stats.groups}`, 'Groups with meeting point'], [stats.home, 'Home voters'],
    ...(election ? [[stats.voted, 'Voted ✅'], [stats.homeSafe, 'Home safe 🏠']] : []),
  ].map(([b, s]) => `<div class="tile"><b>${esc(b)}</b><span>${esc(s)}</span></div>`).join('');

  const pipeline = Object.entries(PVC).map(([k, o]) => `<li>${esc(o.label)}: <b>${stats.byPvc[k] || 0}</b></li>`).join('');
  const filters = [['nogroup', 'No group'], ['unverified', 'Unverified'], ['nopvc', 'No PVC yet'], ['home', 'Home voters'], ['all', 'All']]
    .map(([k, l]) => `<a href="${esc(root)}?f=${k}"${filter === k ? ' class="on"' : ''}>${l}</a>`).join('');

  const studentRows = students.map((s) => {
    const sugg = (s.suggestions || []).map((g) => `<div style="margin-top:4px"><a class="btn sm wa" href="${esc(waTo(s.phone, `Hi ${s.name}, there's a Voting Buddy group near your polling unit. Join here (private link, don't forward): ${base}/g/${g.invite}`))}">Send invite: ${esc(g.name)}</a> <span class="hint">${esc(g.reason)} · ${g.size}/5</span></div>`).join('');
    const peers = s.peers?.length ? `<div class="hint">Same area, no group: ${esc(s.peers.join(', '))}</div>` : '';
    return `<tr><td><b>${esc(s.name)}</b><br><span class="hint">${esc(prettyPhone(s.phone))}</span><br>
${s.verified ? '<span class="tag ok">Verified</span>' : `<form method="post" action="${esc(root)}/verify/${s.id}?f=${filter}" style="display:inline"><button class="btn sm" type="submit">Verify</button></form>`}</td>
<td>${pvcTag(s.pvc_status)}<br><span class="hint">${esc(MODE[s.mode].short)}</span></td>
<td>${esc(s.state)} / ${esc(s.lga)}${s.ward ? `<br>${esc(s.ward)}` : ''}${s.pu_code ? `<br>PU ${esc(s.pu_code)}` : ''}</td>
<td>${s.group_name ? esc(s.group_name) : '<span class="tag warn">none</span>'}${sugg}${peers}</td><td>${esc(s.captain_name || '–')}</td>
<td><a class="btn sm wa" href="${esc(waTo(s.phone))}">Chat</a><br><a class="hint" href="${esc(waTo(s.phone, `Hi ${s.name}, here's your Voting Buddy private link again (don't share it): ${base}/me/${s.token}`))}">Resend link</a>
${s.verified ? `<form method="post" action="${esc(root)}/unverify/${s.id}?f=${filter}"><button class="hint" style="border:0;background:none;padding:0;text-decoration:underline;cursor:pointer" type="submit">Unverify</button></form>` : ''}</td></tr>`;
  }).join('');

  const groupRows = groups.map((g) => `<tr><td><b>${esc(g.name)}</b><br><span class="hint">${esc(g.code)}</span></td><td>${g.size}/5</td>
<td>${esc(g.leader_name || '–')}${g.leader_phone ? `<br><a class="hint" href="${esc(waTo(g.leader_phone))}">${esc(prettyPhone(g.leader_phone))}</a>` : ''}</td>
<td>${g.meet_point ? `${esc(g.meet_point)}<br><span class="hint">${esc(g.meet_time || '')}</span>` : '<span class="tag warn">not set</span>'}</td>
<td>${g.pvc_ready}/${g.size}</td><td>${esc(g.wards || '–')}</td></tr>`).join('');

  const capRows = captains.map((c) => {
    const link = `${base}/join?cap=${c.code}`;
    return `<tr><td><b>${esc(c.name)}</b></td><td>${c.signups}</td><td>${c.grouped}</td>
<td><a class="btn sm wa" href="${esc(waText(`Hi ${c.name}, this is your private Voting Buddy captain link. Only send it directly to people you trust in your class/hall. Don't post it in big groups: ${link}`))}">Send link</a><br><input readonly value="${esc(link)}" style="margin-top:6px;font-size:.8rem;padding:6px" aria-label="Sign-up link for ${esc(c.name)}"></td></tr>`;
  }).join('');

  const squads = homeSquads.map((h) => `<li><b>${esc(h.state)} / ${esc(h.lga)}</b>: ${h.n} student${h.n > 1 ? 's' : ''} <span class="hint">(${esc(h.names)})</span></li>`).join('');

  return layout(`${campus.name}`, `
${flash(msg)}
${viewer === 'admin' ? `<p><a href="${esc(root.replace(/\/campus\/\d+$/, ''))}">← National view</a> <span class="tag info">Admin</span></p>` : ''}
<h1>${esc(campus.name)}</h1><p class="muted">${coord ? `Coordinator: ${esc(coord.name)} · ` : ''}<a href="${esc(root)}/export.csv">Download CSV</a> · 🔒 Don't share this page or its link.</p>
${approvedFlash(approved, base)}
<div class="card${requests.length ? ' eday' : ''}"><b>🙋 Requests to start a group (${requests.length})</b>
<p class="hint">Confirm who they are first (WhatsApp them, or you know them). Approve, then send the approval message.</p>
${requestsTable(requests, (u) => `${root}/verify/${u.id}?f=${filter}`, base)}</div>
<div class="tiles">${tiles}</div>
${election || board.some((g) => g.last) || incidents.length ? electionBoard({ board, incidents, root, election }) : ''}
<div class="card"><b>PVC pipeline</b><ul>${pipeline}</ul><p class="hint">Push "not collected" students into group trips to the INEC office.</p></div>

<h2>Students</h2><nav class="f">${filters}</nav>
<p class="hint">Verify a student only after you've confirmed who they are (WhatsApp call, or you know them). Only verified students can start a group. For students with no group, suggested groups are matched by polling unit, then ward.</p>
<div class="tbl"><table><tr><th>Name</th><th>PVC</th><th>Registered at</th><th>Group / suggestions</th><th>Captain</th><th></th></tr>${studentRows || '<tr><td colspan="6" class="muted">Nobody here. 🎉</td></tr>'}</table></div>

<h2>Groups</h2>
<div class="tbl"><table><tr><th>Group</th><th>Size</th><th>Leader</th><th>Meeting point</th><th>PVC ready</th><th>Wards</th></tr>${groupRows || '<tr><td colspan="6" class="muted">No groups yet.</td></tr>'}</table></div>

<h2>Home squads (by state / LGA)</h2>
<div class="card">${squads ? `<ul>${squads}</ul><p class="hint">Put people going the same way into one squad (3–8) with a Squad Lead. Travel 1–2 days before, in daylight, with a registered transport operator. Get the manifest (names, operator, plate number, time).</p>` : '<span class="muted">No home voters yet.</span>'}</div>

<h2>Captains</h2>
<div class="tbl"><table><tr><th>Captain</th><th>Signups</th><th>In a group</th><th>Link</th></tr>${capRows || '<tr><td colspan="4" class="muted">No captains yet. Add your class reps and hall reps.</td></tr>'}</table></div>
<form method="post" action="${esc(root)}/captain" class="card row"><input name="name" maxlength="40" placeholder="Captain name, e.g. Tobi (300L Law class rep)" required style="flex:1;min-width:220px"><button class="btn sm" type="submit">Add captain</button></form>`, { wide: true });
}

/* ---------- Admin (national) ---------- */

function sendLinkButtons(r, base) {
  const link = `${base}/join?r=${r.invite}`;
  const text = `Hi ${r.name}, your Voting Buddy request is approved 🎉 Sign up here. This link is only for you and works once, so please don't forward it: ${link}`;
  const mail = `mailto:${encodeURIComponent(r.email)}?subject=${encodeURIComponent('Your Voting Buddy sign-up link')}&body=${encodeURIComponent(text)}`;
  return `<a class="btn sm wa" href="${esc(waTo(r.phone, text))}">Send on WhatsApp</a> <a class="btn sm alt" href="${esc(mail)}">Send by email</a>`;
}

function linkRequestsBlock({ pending, approved }, sentReq, root, base) {
  const rows = pending.map((r) => `<tr><td><b>${esc(r.name)}</b><br><span class="hint">${esc(prettyPhone(r.phone))}<br>${esc(r.email)}</span></td>
<td>${esc(r.campus_name)}<br><span class="hint">${esc(r.course)}${r.level ? ` · ${esc(r.level)}` : ''}</span></td>
<td>${pvcTag(r.pvc_status)}<br><span class="hint">Will vote: ${esc(WILL_VOTE[r.will_vote] || r.will_vote)}</span>${r.note ? `<br><span class="hint">"${esc(r.note)}"</span>` : ''}</td>
<td><span class="hint">${esc(r.created_at.slice(5, 10))} ${esc(wat(r.created_at))}</span></td>
<td><form method="post" action="${root}/linkreq/${r.id}/approve" style="display:inline"><button class="btn sm" type="submit">Approve</button></form>
<form method="post" action="${root}/linkreq/${r.id}/reject" style="display:inline"><button class="btn sm danger" type="submit">Reject</button></form>
<br><a class="hint" href="${esc(waTo(r.phone, `Hi ${r.name}, thanks for requesting a Voting Buddy link. Quick check before I send it: which department and level are you in?`))}">Check them first</a></td></tr>`).join('');
  const done = approved.map((r) => `<tr><td><b>${esc(r.name)}</b><br><span class="hint">${esc(r.campus_name)}</span></td>
<td>${r.used_by ? '<span class="tag ok">Signed up</span>' : '<span class="tag warn">Not used yet</span>'}</td>
<td>${r.used_by ? '' : sendLinkButtons(r, base)}</td></tr>`).join('');
  return `<div class="card${pending.length ? ' eday' : ''}" id="linkreqs"><b>📨 Link requests (${pending.length} waiting)</b>
<p class="hint">People who tapped "Request a link". Approve to create their personal one-time link, then send it on WhatsApp or by email.</p>
${sentReq ? `<div class="flash ok"><b>${esc(sentReq.name)} approved.</b> Now send their link: ${sendLinkButtons(sentReq, base)}</div>` : ''}
${rows ? `<div class="tbl"><table><tr><th>Who</th><th>School / course</th><th>PVC / vote</th><th>Asked</th><th></th></tr>${rows}</table></div>` : '<p class="muted">No new requests.</p>'}
${done ? `<details style="margin-top:8px"><summary>Recently approved (${approved.length})</summary><div class="tbl"><table><tr><th>Who</th><th>Status</th><th></th></tr>${done}</table></div></details>` : ''}</div>`;
}

function admin({ linkReqs = { pending: [], approved: [] }, sentReq, national, key, totals, campuses, coordinators, incidents, requests = [], election, electionDate, banner, ticker, tickerLive, base, msg }) {
  const k = esc(key);
  const root = `/admin/${k}`;
  const tiles = [
    [totals.total, 'Signups'], [totals.verified, 'Verified'], [totals.pvc, 'PVC in hand'], [totals.grouped, 'In a group'], [totals.groups, 'Groups'],
    ...(election ? [[totals.voted, 'Voted ✅'], [totals.homeSafe, 'Home safe 🏠'], [totals.silent, 'Silent groups'], [totals.open, 'Open problems']] : []),
  ].map(([b, s]) => `<div class="tile${(s === 'Silent groups' || s === 'Open problems') && b ? ' alert' : ''}"><b>${esc(b)}</b><span>${esc(s)}</span></div>`).join('');
  const campusRows = campuses.map((c) => `<tr><td><a href="${root}/campus/${c.id}"><b>${esc(c.name)}</b></a><br><span class="hint">${esc(c.state)}</span></td>
<td>${c.total}</td><td>${c.verified}</td><td>${c.pvc}</td><td>${c.grouped}</td><td>${c.groups}</td>${election ? `<td>${c.voted}</td><td>${c.silent ? `<span class="tag bad">${c.silent}</span>` : 0}</td><td>${c.open ? `<span class="tag bad">${c.open}</span>` : 0}</td>` : ''}</tr>`).join('');
  const coordRows = coordinators.map((c) => `<tr><td>${esc(c.name)}<br><span class="hint">${esc(prettyPhone(c.phone))}</span></td><td>${esc(c.campus)}</td>
<td>${c.active ? `<a class="btn sm wa" href="${esc(waTo(c.phone || '', `Your private Voting Buddy coordinator link. Never share it: ${base}/coord/${c.token}`))}">Send link</a>` : '<span class="tag bad">Deactivated</span>'}</td>
<td><form method="post" action="${root}/coordinator/${c.id}/toggle"><button class="btn sm ${c.active ? 'danger' : 'alt'}" type="submit">${c.active ? 'Deactivate' : 'Reactivate'}</button></form>
${c.active ? `<form method="post" action="${root}/coordinator/${c.id}/rotate"><button class="hint" style="border:0;background:none;padding:0;text-decoration:underline;cursor:pointer" type="submit">New link (old stops working)</button></form>` : ''}</td></tr>`).join('');
  const inc = incidents.map((i) => `<tr><td>${esc(wat(i.created_at))}</td><td>${esc(i.campus)}</td><td><b>${esc(INCIDENTS[i.kind] || i.kind)}</b>${i.note ? `<br>${esc(i.note)}` : ''}</td><td>${esc(i.name)}<br><a class="hint" href="${esc(waTo(i.phone))}">${esc(prettyPhone(i.phone))}</a></td></tr>`).join('');
  const campusOpts = options(campuses.map((c) => [String(c.id), c.name]), '');
  return layout('Admin', `
${flash(msg)}<h1>National view <span class="tag info">Admin</span></h1><p class="hint">🔒 Only admins can see this page. Never share the link.</p>
<div class="tiles">${tiles}</div>

<div class="card ${election ? 'eday' : ''}"><b>Election day mode: ${election ? '<span class="tag ok">LIVE</span>' : '<span class="tag dim">OFF</span>'}</b>
<p class="hint">Turning it on opens check-ins for everyone and starts the silent-group timer. If the election is postponed, turn it off and on again on the new day to reset.</p>
<form method="post" action="${root}/election"><input type="hidden" name="on" value="${election ? '0' : '1'}"><button class="btn ${election ? 'danger' : ''}" type="submit">${election ? 'Turn OFF' : 'Turn ON election day mode'}</button></form>
<form method="post" action="${root}/election-date" class="row" style="margin-top:12px"><label style="margin:0">Election date</label><input type="date" name="date" value="${esc(electionDate)}" style="width:auto"><button class="btn sm alt" type="submit">Save</button></form>
<p class="hint">Used for the campaign blackout: the ad ticker switches off automatically from the day before through election day.</p></div>

${linkRequestsBlock(linkReqs, sentReq, root, base)}
${national ? `<div class="card"><b>🔗 National sign-up link</b> <span class="muted">(${national.count} people joined without a captain link)</span>
<p class="hint">Works for any campus. Students type or pick their school, and new campuses are created automatically. Share it privately, not in big open groups.</p>
<input readonly value="${esc(national.link)}" aria-label="National sign-up link"><p class="row"><a class="btn sm wa" href="${esc(waText(`Join Voting Buddy so we go to vote together 🗳️ Private link, please don't post it publicly: ${national.link}`))}">Share on WhatsApp</a></p>
<p class="hint">To kill this link and get a new one, ask your developer to change NATIONAL_INVITE on Railway.</p></div>` : ''}
<div class="card"><b>📢 Banner for everyone</b><p class="hint">Use for plan changes, e.g. "Election moved to Saturday 25th. Same meeting points." Only post what INEC has officially confirmed.</p>
<form method="post" action="${root}/banner"><input name="banner" maxlength="200" value="${esc(banner)}" placeholder="Message shown at the top of every page"><p class="row"><button class="btn sm" type="submit">Save banner</button><button class="btn sm grey" name="clear" value="1" type="submit">Clear</button></p></form></div>

<div class="card"><b>Ad ticker</b> ${tickerLive ? '<span class="tag ok">Showing</span>' : '<span class="tag dim">Hidden</span>'}
<p class="hint">Scrolls at the top of every page, labelled "AD". Hidden automatically during the blackout and while election day mode is on.</p>
<form method="post" action="${root}/ticker"><label>Text</label><input name="text" maxlength="200" value="${esc(ticker.text)}">
<label>Link <span class="muted">(optional, https://)</span></label><input name="link" maxlength="300" value="${esc(ticker.link)}">
<p class="row"><button class="btn sm" type="submit">Save ticker</button><button class="btn sm grey" name="clear" value="1" type="submit">Remove</button></p></form></div>

<div class="card${requests.length ? ' eday' : ''}"><b>🙋 Requests to start a group, all campuses (${requests.length})</b>
<p class="hint">Approving takes you to that campus page with a one-tap WhatsApp approval message.</p>
${requestsTable(requests, (u) => `${root}/campus/${u.campus_id}/verify/${u.id}?f=nogroup`, base, true)}</div>
${incidents.length ? `<h2>Open problems (all campuses)</h2><div class="tbl"><table><tr><th>Time</th><th>Campus</th><th>Problem</th><th>Who</th></tr>${inc}</table></div>` : ''}

<h2>Campuses</h2>
<div class="tbl"><table><tr><th>Campus</th><th>Signups</th><th>Verified</th><th>PVC</th><th>Grouped</th><th>Groups</th>${election ? '<th>Voted</th><th>Silent</th><th>Problems</th>' : ''}</tr>${campusRows || '<tr><td colspan="9" class="muted">None yet</td></tr>'}</table></div>
<form method="post" action="${root}/campus" class="card"><b>Add campus</b><label>Campus name</label><input name="name" required maxlength="80" placeholder="University of Lagos (UNILAG)">
<label>State</label><select name="state" required>${options(STATES.map((s) => [s, s]), '')}</select><p><button class="btn sm" type="submit">Add campus</button></p></form>

<h2>Coordinators</h2><p class="hint">Only add people you've vetted (call + reference). Their link is their login. Send it privately.</p>
<div class="tbl"><table><tr><th>Name</th><th>Campus</th><th>Link</th><th></th></tr>${coordRows || '<tr><td colspan="4" class="muted">None yet</td></tr>'}</table></div>
${campuses.length ? `<form method="post" action="${root}/coordinator" class="card"><b>Add coordinator</b><label>Name</label><input name="name" required maxlength="60">
<label>WhatsApp</label><input name="phone" maxlength="20" required><label>Campus</label><select name="campus_id">${campusOpts}</select>
<p><button class="btn sm" type="submit">Add coordinator</button></p></form>` : ''}`, { wide: true });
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
<div class="card"><b>Bring</b><ul><li>Your PVC (the only thing you truly need)</li><li>Charged phone, water, small snack</li><li>Your Election Day Card (screenshot it the night before)</li></ul></div>
<div class="card"><b>The buddy rules</b><ol class="steps"><li>Arrive together, stay together, leave together.</li><li>No party colours, caps or campaign items.</li>
<li>Check in at each step: met up, at PU, accredited, voted, home safe.</li><li>If there's any trouble, leave together immediately, then report it.</li><li>Nobody walks home alone.</li></ol></div>
<div class="card"><b>At the polling unit</b><ul><li>Get there early. Queue for accreditation (your PVC and fingerprint/face are checked on the BVAS machine).</li>
<li>Vote in secret. Never show or photograph your marked ballot.</li><li>Never accept money or gifts for your vote. It's a crime, and it's your future.</li>
<li>Follow the instructions of INEC officials and stay calm.</li></ul></div>
<div class="card"><b>If the election is postponed</b><ul><li>Only trust INEC's official announcements and the banner on this site. Fake "postponed" messages are used to stop people voting.</li>
<li>If you're already out, walk home together.</li><li>Your group stays the same. We'll confirm the new plan.</li></ul></div>`);
}

function privacy() {
  return layout('Privacy', `<h1>Privacy</h1><div class="card"><ul>
<li>We collect only: first name, WhatsApp number, PVC status, where you're registered (state, LGA, ward, polling unit), and election-day check-ins.</li>
<li>We never collect your VIN or a photo of your PVC.</li><li>Your number is visible only to your buddy group and your campus coordinator.</li>
<li>Members only see their own group. Nobody can browse or search other groups.</li>
<li>We don't sell or share your data, and we don't tell you who to vote for.</li><li>Your data is deleted after the election period ends. Want it deleted sooner? Ask your coordinator.</li></ul></div>`);
}

function message(title, text, kind = 'err') {
  return layout(title, `<h1>${esc(title)}</h1>${flash(text, kind)}<p><a href="/">← Home</a></p>`);
}

module.exports = { setChrome, home, requestForm, requestThanks, inviteOnly, signup, welcome, me, card, cardSvg, groupInvite, campusView, admin, pvcGuide, electionDay, privacy, message, esc };
