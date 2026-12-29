import { defineConfig } from 'vitest/config';

// relative base: the build works under any repository name, or from a plain folder
export default defineConfig({ base: './', test: { environment: 'node' } });
