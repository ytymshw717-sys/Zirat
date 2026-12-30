# v148: pirate, robot, huntress, bull

Second group on the measured skeleton (see v146, v147).

- `NRG` bodies 4, 6, 19 added. The pirate and the bull share body 19, so `nrStep` picks the personality by hero index (`NRH[v.idx]`), not by body.
- `nrWeap`: the pirate's cutlass and the bull's axe are real meshes on the right hand bone (their sculpts came with empty fists). Only on the new skeleton; portraits keep the old one.
- `LIVE`: `b2` = the second brow when a face is not symmetrical, `wh` = colour of the white of the eye (robot = cyan).
- Skin patterns (gold, galaxy...) no longer paint over a living face (`lvFa`).
- Skin accessories follow the new neck and chest joints. The eyepatch sits on the eye.
- Tests: `t_body` and `t_living` cover the four new heroes.
