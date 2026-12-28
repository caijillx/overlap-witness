// Three tags, common population, inclusive intersections. No row data needed.
export function solve(input) {
  const keys = ['N', 'A', 'B', 'C', 'AB', 'AC', 'BC'];
  if (!input || typeof input !== 'object') throw new TypeError('Expected an object');
  if (Object.hasOwn(input, 'any')) keys.push('any');
  for (const key of keys) {
    const value = input[key];
    if (!Number.isSafeInteger(value) || value < 0 || value > 1e12) {
      throw new RangeError(key + ' must be an integer between 0 and 10^12');
    }
  }
  if (Object.keys(input).some(k => !keys.includes(k))) throw new Error('Unknown count');
  const {N, A, B, C, AB, AC, BC, any} = input;
  const base = A + B + C - AB - AC - BC;
  const floors = [[0, 'ABC'], [AB+AC-A, 'A only'], [AB+BC-B, 'B only'], [AC+BC-C, 'C only']];
  const ceilings = [[AB, 'AB only'], [AC, 'AC only'], [BC, 'BC only'], [N-base, 'none']];
  if (any !== undefined) {
    floors.push([any-base, 'any']);
    ceilings.push([any-base, 'any']);
  }
  const [low, lowerReason] = floors.sort(([a], [b]) => b-a)[0];
  const [high, upperReason] = ceilings.sort(([a], [b]) => a-b)[0];
  const bounds = {low, lowerReason, high, upperReason};
  if (low > high) return {status: 'impossible', bounds, witnesses: []};

  const table = t => ({
    cells: {none: N-base-t, A: A-AB-AC+t, B: B-AB-BC+t, C: C-AC-BC+t,
            AB: AB-t, AC: AC-t, BC: BC-t, ABC: t},
    any: base+t, exactlyTwo: AB+AC+BC-3*t, atLeastTwo: AB+AC+BC-2*t
  });
  return {
    status: low === high ? 'exact' : 'ambiguous', bounds,
    witnesses: low === high ? [table(low)] : [table(high), table(low)]
  };
}

export const examples = {
  ambiguous: {N:100, A:40, B:35, C:30, AB:15, AC:10, BC:12},
  exact: {N:100, A:40, B:35, C:30, AB:15, AC:10, BC:12, any:74},
  impossible: {N:16, A:6, B:6, C:6, AB:5, AC:5, BC:0}
};
