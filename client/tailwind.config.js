/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx,ts,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
        display: ['"Plus Jakarta Sans"', 'Inter', 'system-ui', 'sans-serif']
      },
      colors: {
        linkedin: {
          blue: '#0A66C2',
          blueDark: '#004182',
          blueSoft: '#EEF3F8',
          canvas: '#F4F2EE',
          ink: '#0F172A'
        }
      },
      boxShadow: {
        card: '0 1px 2px rgba(15, 23, 42, 0.05), 0 0 0 1px rgba(15, 23, 42, 0.06)',
        elevated: '0 10px 30px -10px rgba(15, 23, 42, 0.14), 0 0 0 1px rgba(15, 23, 42, 0.05)'
      }
    }
  },
  plugins: []
};
