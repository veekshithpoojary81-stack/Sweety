import react from '@vitejs/plugin-react';
import { defineConfig } from 'vitest/config';

export default defineConfig({
    plugins: [react()],

    test: {
        environment: 'jsdom',
        setupFiles: './src/tests/setup.js',
        globals: false,
        include: ['src/**/*.test.{js,jsx}'],
        clearMocks: true
    }
});