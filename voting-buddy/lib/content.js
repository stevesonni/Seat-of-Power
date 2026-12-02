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

module.exports = { STATES, PVC, MODE };
