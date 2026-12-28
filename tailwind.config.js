/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
        mono: ['JetBrains Mono', 'ui-monospace', 'SFMono-Regular', 'monospace'],
      },
      colors: {
        app: '#F8FAFC',
        sidebar: '#171D2B',
        ink: '#1E293B',
        muted: '#64748B',
        brand: '#2563EB',
        success: '#16A36A',
        warning: '#D97706',
        danger: '#DC2626',
        borderline: '#E2E8F0',
      },
    },
  },
  plugins: [],
};
