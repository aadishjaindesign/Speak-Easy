/* Turns speech into text on this computer: Silero finds the human voice, Parakeet writes the words. Both are free and open source.
   Started by lib/helper.js, never by hand. */
import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
import { listener, to16k } from "../lib/sound.js";
const so = createRequire(import.meta.url)("sherpa-onnx-node"), dir = path.join(process.cwd(), ".voice-model", "parakeet"), at = f => path.join(dir, f);
const HF = "https://huggingface.co/csukuangfj/sherpa-onnx-nemo-parakeet-tdt-0.6b-v2-int8/resolve/main/", FILES = { "encoder.int8.onnx": HF, "decoder.int8.onnx": HF, "joiner.int8.onnx": HF, "tokens.txt": HF, "silero_vad.onnx": "https://github.com/k2-fsa/sherpa-onnx/releases/download/asr-models/" };
async function files() {
  fs.mkdirSync(dir, { recursive: true });
  for (const [f, from] of Object.entries(FILES)) if (!fs.existsSync(at(f))) { console.log("[speech] downloading", f); const r = await fetch(from + f); if (!r.ok) throw new Error(f + " " + r.status); await fs.promises.writeFile(at(f + ".part"), r.body); fs.renameSync(at(f + ".part"), at(f)); }
}
let ready = null; const open = new Map();
const load = () => ready ||= files().then(() => {
  const r = new so.OfflineRecognizer({ featConfig: { sampleRate: 16000, featureDim: 80 }, modelConfig: { transducer: { encoder: at("encoder.int8.onnx"), decoder: at("decoder.int8.onnx"), joiner: at("joiner.int8.onnx") }, tokens: at("tokens.txt"), numThreads: 4, provider: "cpu", modelType: "nemo_transducer" } });
  return samples => { const s = r.createStream(); s.acceptWaveform({ sampleRate: 16000, samples }); r.decode(s); return r.getResult(s).text; };
}).catch(e => { ready = null; throw e; });
function begin(rate, write) {
  const vad = new so.Vad({ sileroVad: { model: at("silero_vad.onnx"), threshold: .5, minSpeechDuration: .1, minSilenceDuration: .25, maxSpeechDuration: 60, windowSize: 512 }, sampleRate: 16000, numThreads: 1, provider: "cpu", debug: false }, 70);
  return { conv: to16k(rate), ear: listener(f => { vad.acceptWaveform(f); while (!vad.isEmpty()) vad.pop(); return vad.isDetected(); }, write) };
}
async function hear(job) {
  const write = await load(); if (!job) return {};
  for (const [k, s] of open) if (Date.now() - s.time > 60000) open.delete(k);
  let s = open.get(job.id); if (!s) open.set(job.id, s = begin(job.rate, write)); s.time = Date.now();
  const b = Buffer.from(job.sound, "base64"), a = new Float32Array(b.length >> 1); for (let i = 0; i < a.length; i++) a[i] = b.readInt16LE(i * 2) / 32768;
  if (job.end) open.delete(job.id); return s.ear.add(s.conv(a), job.end);
}
let line = Promise.resolve();
process.on("message", ({ id, job }) => { line = line.then(() => hear(job)).then(out => process.send({ id, out }), e => process.send({ id, error: e.message })); });
process.on("disconnect", () => process.exit());
