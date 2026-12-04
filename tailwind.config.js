/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        navy: '#172b4d',
        brand: {
          DEFAULT: '#2457d6',
          hover: '#1948bf',
          light: '#edf3ff',
          subtle: '#f5f8ff',
          border: '#e2eaff',
        },
        ink: '#182230',
        muted: '#667085',
        line: '#e5eaf2',
        surface: '#f6f8fc',
        success: {
          DEFAULT: '#14804a',
          light: '#effaf4',
          border: '#d4efdf',
        },
        warning: {
          DEFAULT: '#b45309',
          light: '#fffbeb',
          border: '#fde68a',
        },
        danger: {
          DEFAULT: '#d93025',
          light: '#fce8e6',
          border: '#f8b4b4',
        },
      },
      fontFamily: {
        sans: ['Inter', 'ui-sans-serif', 'system-ui', '-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'sans-serif'],
      },
      borderRadius: {
        card: '18px',
        control: '11px',
      },
      boxShadow: {
        card: '0 6px 24px rgba(23, 43, 77, 0.04)',
        primary: '0 4px 10px rgba(36, 87, 214, 0.15)',
      },
    },
  },
  plugins: [],
};
