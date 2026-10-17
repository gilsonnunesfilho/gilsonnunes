// Set while the open project dialog swaps to a neighbor after its carousel
// slide. The whole tree remounts on route change (see DialogWrapper), so the
// remounted grid and dialog read this to skip their shared layout morph.
let isSwapping = false

export function startCardSwap() {
  isSwapping = true
}

export function endCardSwap() {
  isSwapping = false
}

export function isCardSwapping() {
  return isSwapping
}
