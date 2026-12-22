# One Round at the River with Kling 4.5

This optional variant keeps the original story, characters, soundtrack and 410-frame timeline. Its four action shots use Kling 4.5 Preview; static dialogue uses MiniMax H3 Max with the original per-speaker audio. Happy WAN remains the automatic action default.

[Watch the showcase, with production notes and provenance](../../../../docs/showcase/kling-4.5/README.md). The finished MP4 is hosted as a GitHub attachment, outside Git history.

To select the workflow in a new render of this example, add `model: kling` and `resolution: 480p` to `charge`, `exchange`, `finish` and `fall` in `prompts/bout-s01/04_shots.yml`. Keep `line`, `tag` and the two opening character clips on `model: auto` or `model: h3`. Do not change the whole scene to Kling: the dialogue needs H3's target audio.

Generate the action previews, retain their receipt paths, and follow the [Kling review and conversion commands](../../references/kling.md). Review the raw 480p files before converting; the timeline assembler can resize a draft locally, which is not a native conversion. After approval, convert each saved draft ID and rebuild the same edit from the full-resolution outputs, preserving the drafts separately.

The showcase uses a selected 14-frame interval of the finishing punch starting 12 frames into its new take. That cut places fist contact near the existing 10.083-second impact cue. Inspect a new take before reusing that offset; generated timing varies. Dialogue is never retimed.
