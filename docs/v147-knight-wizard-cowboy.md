# v147 - real bodies for the knight, the wizard and the cowboy

Same skeleton as the ninja (v146), plus:
- `NRG[id].hold`: direction of the thing in each hand. The hand turns so the sword / staff / gun points where the pose says (weapon pitch and yaw take the wrist and curl numbers). `rr`: everything further than this from the forearm line moves with the hand.
- `nrSolve` scales steps and jumps by leg length (`R.k`), so short legs do not slide.
- `NRH[id]`: personality - run numbers and arms, idle, five little waiting actions, two alternating attacks, aim.
  - Knight: heavy stomping run, sword up; overhead chop / sideways cut; salute, fist on chest.
  - Wizard: light run with the staff at the side; staff strike / sweep; floating hop, staff circle.
  - Cowboy: swagger; shot from the shoulder / from the hip with recoil; hat tip, blowing on the barrel.
- `LIVE[id]`: `tp` rim above the face (helmet), `wg` hair over one eye, `cp` cape on a spring, no `e` = painted glasses stay.
- Menu: walk-in entrances now really walk.
- Tests: `t_body.js`, `t_living.js` cover all four heroes. Off: `window.__RIG=0`, `window.__LIVE=0`.
