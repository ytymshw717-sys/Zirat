# Plan: Message From Tomorrow

Status: NOT approved, nothing paid has run. 32 s (768 frames), vertical 9:16, English voices, burned-in subtitles.
A boy gets voicemails from himself, sent tomorrow. The last one was sent sixty years from now.

## Cost scope
| Model | First pass | Retake ceiling | Price source |
| --- | --- | --- | --- |
| MiniMax H3 Max 768P | 10 takes, 30 s | 20 s more | fal.ai, 23 Dec 2026: $0.08 per second, so $2.40, at most $4.00 |
| GPT Image 2.6 (high) | 4 sheets + 10 keyframes | 5 more | billed per token ($30 per 1M output image tokens); no per-image total confirmed |
| ElevenLabs Eleven v4 | 6 lines | 4 more | price not confirmed |
| ElevenLabs Music v2.5 | 1 score, 32 s | 1 more | price not confirmed |
| ElevenLabs Sound Effects | 7 sounds | 3 more | price not confirmed |
Read the live prices before the first paid call and stop at the ceiling the user sets.

## Look, cast, scenes
Style: `config/style.md`. Voices: `config/cast.yml`. Frames, prompts, lines and shots: `prompts/s01/`.
| Seconds | Picture | Sound |
| --- | --- | --- |
| 0-2.5 | HOOK. Phone lights up in the dark. p5 text: 1 NEW VOICEMAIL / FROM: YOU / SENT: TOMORROW | buzz, low drone |
| 2.5-5 | Leo listens | "...That's my voice." |
| 5-9.5 | Red umbrella in the sun, everyone laughs. Cut: a wall of rain, only Leo is dry | voicemail: "Take the umbrella." |
| 9.5-13.5 | Crooked clock. Cut: it lies on his empty chair | voicemail: "Don't sit under the clock." crash |
| 13.5-16.5 | Leo stops smiling | voicemail: "Call Grandpa. Today." |
| 16.5-18.5 | He runs through the rain, no umbrella | strings rise |
| 18.5-23 | Grandpa in the amber doorway, two cups ready | "Oh! I was just about to call you." |
| 23-28.5 | Night, Grandpa's cardigan on his shoulders. An old voice on the phone | "Thank you. I waited sixty years... to hear him laugh again." |
| 28.5-32 | p5 text: SENT: 60 YEARS FROM NOW, then "What would tomorrow-you say?" | last piano note |

## Order and review
Leo's sheet and the bedroom first; then Grandpa and the doorway; voices (Whisper check); score; keyframes; takes, with
`run` and `door` first because they are the hardest; overlay; sound effects. Overlay, score plan and SFX cues are
written after the voices, because line lengths move the cuts. Watch every shot, mouths move only on their own lines.

## Local changes
The project's copy of the toolkit is set to 9:16: `gpt_image26.rb`, `keyframes.rb`, `shots.rb`, `ffmpeg.rb`.
