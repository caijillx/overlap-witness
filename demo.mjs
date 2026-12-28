import {solve, examples} from './witness.mjs';
const cases = process.argv.length > 2 ? [JSON.parse(process.argv[2])] : Object.values(examples);
for (const input of cases) {
  const {status, bounds, witnesses} = solve(input);
  const {low, high, lowerReason, upperReason} = bounds;
  console.log(status.toUpperCase(), JSON.stringify(input));
  console.log('Triple count >=', low, '('+lowerReason+'), <=', high, '('+upperReason+')');
  if (witnesses.length) console.table(witnesses.map(({cells, ...totals}) => ({...cells, ...totals})));
  if (status === 'ambiguous') console.log('At least two: by steps of 2. Ask for the distinct any-tag total.');
  console.log('Rule only (not proof of your inputs): rules/'+status+'/SKILL.md — proof/'+status+'.cite.json\n');
}
