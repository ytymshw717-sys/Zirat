{
  "char-leo-v1" => { steps: [Steps::RefBase] },
  "char-grandpa-v1" => { steps: [Steps::RefBase] },
  "loc-bedroom-v1" => { steps: [Steps::RefBase] },
  "loc-doorway-v1" => { steps: [Steps::RefBase] },
  "s01" => {
    steps: [Steps::Dialogue, Steps::Music, Steps::Mix, Steps::Keyframes, Steps::Shots, Steps::Overlay],
    **scene(768), music_fade: 1.0, mix: { voice_lift_db: 6, music_db: -9, dialogue_db: 0, duck: true }
  }
}
