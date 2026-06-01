import type { Config } from 'tailwindcss';

const config: Config = {
  content: ['./src/**/*.{ts,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        brand: {
          50: '#eefbf1',
          100: '#d5f5dc',
          500: '#2f8f4e',
          700: '#1f6d39'
        },
        accent: '#f5c10a'
      },
      backgroundImage: {
        hero: 'radial-gradient(circle at top right, rgba(47,143,78,0.18), transparent 50%), linear-gradient(135deg, #ffffff, #f6fff8)'
      }
    }
  },
  plugins: []
};

export default config;
