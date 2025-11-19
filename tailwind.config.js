/** @type {import('tailwindcss').Config} */
module.exports = {
  // ESTA LÍNEA ES LA IMPORTANTE: Le dice que busque en la carpeta public
  content: ["./public/**/*.{html,js}"], 
  theme: {
    extend: {
      colors: {
        nexus: {
          dark: '#0f172a',
          card: '#1e293b',
          accent: '#3b82f6',
          green: '#10b981'
        }
      },
      fontFamily: {
        sans: ['ui-sans-serif', 'system-ui', 'sans-serif'],
      }
    },
  },
  plugins: [],
}