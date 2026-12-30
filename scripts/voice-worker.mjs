/* Makes voice clips. Started by lib/helper.js, never by hand. */
import os from "node:os";
import { speech } from "../lib/kokoro.js";
try { os.setPriority(5); } catch {}
process.on("message", async ({ id, job }) => {
  try { process.send({ id, out: Buffer.from((await speech(job || "Hello.")).toWav()).toString("base64") }); }
  catch (e) { process.send({ id, error: e.message }); }
});
process.on("disconnect", () => process.exit());
