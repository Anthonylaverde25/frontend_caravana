import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vitest/config';

/** Unit tests of the rules and use cases: plain TypeScript, without a browser or a server. */
export default defineConfig({
	resolve: {
		alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) }
	},
	esbuild: { jsx: 'automatic' },
	test: {
		environment: 'node',
		include: ['src/**/*.test.ts']
	}
});
