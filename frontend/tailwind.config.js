/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        cream: '#FAF6EF',
        surface: '#FFFFFF',
        beige: {
          DEFAULT: '#F1E8DA',
          light: '#F8F3EA',
          dark: '#E7DCB9',
        },
        sand: {
          DEFAULT: '#E6DBC8',
          border: '#E6DBC8',
          light: '#F4ECE1',
          dark: '#D5C7B0',
        },
        'warm-brown': {
          DEFAULT: '#8B6B4A',
          hover: '#74573B',
          light: '#F5ECE3',
          dark: '#5D462F',
        },
        'deep-brown': {
          DEFAULT: '#2F2519',
          light: '#483A28',
        },
        'muted-brown': {
          DEFAULT: '#7A6A58',
          light: '#9B8B7A',
        },
        sage: {
          DEFAULT: '#5E8C6A',
          light: '#EAF3ED',
          dark: '#476D52',
        },
        'amber-status': {
          DEFAULT: '#C9892B',
          light: '#FDF4E7',
          dark: '#A56E1F',
        },
        terracotta: {
          DEFAULT: '#B5523B',
          light: '#FCEFEB',
          dark: '#933E2B',
        },
      },
      fontFamily: {
        serif: ['Fraunces', 'Playfair Display', 'Georgia', 'serif'],
        sans: ['Inter', 'system-ui', '-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'Roboto', 'sans-serif'],
      },
      boxShadow: {
        'warm-sm': '0 1px 3px rgba(47, 37, 25, 0.05), 0 1px 2px rgba(47, 37, 25, 0.03)',
        'warm': '0 4px 14px rgba(47, 37, 25, 0.06), 0 1px 3px rgba(47, 37, 25, 0.04)',
        'warm-md': '0 8px 24px rgba(47, 37, 25, 0.08), 0 2px 6px rgba(47, 37, 25, 0.04)',
        'warm-lg': '0 16px 36px rgba(47, 37, 25, 0.1), 0 4px 12px rgba(47, 37, 25, 0.05)',
      },
      borderRadius: {
        '2xl': '1rem',
        '3xl': '1.5rem',
      },
    },
  },
  plugins: [],
}
