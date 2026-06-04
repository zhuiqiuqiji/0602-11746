/** @type {import('tailwindcss').Config} */

export default {
  darkMode: "class",
  content: ["./index.html", "./src/**/*.{js,ts,vue}"],
  theme: {
    container: {
      center: true,
    },
    extend: {
      colors: {
        bg: '#1A1A2E',
        'bg-light': '#252547',
        'bg-card': '#2D2D5E',
        accent: '#FF6B35',
        'accent-hover': '#FF8555',
        success: '#00D9A6',
        'success-light': '#33E3BF',
        surface: '#FAFAFA',
        'surface-dim': '#E8E8E8',
        'grid-line': '#D0D0D0',
        'grid-border': '#A0A0A0',
        filled: '#1A1A2E',
        marked: '#9E9E9E',
      },
      fontFamily: {
        display: ['ZCOOL KuaiLe', 'cursive'],
        body: ['Noto Sans SC', 'sans-serif'],
      },
    },
  },
  plugins: [],
};
