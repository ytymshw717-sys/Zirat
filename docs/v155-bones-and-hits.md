# v155: arms with bones, blows that land, readable effects

The player: "the arms look like rubber, as if there are no bones; attacks and effects are still not good".

**What was wrong**
- The elbow's skin weights were smeared along the whole arm, the elbow had no hinge axis, and the wrists were limp: the arm bent like a hose.
- Melee damage came at the press, before the weapon arrived.
- Shots dropped to hip height at once; the effects were additive, so on the light floor they turned white.

**Shared**
- `nrBone`: short elbow fold, hard upper arm / forearm / hand. `nrSolve`: the elbow is a hinge. Wrist range limited, twist shared with the forearm.
- `nrMus`: arm joints and trunk twist have a limited speed and pull, so the fastest blow takes several frames and never teleports.
- `STQ`/`STD`/`stStep`: melee damage, explosion and sound happen at contact (.07-.13 s after the press). Online: the host applies the same delay.
- Shots and flashes start in front of the body, keep the hand's height and sink slowly.
- Drak no longer blinks out during its own lunge.

**Per hero:** own wind-up, strike and hold for all 20; own shot, trail, flash and hit (solid shapes, dark edge, hero colour).

**Not tested:** a real phone, how it sounds.
