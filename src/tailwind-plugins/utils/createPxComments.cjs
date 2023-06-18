function checkIfRem(str) {
  return str.includes('rem')
}

function convertRemToPx(str) {
  const remValue = parseFloat(str.replace('rem', ''))
  const pxValue = remValue * 16
  return pxValue.toString() + 'px'
}

module.exports = function createPxComment(str) {
  if (checkIfRem(str)) return `/* ${convertRemToPx(str)} */`
  return ''
}
