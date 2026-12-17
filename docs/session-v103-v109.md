# Zirat session summary: v103 to v109 (December 2026)

## What is live (main = index.html, NETVER 109)
- **v103 (bug):** enemies turned NaN (disappeared or froze) when hit or stunned before their first step. `e.sv` and `e.wp` were only set when `e.ms==null`, and stun sets `ms` first. Fix: initialise them separately.
- **v105:** objective pill per mode under the main pill, fades after 8s (`objText()`, `OBJT`, `window.__objState()`). The "hit 8 enemies" side quest was removed from siege, ball, show, team, gems, hot and pvp (`qnew` sets Q=null). In survive, boss and heist it shows only briefly (`QSH`). Siege shows no pill because its title already is the objective. Endless modes say "survive" (no false "win").
- **v109 (bug: black screen mid-fight):** the auto graphics tier (mid/low) was applied right AFTER render: `setPixelRatio` cleared the canvas, then all shaders recompiled, so the arena went black for 0.5-1.5s. The start-of-match hitch was counted in the frame average, so strong phones were downgraded too. Fix:
  - `r3tier()` runs right before render.
  - The 1.5s after each state change is skipped, and frames are clamped to 100ms.
  - A tier needs 2 slow windows in a row.
  - The tier is saved in `localStorage` key `zirat_gq` for 7 days, keyed by NETVER (`window.__NETVER`). Choosing quality in settings clears it.
  - Hooks: `window.__gq()`, `window.__gqForce('mid'|'low')`.
- v104-v107 and the game-feel layer came from another session working on main in parallel. Always `git fetch origin main` and merge before pushing; NETVER conflicts are common.

## Tests (tests/)
- `t_bot_modes.js` plays all modes with a bot and reports NaN or errors.
- `t_heroes_all.js` covers all 20 heroes (seeds the save `heroes_arena_save`).
- `t_objective.js` checks the objective pill.
- `t_restart.js` checks "play again" ten times.
- `t_black_flash.js` forces a tier switch and asserts no dark frame.
- `t_gq_persist.js` checks the saved tier.
- Dev-kit tests (`t_em`, `t_af`, `t_dir`, `t_mv`, `t_rot`, `mapkit/t_nav.js` 88/88) pass. They expect the file at `/home/user/zirat/index.html`.

## Not tested / open
- Real phone and online between two devices were never tested. Ask the player whether the black screen is gone and whether the game is still smooth (strong phones now stay on full quality).
- The cookie banner covers the lower-left of the shop and online screens until it is dismissed.
- Fable (advisor) needs credits; the advisor tool worked once set with /advisor.
