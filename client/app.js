const translations = {
  es: {
    headerTitle: '🎅 Sorteo del Amigo Invisible 🎅',
    instructions: 'Añade los nombres y las exclusiones, separados por comas. Pulsa «Realizar sorteo» para ver todos los resultados.',
    nameTh: 'Nombre', exclusionTh: 'No puede regalar a (nombres separados por comas)', deleteTh: 'Borrar',
    addFriendsButton: 'Añadir más amigos', clearAllButton: 'Borrar todos', drawButton: 'Realizar sorteo',
    graphTitle: 'Conexiones de regalos', resetGraphButton: 'Ordenar en círculo',
    graphHelp: 'Las flechas van de quien regala a quien recibe. Arrastra los nombres para moverlos; selecciónalos para destacar sus conexiones. También puedes usar Tab y las teclas de dirección.',
    resultsTitle: 'Resultados del sorteo', giverTh: 'Quién regala', receiverTh: 'A quién regala',
    missingNames: 'Introduce al menos dos participantes y completa todos los nombres.',
    duplicateNamesError: 'Hay nombres repetidos. Usa un nombre distinto para cada participante.',
    noValidAssignments: 'No hay un sorteo posible con estas exclusiones. Revísalas e inténtalo de nuevo.',
    success: '¡Sorteo realizado!', namePlaceholder: 'Nombre', exclusionPlaceholder: 'Ej.: Ana, Pedro',
  },
  en: {
    headerTitle: "🎅 Secret Santa's Draw 🎅",
    instructions: 'Add names and exclusions, separated by commas. Click “Run draw” to see all results.',
    nameTh: 'Name', exclusionTh: 'Cannot give to (comma-separated names)', deleteTh: 'Delete',
    addFriendsButton: 'Add more friends', clearAllButton: 'Clear all', drawButton: 'Run draw',
    graphTitle: 'Gift connections', resetGraphButton: 'Arrange in a circle',
    graphHelp: 'Arrows point from giver to recipient. Drag names to move them; select them to highlight their connections. You can also use Tab and the arrow keys.',
    resultsTitle: 'Draw results', giverTh: 'Giver', receiverTh: 'Recipient',
    missingNames: 'Add at least two participants and fill in every name.',
    duplicateNamesError: 'Duplicate names found. Use a different name for each participant.',
    noValidAssignments: 'No draw is possible with these exclusions. Review them and try again.',
    success: 'Draw completed!', namePlaceholder: 'Name', exclusionPlaceholder: 'E.g.: Ana, Pedro',
  },
};
let lang = sessionStorage.getItem('preferredLanguage') === 'en' ? 'en' : 'es';
let messageKey = null;
let assignments = null;
const tbody = document.querySelector('#friendsTable tbody');

function readStored(key) {
  try { return JSON.parse(sessionStorage.getItem(key)); } catch { return null; }
}
function getParticipants() {
  return Array.from(tbody.rows, row => ({
    name: row.querySelector('[name="name"]').value.trim(),
    exclude: row.querySelector('[name="exclude"]').value.trim(),
  }));
}
function persistParticipants() {
  sessionStorage.setItem('secretSantaParticipants', JSON.stringify(getParticipants()));
}
function invalidateResults() {
  assignments = null;
  giftGraph.clear();
  sessionStorage.removeItem('secretSantaAssignments');
  document.getElementById('results').hidden = true;
  document.querySelector('#resultsTable tbody').replaceChildren();
  messageKey = null;
  document.getElementById('messageArea').hidden = true;
  persistParticipants();
}
function addRow(participant = { name: '', exclude: '' }) {
  const row = tbody.insertRow();
  for (const name of ['name', 'exclude']) {
    const input = document.createElement('input');
    input.type = 'text';
    input.name = name;
    input.value = participant[name] || '';
    input.addEventListener('input', invalidateResults);
    row.insertCell().append(input);
  }
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'delete-btn';
  button.addEventListener('click', () => {
    row.remove();
    invalidateResults();
    updateLanguage();
  });
  row.insertCell().append(button);
}
function updateLanguage() {
  const text = translations[lang];
  document.documentElement.lang = lang;
  for (const [id, value] of Object.entries(text)) {
    const element = document.getElementById(id);
    if (element) element.textContent = value;
  }
  document.getElementById('languageSwitcher').textContent = lang === 'es' ? 'Switch to English' : 'Cambiar a Español';
  tbody.querySelectorAll('input').forEach(input => {
    input.placeholder = input.name === 'name' ? text.namePlaceholder : text.exclusionPlaceholder;
    input.setAttribute('aria-label', input.name === 'name' ? text.nameTh : text.exclusionTh);
  });
  tbody.querySelectorAll('button').forEach(button => {
    button.textContent = text.deleteTh;
    button.disabled = tbody.rows.length <= 2;
  });
  if (messageKey) document.getElementById('messageArea').textContent = text[messageKey];
  giftGraph.setLanguage(lang);
}
function showMessage(key) {
  messageKey = key;
  const message = document.getElementById('messageArea');
  message.textContent = translations[lang][key];
  message.className = key === 'success' ? 'message-success' : 'message-error';
  message.hidden = false;
}
function renderResults() {
  const body = document.querySelector('#resultsTable tbody');
  body.replaceChildren();
  for (const assignment of assignments) {
    const row = body.insertRow();
    row.insertCell().textContent = assignment.name;
    row.insertCell().textContent = assignment.secretSantaFor;
  }
  document.getElementById('results').hidden = false;
  giftGraph.render(assignments, lang);
}

document.getElementById('drawButton').addEventListener('click', () => {
  invalidateResults();
  const result = assignSecretSantas(getParticipants());
  if (typeof result === 'string') return showMessage(result);
  assignments = result;
  sessionStorage.setItem('secretSantaAssignments', JSON.stringify(assignments));
  renderResults();
  showMessage('success');
});
document.getElementById('addFriendsButton').addEventListener('click', () => {
  addRow();
  invalidateResults();
  updateLanguage();
  tbody.lastElementChild.querySelector('input').focus();
});
document.getElementById('clearAllButton').addEventListener('click', () => {
  tbody.replaceChildren();
  addRow();
  addRow();
  invalidateResults();
  updateLanguage();
});
document.getElementById('languageSwitcher').addEventListener('click', () => {
  lang = lang === 'es' ? 'en' : 'es';
  sessionStorage.setItem('preferredLanguage', lang);
  updateLanguage();
});

const savedAssignments = readStored('secretSantaAssignments');
const savedParticipants = readStored('secretSantaParticipants');
const participants = Array.isArray(savedParticipants) ? savedParticipants : Array.isArray(savedAssignments) ? savedAssignments : [];
participants.filter(p => p && typeof p.name === 'string' && typeof p.exclude === 'string').forEach(addRow);
while (tbody.rows.length < 2) addRow();
updateLanguage();
persistParticipants();
if (Array.isArray(savedAssignments) && savedAssignments.length === tbody.rows.length && savedAssignments.every((p, i) => {
  const current = getParticipants()[i];
  return p && p.name === current.name && p.exclude === current.exclude && typeof p.secretSantaFor === 'string';
})) {
  assignments = savedAssignments;
  renderResults();
}
