---
title: "Rota"
date: 2026-12-01
summary: "Rota splits chores fairly between roommates who barely know each other. It plans who does what, adjusts when someone's away, and shows exactly why each chore landed on you."
tags: ["Python", "FastAPI", "React", "TypeScript", "SQLite"]
featured: false
draft: false
visual: "rota"
---

Freshman year, my roommates and I kept a sheet of paper on the wall to record who did which chore. It told us what had happened. It couldn't tell us whose turn was next, or whether taking out the bins counted the same as vacuuming the floor.

Rota is the version I wish we'd had. You add your roommates and chores, rating each by effort and how often it should be done, and it plans the next few weeks. For every turn, the chore goes to whoever is available and has done that particular job the fewest times. The algorithm is a greedy assignment. If there is a tie, the person with the lightest total workload gets it. Everyone ends up with a fair share of each kind of chore, not just equal points.

It also explains why it is someone's turn, for fairness and clarity. And if one roommate is away on a retreat, or just too busy, they can add their unavailability.

[Try Rota live](https://rota-yd73.onrender.com/)
