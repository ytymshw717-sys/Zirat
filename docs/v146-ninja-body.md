# v146 – the ninja's real body (one-hero trial, step 2)

Why: v145 gave the ninja a living face and hair, but the body still moved like a doll. The cause: the joints were not inside the limbs, the torso was one block, and there were no wrists.

- `NRG` measured joints per hero, `nrGeo` new skin weights (18 bones: + chest, hands, fingers), `nrSet` moves the nodes. The weights are a separate copy (`nrBase`), so portraits and duel mode keep the old skeleton. `NRW` is raised only while a battle or menu hero is built.
- `nrSolve`: legs by IK, so feet stay planted in every direction; arms by direction.
- Run: ninja run with 20-27% of the human run mixed in. No two steps are identical.
- Waiting (`nrIdle` + `NRF`): on the toes, bouncing; looks around, plays with a hand, hops, shadow punches, shakes out the arms. Picked irregularly.
- Throw: over the head, hips then chest then arm, 0.46 s. Hands take turns.
- Also: aiming, super jump, hit, knock-out (`nrFall`), menu entrance/tap/cheer/wave (`nrMenu`).
- Off switch: `window.__RIG=0` before load. Test: `tests/t_body.js`.

Next heroes need: an `NRG` entry with measured joints, `LIVE` data, and their own idle/run/attack style.
