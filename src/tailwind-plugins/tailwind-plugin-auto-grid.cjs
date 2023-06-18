const plugin = require('tailwindcss/plugin')
const createPxComment = require('./utils/createPxComments.cjs')
const defaultTheme = require('tailwindcss/defaultTheme')

module.exports = plugin(
  function ({ matchUtilities, theme }) {
    matchUtilities(
      {
        'grid-auto-fit': (value) => ({
          gridTemplateColumns:
            `repeat(auto-fit, minmax(min(${value}, 100%), 1fr))` +
            createPxComment(value),
        }),
      },
      { values: theme('gridAutoFit') },
    )
    matchUtilities(
      {
        'grid-auto-fill': (value) => ({
          gridTemplateColumns:
            `repeat(auto-fill, minmax(min(${value}, 100%), 1fr))` +
            createPxComment(value),
        }),
      },
      { values: theme('gridAutoFill') },
    )
  },
  {
    theme: {
      gridAutoFit: {
        DEFAULT: '16rem',
        ...defaultTheme.spacing,
      },
    },
  },
)
