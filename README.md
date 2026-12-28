# Overlap Witness

**Can 37 pairs come from just 17 tickets?** Yes. These two help desks publish identical aggregate counts for 100 support tickets. They disagree about how many tickets carry multiple tags.

| Possible desk | No tag | A only | B only | C only | AB only | AC only | BC only | ABC | Two or more |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| East | 22 | 25 | 18 | 18 | 5 | 0 | 2 | 10 | **17** |
| West | 32 | 15 | 8 | 8 | 15 | 10 | 12 | 0 | **37** |

In both rows, A = 40, B = 35, C = 30. The published intersections are AB = 15, AC = 10 and BC = 12, **including** the triples. Take AB: East has 5 + 10, West has 15 + 0. Both publish 15.

If an analyst tells you the answer is 26, you can reject it even though it lies between 17 and 37. Each triple contributes three pairs but counts as one ticket. The answer must be **37 minus twice the number of triples**, so it must be odd. Ask one follow-up: *How many distinct tickets had any tag?* If the answer is 74, then 6 tickets had all three tags and **25** had two or more.

## Try it without installing anything

Node 24. No data files, account, network or model needed for this part.

```sh
node demo.mjs
node demo.mjs '{"N":100,"A":40,"B":35,"C":30,"AB":15,"AC":10,"BC":12,"any":74}'
node --test witness.test.mjs
```

Give counts for the same population and period. Omit `any` if unknown. Use integer counts from 0 through 10¹², not percentages. Each record can carry each tag at most once. Three tags only. Never supply identifiers. The examples are synthetic.

## What should an agent say?

| Result | Action | Rule | Replay | Cite |
|---|---|---|---|---|
| Ambiguous | Return two possible tables, the step size and the missing count to request. | [Rule](rules/ambiguous/SKILL.md) | [Verify](proof/portable.json) | [Cite](proof/portable.json) |
| Exact | Return the unique counts, not identities. | [Rule](rules/exact/SKILL.md) | [Verify](proof/portable.json) | [Cite](proof/portable.json) |
| Impossible | Name two conflicting constraints. Do not silently repair the counts. | [Rule](rules/impossible/SKILL.md) | [Verify](proof/portable.json) | [Cite](proof/portable.json) |

In the impossible example, among six A tickets, five also carry B and five also carry C. At least four must carry both. Yet BC is reported as zero. Each two-tag table is individually possible; the three together are not.

The solver uses constant space. Each of eight disjoint cells is an affine function of the triple count with slope +1 or −1. Nonnegativity gives necessary bounds. They are sufficient too: at each allowed integer the eight cells construct a population with the given totals. The test oracle independently enumerates multisets of three-bit records for N = 0 to 4. It checks **117,340 input summaries**, including inconsistent ones, every possible value of `any`, and its absence.

## Replay the Knolo evidence

Install once from the lockfile. The remaining commands work offline. No global CLI, personal config or running server is needed.

```sh
npm ci --ignore-scripts --no-audit --no-fund
npm test
npm run verify
node proof.mjs --build fresh-proof
```

- `verify` mounts the included [V5 image](proof/portable.json) and policy under a temporary home. For each example it sends just the quoted rule heading, not the input counts, via MCP stdio. It requires one matching hit, checks the full source text, exports and verifies a fresh redacted receipt, then checks the stored query plan and object against that live hit. A valid receipt from the wrong branch is not sufficient. Finally it replays all three shipped bundles and compares the verify and cite JSON.
- `--build` builds from the three named Markdown sources in isolation, exports the skills scope and generates a new proof directory. Use a new directory each time. Receipt timestamps, IDs and bundle hashes can change. Never replace the shipped evidence with a partial run.
- The receipt checks query integrity, **not** the truth of the input counts, arithmetic or interpretation. The tests check the solver. The two example populations are witnesses, not inferred identities.

The [portable evidence file](proof/portable.json) stores the complete image as a byte array alongside the policy, pin, three redacted receipts and all six original CLI outputs. Verification unpacks these into a disposable directory. To inspect a newly rebuilt bundle after the build command above:

```sh
node node_modules/@knolo/cli/bin/knolo.mjs receipt verify fresh-proof/ambiguous.receipt.json --pack fresh-proof/skills.v5
node node_modules/@knolo/cli/bin/knolo.mjs receipt cite fresh-proof/ambiguous.receipt.json --pack fresh-proof/skills.v5
```

[Pin](proof/portable.json) · [Knolo receipt guide](https://github.com/HiveForensics-AI/knolo-core/blob/main/docs/guides/receipt-bundle.md)

```text
sha256     661464ed0c9ff0634b9f55dc8f9f52969f18f9072ba171a39db9810512e9339d
stateRoot  sha256-c967e69e0d692c20d86d98f8960cbcc793efd768690f74a5187067238630d47d
```

## License and provenance

Apache-2.0, see [LICENSE](LICENSE). All examples use synthetic data. No private records are included. Knolo packages are dependencies, not vendored here.
