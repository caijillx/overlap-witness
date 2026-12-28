# Exact overlap: reconcile one extra count

For three inclusive intersections, define base = A + B + C - AB - AC - BC. Count each item once per tag, then subtract once per pair. This leaves a weight of one for each single and double, but zero for a triple. The distinct count with any tag is therefore base + t, where t counts triples.

A trustworthy distinct any-tag count fixes t = any - base. If instead the number without tags is known, use any = N - none. Check all eight disjoint cell counts before accepting an answer. Sometimes nonnegativity alone already forces one t. Uniqueness refers to cell counts only, never to the identities of items.
