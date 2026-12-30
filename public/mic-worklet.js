/* Sends microphone sound to the page in blocks of 2048 samples. */
registerProcessor("mic", class extends AudioWorkletProcessor {
  constructor() { super(); this.b = new Float32Array(2048); this.i = 0; }
  process([input]) { const c = input[0]; if (c) for (const v of c) { this.b[this.i++] = v; if (this.i === 2048) { this.port.postMessage(this.b); this.b = new Float32Array(2048); this.i = 0; } } return true; }
});
