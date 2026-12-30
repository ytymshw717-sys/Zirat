# v149: alien, bomber, dragon, vampire, juggler

Third group on the measured skeleton (see v146-v148).

- `NRG` bodies 5, 9, 10, 15. The bomber and the juggler share body 15, so both moved together, each with its own `NRH`.
- `nrWeap`: the bomber holds a real bomb in the left hand. It leaves the hand with the throw (`L.gone`) and a new one pops in.
- The alien's eyelids follow the skin dye (`lvSkD`, body 5 only, own shader cache key).
- Robot (v148): stronger wind-up and recoil. Pirate: the eyepatch strap sits closer to the head.
- Tests: `t_body` measures the throwing hand (left for the bomber).
- A shot or a run that cuts a fidget blends the whole body over .15 s (`R.fc`); before, the hands snapped in one frame. Test: `tests/t_fidget.js`.
