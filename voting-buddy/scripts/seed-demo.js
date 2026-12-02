// Fills the database with fictional demo data so you can click around.
// Usage: DB_PATH=data/demo.db npm run seed:demo  (add ELECTION=1 to simulate election day)
const { q, code, token, setSetting } = require('../lib/db');

if (q('SELECT COUNT(*) n FROM campuses').get().n) {
  console.log('Database already has data; not seeding. Use a fresh DB_PATH.');
  process.exit(0);
}

const campus = (name, state) => q('INSERT INTO campuses (name,state) VALUES (?,?)').run(name, state).lastInsertRowid;
const unilag = campus('University of Lagos (UNILAG)', 'Lagos');
const unn = campus('University of Nigeria, Nsukka (UNN)', 'Enugu');
campus('Ahmadu Bello University (ABU), Zaria', 'Kaduna');

const coordToken = token();
q('INSERT INTO coordinators (token,name,phone,campus_id) VALUES (?,?,?,?)').run(coordToken, 'Demo Coordinator', '2348030000000', unilag);
q('INSERT INTO coordinators (token,name,phone,campus_id) VALUES (?,?,?,?)').run(token(), 'UNN Coordinator', '2348030000001', unn);
const cap = (name) => q('INSERT INTO captains (code,name,campus_id) VALUES (?,?,?)').run(code(12), name, unilag).lastInsertRowid;
const tobi = cap('Tobi (300L Law class rep)');
const ada = cap('Ada (Moremi Hall rep)');

let n = 0;
const student = (name, captain, pvc, mode, state, lga, ward, pu, verified = 0) =>
  q(`INSERT INTO users (token,name,phone,campus_id,captain_id,pvc_status,mode,state,lga,ward,pu_code,verified) VALUES (?,?,?,?,?,?,?,?,?,?,?,?)`)
    .run(token(), name, `23481000000${String(++n).padStart(2, '0')}`, unilag, captain, pvc, mode, state, lga, ward, pu, verified).lastInsertRowid;
const group = (name, leader, members, plan = {}) => {
  const gid = q('INSERT INTO groups (code,name,campus_id,leader_id,meet_point,meet_time,invite) VALUES (?,?,?,?,?,?,?)')
    .run(code(), name, unilag, leader, plan.point || null, plan.time || null, token(16)).lastInsertRowid;
  for (const id of [leader, ...members]) q('UPDATE users SET group_id = ? WHERE id = ?').run(gid, id);
  return gid;
};

const s1 = student('Chidi', tobi, 'have', 'campus', 'Lagos', 'Lagos Mainland', 'Akoka', '24-12-05-011', 1);
const s2 = student('Funmi', tobi, 'have', 'campus', 'Lagos', 'Lagos Mainland', 'Akoka', '24-12-05-011');
const s3 = student('Emeka', tobi, 'uncollected', 'campus', 'Lagos', 'Lagos Mainland', 'Akoka', '24-12-05-012');
const s4 = student('Zainab', tobi, 'have', 'campus', 'Lagos', 'Lagos Mainland', 'Akoka', '');
const g1 = group('Law 300L Squad', s1, [s2, s3, s4], { point: 'Faculty of Law car park', time: '7:30am' });

const s5 = student('Blessing', ada, 'have', 'campus', 'Lagos', 'Lagos Mainland', 'Yaba', '24-12-07-003', 1);
const s6 = student('Halima', ada, 'have', 'campus', 'Lagos', 'Lagos Mainland', 'Yaba', '24-12-07-003');
const s7 = student('Grace', ada, 'unsure', 'campus', 'Lagos', 'Lagos Mainland', 'Yaba', '');
group('Moremi Hall Girls', s5, [s6, s7]);

const s8 = student('Kunle', ada, 'have', 'campus', 'Lagos', 'Surulere', 'Itire', '24-17-02-009', 1);
const s9 = student('Sola', ada, 'have', 'campus', 'Lagos', 'Lagos Mainland', 'Akoka', '24-12-05-011');
const g3 = group('Jaja Boys', s8, [s9], { point: 'Jaja Hall gate', time: '7:00am' });

student('Ifeanyi', tobi, 'have', 'home', 'Anambra', 'Awka South', 'Amawbia', '', 1);
student('Ngozi', tobi, 'uncollected', 'home', 'Anambra', 'Awka South', '', '');
student('Chioma', ada, 'have', 'home', 'Anambra', 'Awka South', '', '');
student('Musa', null, 'have', 'home', 'Kano', 'Nassarawa', '', '');
student('David', null, 'lost', 'campus', 'Lagos', 'Lagos Mainland', 'Akoka', '');
student('Tunde', tobi, 'not_registered', 'campus', 'Lagos', 'Lagos Mainland', '', '');
student('Amaka', ada, 'have', 'campus', 'Lagos', 'Lagos Mainland', 'Akoka', '24-12-05-011');
student('Yemi', ada, 'have', 'campus', 'Lagos', 'Lagos Mainland', 'Yaba', '24-12-07-003');

setSetting('ticker_text', 'NDC sponsored message goes here · Set this text from the admin page');
setSetting('election_date', '2027-02-20');

if (process.env.ELECTION === '1') {
  const ago = (min) => new Date(Date.now() - min * 60000).toISOString().slice(0, 19).replace('T', ' ');
  setSetting('election_mode', '1');
  setSetting('election_started_at', ago(200));
  const ci = (u, status, min) => q('INSERT INTO checkins (user_id,status,source,created_at) VALUES (?,?,?,?)').run(u, status, 'web', ago(min));
  for (const u of [s1, s2, s4]) { ci(u, 'met', 150); ci(u, 'at_pu', 120); ci(u, 'accredited', 60); }
  ci(s1, 'voted', 20); ci(s2, 'voted', 15);
  ci(s3, 'met', 150);
  ci(s8, 'met', 190); ci(s9, 'met', 185); // Jaja Boys: last check-in > 2h ago -> silent
  q('INSERT INTO incidents (user_id,campus_id,group_id,kind,note,source,created_at) VALUES (?,?,?,?,?,?,?)')
    .run(s3, unilag, g1, 'not_on_list', 'BVAS not reading my PVC, officials say wait', 'sms', ago(30));
  void g3;
}

const tok = (id) => q('SELECT token FROM users WHERE id = ?').get(id).token;
const lone = q("SELECT token FROM users WHERE name = 'Amaka'").get().token;
const capCode = q('SELECT code FROM captains WHERE id = ?').get(tobi).code;
const invite = q('SELECT invite FROM groups WHERE id = ?').get(g1).invite;
console.log(`Seeded demo data.
Coordinator dashboard:  /coord/${coordToken}
Group leader (Chidi):   /me/${tok(s1)}
Member (Funmi):         /me/${tok(s2)}
Unverified, no group:   /me/${lone}
Captain sign-up link:   /join?cap=${capCode}
Group invite link:      /g/${invite}`);
