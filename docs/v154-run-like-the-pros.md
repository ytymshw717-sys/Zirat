# v154: the whole run rebuilt, every hero with its own arms and attack

The player: "the movement is still not good enough".

**What was wrong (measured on the reference video, principles only):** our body bounced 5-6 times a second in tiny steps under the hips, and a foot was on the ground 30-60% of the time. A good cartoon run has about 1/4 of the cycle on the ground, a push, a real flight, and a slow strong bounce.

**Shared (all 20 heroes)**
- `nrRun`: slower cadence, longer stride, heel to the seat, front leg reaches, flight; `nrSolve` lets a far foot rise (no knee flips).
- Running sideways / backwards while aiming: hips turn toward the way the legs go, chest stays on the target (no more splits).
- Shots: the old pose dies out faster (`nrEase` W), so the wind-up is visible and hand and bullet belong together.
- Turns: at most 22 rad/s. Start of a run: smaller lean, face in view. Super: arms in a V beside the head. Hair springs softer.

**Per hero:** new arms in the run, idle with weight on one leg, full-body attack for 0-7, 9, 10, 12, 13, 15-17, 19. Weapons out of the face. Jed's glove, Drake's shoes/cuffs (coat wind was blowing the trousers), Boomi's hem, Sol's hair, Riff's knee hole fixed.
Nova (11), Bo (14) and Viper (18) moved from the old rigs to the `nr` body with living faces.

**Tests:** hero lists now hold all 20. `t_body` hand step limit .3 -> .46 and `t_fidget` .35 -> .42 after frame 2: strikes are quick on purpose now; `t_smooth` (real pops) keeps its limits. Rex's throw limit .38 (both claws go back, the hand travels less).

**Known:** hoods and big hair hide faces from the pure side; Boom (8) and Kap (3) wait for new bodies; small torn edges on Viper close up.
