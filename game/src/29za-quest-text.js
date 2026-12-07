/* ---------- side-quest wording from the Story Tree ----------
   window.HONK_QTEXT (game/quest-text.js, exported from the Story Tree's Quests page) is {questId: {t, a, d}}: a new
   title, what the giver says when they ask, and what they say when you're done. Only what was changed is in it;
   anything left out keeps the game's own words. Applied once, at load, straight onto QUESTS. */
{const QT=window.HONK_QTEXT||{};for(const q of QUESTS){const o=QT[q.id];if(!o)continue;for(const k of ['t','a','d'])if(typeof o[k]==='string'&&o[k].trim())q[k]=o[k];}}
