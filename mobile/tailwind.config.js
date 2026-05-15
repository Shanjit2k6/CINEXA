/** @type {import('tailwindcss').Config} */
module.exports = {
  // NOTE: Update this to include the paths to all of your component files.
  content: ["./app/**/*.{js,jsx,ts,tsx}", "./components/**/*.{js,jsx,ts,tsx}"],
  presets: [require("nativewind/preset")],
  theme: {
    extend: {
      colors: {
        bgPrimary: '#0B0B0B',
        bgSecondary: '#121212',
        card: 'rgba(255, 255, 255, 0.05)',
        gold: '#D4AF37',
        goldSoft: '#F5D76E',
        whiteText: '#F5F5F5',
        mutedText: '#B8B8B8',
        border: 'rgba(255, 255, 255, 0.08)',
      },
      fontFamily: {
        heading: ['Outfit'],
        body: ['Inter'],
      },
    },
  },
  plugins: [],
}
