# Impossible overlap: show the conflicting constraints

Let t count triples. Require t >= 0. The A-only cell is A - AB - AC + t, so require t >= AB + AC - A. Repeat for B and C. Each pair-only cell, such as AB - t, also has to be nonnegative, so t cannot exceed the smallest inclusive pair count.

The no-tag cell is N - (A + B + C - AB - AC - BC) - t. Its nonnegativity adds one more upper bound. A known any-tag total fixes t in both directions. If the strongest lower bound exceeds the weakest upper bound, quote both constraints. Do not clamp a negative cell to zero. Check units, windows, deduplication and whether intersections include triples.
