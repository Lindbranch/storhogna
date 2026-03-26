import type { Config } from 'tailwindcss'

const config: Config = {
  content: [
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        'scandinavian-white': '#FAFAF8',
        'scandinavian-cream': '#F5F1ED',
        'scandinavian-sand': '#E8DED5',
        'scandinavian-green': '#8B9F8F',
        'scandinavian-dark': '#2C3E3F',
      },
      typography: {
        DEFAULT: {
          css: {
            fontFamily: 'system-ui, -apple-system, sans-serif',
            lineHeight: '1.6',
            letterSpacing: '0.3px',
          },
        },
      },
    },
  },
  plugins: [],
}
export default config
