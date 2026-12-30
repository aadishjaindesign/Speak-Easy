/* Kokoro: a free, open source neural voice (Apache 2.0). It runs on this computer and needs no key. */
import path from "node:path";
import { KokoroTTS } from "kokoro-js";
import { AutoTokenizer, StyleTextToSpeech2Model, env } from "@huggingface/transformers";
import { VOICE, norm, speedOf } from "./clip.js";

const dir = path.join(process.cwd(), ".voice-model"), ID = "onnx-community/Kokoro-82M-v1.0-ONNX";
env.localModelPath = dir; env.cacheDir = dir; env.allowLocalModels = true;
let model = null;
/* 4 threads was the fastest setting when measured; more threads only fight each other. */
const load = () => model ||= Promise.all([
  StyleTextToSpeech2Model.from_pretrained(ID, { dtype: process.env.VOICE_DTYPE || "fp32", device: "cpu", session_options: { intraOpNumThreads: 4, interOpNumThreads: 1 } }),
  AutoTokenizer.from_pretrained(ID)
]).then(([m, t]) => new KokoroTTS(m, t)).catch(e => { model = null; throw e; });
let line = Promise.resolve();
/* One line at a time, so the computer never gets overloaded. */
export function speech(text) {
  const run = line.then(async () => {
    const t = norm(text), tts = await load();
    return tts.generate(/[.?!]$/.test(t) ? t : t + ".", { voice: VOICE, speed: speedOf(t) });
  });
  line = run.catch(() => {});
  return run;
}
