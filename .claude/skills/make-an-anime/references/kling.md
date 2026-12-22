# Kling 4.5 Preview: draft, review, convert

Use `model: kling` explicitly. The default is **480p**, which is Kling's actual draft mode, not a local downscale. The [image-to-video schema](https://fal.ai/api/openapi/queue/openapi.json?endpoint_id=kling/v4.5-preview/image-to-video) accepts `start_image_url`, optional `end_image_url`, optional `prompt`, integer `duration` (3–45 seconds), `resolution` (480p or 1080p), and `enable_safety_checker`. Timeline durations round up, with a three-second minimum. The image determines aspect ratio. Reference audio, seed, Seedance's `draft` flag, and 720p are unsupported and rejected before submission.

This is an optional workflow. Automatic routing remains MiniMax H3 Max for static dialogue and Happy WAN for action and other footage. Select Kling only on the intended action shots; leave dialogue on `auto` or `h3` with its recorded voice.

The [draft-to-video schema](https://fal.ai/api/openapi/queue/openapi.json?endpoint_id=kling/v4.5-preview/draft-to-video) accepts **only `draft_id`** from the same account and converts to 1080p. Keep the original ID and `draft_expires_at` (Unix milliseconds). The schema permits up to 14 days, but a live preview on 2026-12-14 returned an expiry just one hour after completion. Always show and enforce the actual returned deadline. Never re-create the shot to perform an upscale.

## Standalone draft review

In an initialized project with the production plan approved, write `prompts/courier.json`:

```json
{
  "start_image_url": "https://your-host/first-frame.png",
  "prompt": "The courier pauses as the wind catches her scarf. Camera: slow push-in.",
  "duration": 10
}
```

```sh
ruby mv.rb 'kling:draft[prompts/courier.json,output/courier-480p.mp4]'
```

Deliver the actual `output/courier-480p.mp4` for review. Its adjacent `.mp4.json` receipt retains the full provider response, expiry, input and request ID. Repeat for each anime, then ask **Yes or No separately for each**. Production approval is not upscale approval. Record only the user's actual decision:

```sh
NOTE='User: courier yes' ruby mv.rb 'kling:review[output/courier-480p.mp4.json,yes]'
NOTE='User: lantern no' ruby mv.rb 'kling:review[output/lantern-480p.mp4.json,no]'
ruby mv.rb 'kling:complete[output/courier-480p.mp4.json,output/courier-1080p.mp4]'
```

No, missing approval, expired drafts, or changed receipts/videos block conversion before a paid request. A later No revokes a Yes. A new take needs its own review. Use a different output for the full-resolution video to preserve the reviewed draft. Queue receipts make interrupted submissions resumable; avoid `NEW_REQUEST=1` unless a new paid take is intended.

If the user explicitly authorizes generating fresh drafts **and converting them** in one instruction, that instruction can authorize conversion within its named scope. Bind it to each resulting receipt with `kling:review[...,yes]`, quoting the actual instruction in `NOTE` and identifying it as advance authorization. Do not claim the user watched unseen footage. Generic production approval alone is insufficient. When IDs expire, explain that native conversion needs new drafts; never substitute an external upscaler without authorization.

## Scene pipeline

```yaml
- name: courier
  model: kling
  resolution: 480p
  image: courier
  frames: 240
  prompt: The courier pauses as the wind catches her scarf.
  camera: slow push-in
```

Shots and clips save `draft_id`, `draft_expires_at`, and a `draft_receipt` alongside their raw take. Review the **raw 480p take**; the existing scene assembler still makes a local 1080p edit. Convert via `kling:complete` using that receipt, then assemble the approved full-resolution takes. The single-video pipeline can mux a local soundtrack, but Kling cannot consume that track as audio guidance. Use a different provider explicitly when lip-sync guidance is needed.

Both schemas are included in `openapi:fetch`. `kling:draft` and `kling:complete` are available via the credential-scoped MCP runner; `kling:review` is a local command recording the chat decision. The core tests mock Fal and verify routing, input validation, independent Yes/No decisions, expiry, replacement detection, and conversion request shape.

## Preview availability

On 2026-12-14 initial image-to-video submissions were queued successfully, but their results returned HTTP 403: `API access is currently unavailable but will be available soon`. A later user-authorized fresh request succeeded. A published schema or accepted queue request does not establish generation access. Preserve the queue receipt and report provider errors; do not automatically submit more drafts or substitute another model. Re-running identical input resumes its saved receipt. For an authorized fresh attempt after availability changes, `NEW_REQUEST=1` creates a new paid request; keep the original receipt as evidence first.

The live 480p tier has returned 832×464 and 848×480 H.264 footage at 24 fps with AAC audio. Deliver the actual draft without enlarging it and label it as the provider's 480p mode. A requested 3 seconds returned 73 frames (3.042 seconds); preserve the raw take and trim only in the edit.

## Verified native conversion showcase

On 2026-12-15, four fresh action drafts for [One Round at the River](../examples/03-riverbank-bout/kling.md) were successfully converted through `kling/v4.5-preview/draft-to-video`. Each completion request contained only its corresponding new `draft_id`. The user explicitly authorized both fresh drafts and their conversion. No external upscaler was used for this version.

The provider's native 1080p tier returned 1888×1072 video at 24fps; the final film conforms those clips to 1920×1080 alongside MiniMax dialogue. The delivered film is 410 frames / 17.083 seconds and keeps the original AAC soundtrack byte-for-byte. Draft durations were 3, 5, 3 and 3 seconds; nominal rates checked on that date were $0.049/second for drafts and $0.197/second for native completion, about $3.44 combined. Recheck prices before new paid work.

The public showcase contains the hosted video, a poster and sanitized provenance; the final MP4 is a GitHub attachment kept outside Git history. Project-local raw drafts, receipts, expiring IDs and approval records remain production artifacts rather than reusable credentials or inputs.
