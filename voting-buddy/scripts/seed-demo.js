// Fills the database with fictional demo data so you can click around.
// Usage: DB_PATH=data/demo.db npm run seed:demo
const { q, code, token } = require('../lib/db');

if (q('SELECT COUNT(*) n FROM campuses').get().n) {
  console.log('Database already has data; not seeding. Use a fresh DB_PATH.');
  process.exit(0);
}

const campus = (name, state) => q('INSERT INTO campuses (name,state) VALUES (?,?)').run(name, state).lastInsertRowid;
const unilag = campus('University of Lagos (UNILAG)', 'Lagos');
campus('University of Nigeria, Nsukka (UNN)', 'Enugu');
campus('Ahmadu Bello University (ABU), Zaria', 'Kaduna');

const coordToken = token();
q('INSERT INTO coordinators (token,name,phone,campus_id) VALUES (?,?,?,?)').run(coordToken, 'Demo Coordinator', '2348030000000', unilag);
const cap = (name) => q('INSERT INTO captains (code,name,campus_id) VALUES (?,?,?)').run(code(), name, unilag).lastInsertRowid;
const tobi = cap('Tobi (300L Law class rep)');
const ada = cap('Ada (Moremi Hall rep)');

let n = 0;
const student = (name, captain, pvc, mode, state, lga, ward, pu) =>
  q(`INSERT INTO users (token,name,phone,campus_id,captain_id,pvc_status,mode,state,lga,ward,pu_code) VALUES (?,?,?,?,?,?,?,?,?,?,?)`)
    .run(token(), name, `23481000000${String(++n).padStart(2, '0')}`, unilag, captain, pvc, mode, state, lga, ward, pu).lastInsertRowid;
const group = (name, leader, members, plan = {}) => {
  const gid = q('INSERT INTO groups (code,name,campus_id,leader_id,meet_point,meet_time) VALUES (?,?,?,?,?,?)')
    .run(code(), name, unilag, leader, plan.point || null, plan.time || null).lastInsertRowid;
  for (const id of [leader, ...members]) q('UPDATE users SET group_id = ? WHERE id = ?').run(gid, id);
};

const s1 = student('Chidi', tobi, 'have', 'campus', 'Lagos', 'Lagos Mainland', 'Akoka', '24-12-05-011');
const s2 = student('Funmi', tobi, 'have', 'campus', 'Lagos', 'Lagos Mainland', 'Akoka', '24-12-05-011');
const s3 = student('Emeka', tobi, 'uncollected', 'campus', 'Lagos', 'Lagos Mainland', 'Akoka', '24-12-05-012');
const s4 = student('Zainab', tobi, 'have', 'campus', 'Lagos', 'Lagos Mainland', 'Akoka', '');
group('Law 300L Squad', s1, [s2, s3, s4], { point: 'Faculty of Law car park', time: '7:30am' });

const s5 = student('Blessing', ada, 'have', 'campus', 'Lagos', 'Lagos Mainland', 'Yaba', '24-12-07-003');
const s6 = student('Halima', ada, 'have', 'campus', 'Lagos', 'Lagos Mainland', 'Yaba', '24-12-07-003');
const s7 = student('Grace', ada, 'unsure', 'campus', 'Lagos', 'Lagos Mainland', 'Yaba', '');
group('Moremi Hall Girls', s5, [s6, s7]);

const s8 = student('Kunle', ada, 'have', 'campus', 'Lagos', 'Surulere', 'Itire', '24-17-02-009');
const s9 = student('Sola', ada, 'have', 'campus', 'Lagos', 'Lagos Mainland', 'Akoka', '24-12-05-011');
group('Jaja Boys', s8, [s9], { point: 'Jaja Hall gate', time: '7:00am' });

student('Ifeanyi', tobi, 'have', 'home', 'Anambra', 'Awka South', 'Amawbia', '');
student('Ngozi', tobi, 'uncollected', 'home', 'Anambra', 'Awka South', '', '');
student('Chioma', ada, 'have', 'home', 'Anambra', 'Awka South', '', '');
student('Musa', null, 'have', 'home', 'Kano', 'Nassarawa', '', '');
student('David', null, 'lost', 'campus', 'Lagos', 'Lagos Mainland', 'Akoka', '');
student('Tunde', tobi, 'not_registered', 'campus', 'Lagos', 'Lagos Mainland', '', '');
student('Amaka', ada, 'have', 'campus', 'Lagos', 'Lagos Mainland', 'Akoka', '24-12-05-011');

const leader = q('SELECT token FROM users WHERE id = ?').get(s1).token;
const lone = q("SELECT token FROM users WHERE name = 'Amaka'").get().token;
console.log(`Seeded demo data.
Coordinator dashboard: /coord/${coordToken}
Group leader (Chidi):  /me/${leader}
Student with no group: /me/${lone}`);
