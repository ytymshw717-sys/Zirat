// Shared paths and argument parsing for the AMV tools. Run every tool from the project folder.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

export const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
// The render harness is copied into every project (render/render.mjs); nothing outside the project folder is needed.
export const RENDER = path.join(root, 'render', 'render.mjs');
if (!fs.existsSync(RENDER)) { console.error('render harness not found: ' + RENDER + ' (create the project with scripts/new_project.mjs)'); process.exit(1); }
// Video encoder: h264_nvenc (NVIDIA GPU) by default. No NVIDIA GPU? Set VIDEO_CODEC=libx264 and everything encodes on the CPU.
export const CODEC = process.env.VIDEO_CODEC ?? 'h264_nvenc';
export const arg = (name, def) => { const a = process.argv.find(x => x.startsWith(`--${name}=`)); return a ? a.slice(name.length + 3) : (process.argv.includes(`--${name}`) ? true : def); };
export const readJson = f => JSON.parse(fs.readFileSync(f, 'utf8').replace(/^\uFEFF/, ''));
