/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './src/**/*.{js,jsx}',
  ],
  theme: {
    extend: {
      colors: {
        // Dark slate backgrounds
        'ui-bg-deep':    '#0f172a', // slate-900
        'ui-bg-surface': '#1e293b', // slate-800

        // Neon accent colors for a security tool
        'ui-danger':  '#ef4444', // red-500
        'ui-warning': '#fb923c', // orange-400
        'ui-caution': '#facc15', // yellow-400
        'ui-info':    '#3b82f6', // blue-500
      },
    },
  },
  plugins: [],
};
