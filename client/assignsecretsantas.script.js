function shuffleArray(array) {
  for (let i = array.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [array[i], array[j]] = [array[j], array[i]];
  }
}

function isValidAssignment(giver, receiver) {
  const normalize = name => name.trim().toLowerCase();
  return normalize(giver.name) !== normalize(receiver.name) &&
    !giver.exclude.split(',').map(normalize).includes(normalize(receiver.name));
}

function assignSecretSantas(participants) {
  const names = participants.map(participant => participant.name.trim().toLowerCase());
  if (participants.length < 2 || names.some(name => !name)) return 'missingNames';
  if (new Set(names).size !== names.length) return 'duplicateNamesError';

  // Find a complete matching, allowing separate groups when exclusions require them.
  const candidates = participants.map(giver => {
    const receivers = participants.map((_, index) => index).filter(index => isValidAssignment(giver, participants[index]));
    shuffleArray(receivers);
    return receivers;
  });
  const receiverToGiver = new Map();
  function match(giver, visited) {
    for (const receiver of candidates[giver]) {
      if (visited.has(receiver)) continue;
      visited.add(receiver);
      if (!receiverToGiver.has(receiver) || match(receiverToGiver.get(receiver), visited)) {
        receiverToGiver.set(receiver, giver);
        return true;
      }
    }
    return false;
  }
  const order = participants.map((_, index) => index);
  shuffleArray(order);
  for (const giver of order) {
    if (!match(giver, new Set())) return 'noValidAssignments';
  }
  const assignments = participants.map(participant => ({ ...participant }));
  receiverToGiver.forEach((giver, receiver) => {
    assignments[giver].secretSantaFor = participants[receiver].name;
  });
  return assignments;
}
