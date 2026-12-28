# Ambiguous overlap: give witnesses, not a point estimate

Count distinct items in one population. AB, AC and BC each include all items tagged ABC. If pair counts are exclusive, or if the time windows differ, stop. These rules do not apply.

Let t be the number with all three tags. With P = AB + AC + BC, the number with at least two tags is P - 2t. A triple appears three times in P but should count once. To get exactly two tags, subtract 3t instead.

When several integer t values are feasible, report both endpoint tables. They are possible worlds, not recovered records. All intermediate integer t values also work. The at-least-two count moves by two, not one: even a number inside the interval can be impossible. Ask for a distinct count of items with any tag, not for identifying records.
