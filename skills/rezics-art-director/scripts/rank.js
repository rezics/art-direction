// SPDX-License-Identifier: AGPL-3.0-only
// A shortlist orders trials. The artist still chooses from the rendered evidence.
(() => {
  'use strict';
  const costs = ['low', 'medium', 'high'];
  const densities = ['none', 'short', 'long'];
  function assess(p, b, info) {
    const matching = info.mood.filter((word) => p.mood.includes(word));
    const content = p.content.includes(b.content);
    const motion = p.motion.includes(b.motion);
    const copy = densities.indexOf(info.density) <= densities.indexOf(p.copy);
    const cost = costs.indexOf(p.cost) <= costs.indexOf(b.budget);
    const cautions = [p.watch];
    if (!content) cautions.push('Test whether the ' + b.content + ' still reads without explanation.');
    if (!motion) cautions.push('Make a separate timing test for ' + b.motion + '.');
    if (!copy) cautions.push('Keep the copy in a separate type layer and proof it at delivery size.');
    if (!cost) cautions.push('Above the effort target. Simplify the trial before committing.');
    const score = 4 * content + 2 * Math.min(2, matching.length) + 3 * motion + 7 * copy + 4 * cost;
    return {
      score,
      id: p.id,
      skill: p.skill,
      dir: p.dir,
      fit: { mood: matching, content, motion, copy, effort: p.cost, withinBudget: cost },
      trial: p.trial,
      cautions,
    };
  }

  function shortlist(installed, brief, info) {
    const ranked = [...installed.values()].map((p) => assess(p, brief, info)).sort((a, b) => b.score - a.score);
    const matches = ranked.filter(({ fit }) => fit.content && fit.motion && fit.copy && fit.withinBudget);
    const picks = matches.length >= 2 ? matches.slice(0, 3) : ranked.slice(0, 2);
    return { ranked, picks };
  }
  globalThis.RezicsDirector = Object.freeze({ shortlist, costs });
})();
