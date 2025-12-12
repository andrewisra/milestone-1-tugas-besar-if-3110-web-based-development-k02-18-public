/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}", // PENTING: Agar file di src discan
  ],
  theme: {
    extend: {
      colors: {
        'primary': '#3b82f6',
        'primary-strong': '#2563eb',
        'soft': '#f3f4f6',
        'text': '#1f2937',
        'muted': '#6b7280',
        'border': '#e5e7eb',
      }
    },
  },
  plugins: [],
}