const plugin = require('tailwindcss/plugin')

module.exports = plugin(function ({ addVariant }) {
  addVariant('scrollbar', '&::-webkit-scrollbar')
  addVariant('scrollbar-track', '&::-webkit-scrollbar-track')
  addVariant('scrollbar-thumb', '&::-webkit-scrollbar-thumb')
})
