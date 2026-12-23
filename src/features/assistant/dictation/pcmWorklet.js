/**
 * Runs in the audio thread: averages the microphone down to the target rate and posts 16-bit chunks
 * of about 100 ms. A "flush" message posts what is left and then null.
 */
class PcmWorklet extends AudioWorkletProcessor {
	constructor(options) {
		super();
		const { targetRate } = options.processorOptions;
		this.step = sampleRate / targetRate;
		this.chunk = new Int16Array(Math.round(targetRate / 10));
		this.length = 0;
		this.phase = 0;
		this.sum = 0;
		this.count = 0;
		this.last = 0;
		this.port.onmessage = () => {
			this.post();
			this.port.postMessage(null);
		};
	}

	post() {
		if (this.length === 0) return;

		const samples = this.chunk.slice(0, this.length);
		this.port.postMessage(samples, [samples.buffer]);
		this.length = 0;
	}

	write(sample) {
		const clipped = Math.max(-1, Math.min(1, sample));
		this.chunk[this.length] = clipped * 32767;
		this.length += 1;

		if (this.length === this.chunk.length) this.post();
	}

	process(inputs) {
		const channel = inputs[0][0];

		if (!channel) return true;

		for (let i = 0; i < channel.length; i += 1) {
			this.sum += channel[i];
			this.count += 1;
			this.phase += 1;

			while (this.phase >= this.step) {
				if (this.count > 0) this.last = this.sum / this.count;

				this.write(this.last);
				this.phase -= this.step;
				this.sum = 0;
				this.count = 0;
			}
		}

		return true;
	}
}

registerProcessor('pcm-worklet', PcmWorklet);
