/* npm run questions: fills the question bank now, using only the free Gemini limits. Safe to stop and run again. */
import { work } from "../lib/maker.js";
await work(m => console.log(new Date().toLocaleTimeString(), m), 3000, 3);
