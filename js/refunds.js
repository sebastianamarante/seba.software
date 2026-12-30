// Synthetic full refunds only. Each scenario starts with a fresh in-memory ledger.
// A records every delivery. B recognises an order already credited in this session.
export const scenarios = [
  { steps: ['status'], credits: [], screen: 'none' },
  { steps: ['cancel'], credits: [], screen: 'cancelled' },
  { steps: ['confirm'], credits: ['A'], screen: 'credited' },
  { steps: ['confirm', 'confirm'], credits: ['A'], screen: 'credited' },
  { steps: ['lost', 'retry'], credits: ['A'], screen: 'credited' },
  { steps: ['confirm', 'another'], credits: ['A', 'B'], screen: 'credited' },
];

export function simulate(steps, version) {
  if (version !== 'A' && version !== 'B') throw new RangeError('Unknown build');
  const credits = [];
  const approvals = new Set();
  let screen = 'ready';
  for (const step of steps) {
    const order = step === 'another' ? 'B' : 'A';
    if (step === 'status') screen = credits.includes(order) ? 'credited' : 'none';
    else if (step === 'cancel') screen = 'cancelled';
    else if (['confirm', 'lost', 'another', 'retry'].includes(step)) {
      if (step !== 'retry') approvals.add(order);
      if (!approvals.has(order)) { screen = 'approval'; continue; }
      if (version === 'A' || !credits.includes(order)) credits.push(order);
      screen = step === 'lost' ? 'pending' : 'credited';
    } else throw new RangeError('Unknown event');
  }
  return { screen, credits };
}

export function evaluateCase(scenario, version) {
  const actual = simulate(scenario.steps, version);
  return actual.screen === scenario.screen && actual.credits.length === scenario.credits.length
    && actual.credits.every((order, i) => order === scenario.credits[i]);
}
