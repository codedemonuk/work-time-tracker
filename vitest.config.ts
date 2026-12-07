import { defineConfig } from 'vitest/config';
import { sveltekit } from '@sveltejs/kit/vite';

export default defineConfig({
	plugins: [sveltekit()],
	test: {
		include: ['tests/**/*.{js,ts}'],
		environment: 'jsdom',
		globals: true,
		// Some tests interpret date strings against the local timezone. Pin it
		// so results are identical on every developer machine and in CI.
		env: { TZ: 'UTC' },
		reporters: ['default', ['@d2t/vitest-ctrf-json-reporter', {}]],
		coverage: {
			provider: 'istanbul',
			reporter: ['text', 'json', 'html']
		}
	}
});
