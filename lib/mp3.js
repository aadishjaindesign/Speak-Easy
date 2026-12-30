/* Turns the voice into a small, clean mp3 file. Needs ffmpeg. */
import { spawn } from "node:child_process";
import fs from "node:fs";
export const CLEAN = "silenceremove=start_periods=1:start_threshold=-50dB:start_silence=0.08,loudnorm=I=-16:TP=-1.5";
export function toMp3(from, filter, file, input) {
  return new Promise((ok, no) => {
    const part = file + ".part", p = spawn("ffmpeg", ["-y", "-loglevel", "error", "-i", from, "-af", filter, "-ar", "24000", "-ac", "1", "-b:a", "64k", "-f", "mp3", part]); let err = "";
    p.stderr.on("data", d => err += d); p.on("error", no); p.stdin.on("error", () => {});
    p.on("close", c => { if (c) return no(new Error(err)); fs.renameSync(part, file); ok(file); }); p.stdin.end(input);
  });
}
