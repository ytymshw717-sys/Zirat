# Automatic hybrid video routing

Default selection is `model: auto` (also `VIDEO_MODEL=auto`, or scene `video: { model: "auto" }`). The same selection works for shots, clips and standalone video:

- Static dialogue: MiniMax H3 Max at 768P, original mouth track sent as `target_audio_url`, with optional pinned end frame.
- Everything else: Happy WAN at 720p; reference mode when audio/references are supplied, otherwise image mode.

A nonempty named `audio:` track identifies dialogue by default. The author must classify substantial movement with `motion: action`; use `motion: static` for someone talking in place, including small gestures. Camera movement is independent: a slow push-in on a seated speaker remains static dialogue. The router does not guess acting from prose.

```yaml
- name: answer
  image: answer
  frames: 72
  audio: mei
  motion: static
  prompt: Mei answers quietly, with small mouth movements.
  camera: slow push-in
- name: running_reply
  image: run
  frames: 72
  audio: mei
  motion: action
  prompt: Mei runs along the aisle while calling back.
  camera: track alongside the runner
```

`audio: true` can be an entire soundtrack, so it alone does not identify dialogue. Set `dialogue: true` for static dialogue with a full soundtrack, or `dialogue: false` for named ambience/music inputs. Dialogue marked as action uses Happy WAN; force `model: h3` when lip-sync matters more than its motion tradeoff. Reference audio URLs alone do not identify dialogue.

Precedence: item `model`, scene `video.model`, `VIDEO_MODEL`, then auto. Explicit `h3`/`minimax`, `happy-wan`, and `seedance` keep their existing behavior. A per-item `model: auto` can restore routing inside a scene pinned to one provider.

Resolution defaults follow the chosen provider. In automatic mode, a shared 720p setting maps to H3's 768P tier (H3 has no 720P); Happy WAN receives 720p. 480p and 1080p map to the provider's casing. Explicit H3+720p remains unsupported. Keep a dialogue take within H3's duration limits; split long dialogue rather than silently changing its provider.

Existing cached takes are preserved. Changing model/motion metadata does not silently purchase replacement takes. Deliberately regenerate selected items with `ONLY=<names> FORCE=1`, or reuse accepted existing takes with recorded provenance. The manifest records the actual selected endpoint and input.

Kling 4.5 Preview is an opt-in alternative for action via `model: kling`; automatic routing continues to choose Happy WAN for those shots and H3 for static dialogue. Kling uses native 480p drafts followed by an approved `draft_id` conversion through `kling/v4.5-preview/draft-to-video`. Keep dialogue on `auto` or `h3`, since Kling's image-to-video endpoint does not accept reference audio. See [Kling's draft workflow](kling.md).
