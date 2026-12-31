# v153: smooth motion (shared causes)

Found by a 60 fps scan of all 20 heroes (one-frame jumps of every joint, stretched net edges, floor contact). `tests/t_smooth.js` keeps it that way.

- **Knees**: a lifted ankle came as near as 3 % of the leg length to the hip, so the knee had no direction and flipped (up to 53 cm in one frame). `nrSolve` keeps a lifted ankle about half a leg below the hip.
- **Pops** at the start or end of a shot, when a fidget is cut and at a knock-out: `nrEase` keeps the old pose's offset and speed and lets them die out (~.15 s) over the new move. Hips and feet are included; the legs keep running.
- **Clock**: heroes moved by the frame's time, the camera and the poses by `performance.now()` at drawing time. Now both use the frame's time (`__rt`). Camera speed spread .91 -> .09.
- **Hit-stop**: the body's own time (`R3.pt`) freezes together with the world, so a hit no longer cuts the run for 9-16 frames.
- **Running strikes**: hips + spine + chest lean is capped softly at about .8 rad, the face stays in view.
- **Weapons**: `nrFloor` finds the far points of whatever a hand holds and tips it up just enough to stay above the ground.
- **Sideways run**: one foot passes in front of the other.

Still open: each hero's own bugs (Ray's bow through the cape, Drake's trouser cuffs, Boomi's coat, Sol's hair, Jed's glove, Riff's cloth) and heroes 11, 14, 18, which still use the old clips.
