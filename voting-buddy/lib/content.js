// Static reference data and copy.

const STATES = [
  'Abia', 'Adamawa', 'Akwa Ibom', 'Anambra', 'Bauchi', 'Bayelsa', 'Benue', 'Borno', 'Cross River',
  'Delta', 'Ebonyi', 'Edo', 'Ekiti', 'Enugu', 'FCT', 'Gombe', 'Imo', 'Jigawa', 'Kaduna', 'Kano',
  'Katsina', 'Kebbi', 'Kogi', 'Kwara', 'Lagos', 'Nasarawa', 'Niger', 'Ogun', 'Ondo', 'Osun', 'Oyo',
  'Plateau', 'Rivers', 'Sokoto', 'Taraba', 'Yobe', 'Zamfara',
];

const PVC = {
  have: { label: 'I have my PVC in hand', short: 'PVC ready', tone: 'ok' },
  uncollected: { label: 'Registered, but not collected yet', short: 'Not collected', tone: 'warn' },
  lost: { label: 'Lost or damaged', short: 'Lost/damaged', tone: 'bad' },
  not_registered: { label: 'Not registered', short: 'Not registered', tone: 'bad' },
  unsure: { label: "I'm not sure", short: 'Not sure', tone: 'warn' },
};

const MODE = {
  campus: { label: 'Near campus (I vote where I school)', short: 'Campus voter' },
  home: { label: 'At home (I vote in another town)', short: 'Home voter' },
};

// Election-day check-in steps, in order. `sms` is the reply code for the SMS fallback.
const CHECKINS = [
  { key: 'met', label: 'Met up with my buddies', short: 'Met up', sms: '1' },
  { key: 'at_pu', label: 'At the polling unit', short: 'At PU', sms: '2' },
  { key: 'accredited', label: 'Accredited', short: 'Accredited', sms: '3' },
  { key: 'voted', label: 'Voted', short: 'Voted', sms: '4' },
  { key: 'home_safe', label: 'Home safe', short: 'Home safe', sms: '5' },
];
const CHECKIN = Object.fromEntries(CHECKINS.map((c, i) => [c.key, { ...c, step: i + 1 }]));

const INCIDENTS = {
  violence: 'Violence or thugs',
  intimidation: 'Intimidation or threats',
  vote_buying: 'Vote buying',
  bvas: 'BVAS / machine not working',
  no_officials: 'No INEC officials or materials',
  not_on_list: "My name or PVC isn't working",
  separated: "I've lost my buddies",
  other: 'Other',
};

const WILL_VOTE = {
  yes: 'Yes, definitely',
  likely: 'Probably',
  unsure: 'Not sure yet',
};

module.exports = { WILL_VOTE, STATES, PVC, MODE, CHECKINS, CHECKIN, INCIDENTS };
