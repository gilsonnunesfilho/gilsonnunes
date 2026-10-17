export const rememberScrollPosition = (): void => {
  const { scrollX, scrollY } = window
  sessionStorage.setItem('scrollPosition', JSON.stringify({ scrollX, scrollY }))
}

export const restoreScrollPosition = (): void => {
  const scrollPosition = sessionStorage.getItem('scrollPosition')
  if (scrollPosition) {
    const { scrollX, scrollY } = JSON.parse(scrollPosition)
    window.scrollTo(scrollX, scrollY)
  }
}

export const getScrollPosition = (): void => {
  const scrollPosition = sessionStorage.getItem('scrollPosition')
  if (scrollPosition) {
    return JSON.parse(scrollPosition)
  }
}

export const clearScrollPosition = (): void => {
  sessionStorage.removeItem('scrollPosition')
}

export const hasSameScrollPosition = (): boolean => {
  const scrollPosition = sessionStorage.getItem('scrollPosition')
  if (!scrollPosition) return false

  const { scrollX, scrollY } = window
  const { scrollX: sX, scrollY: sY } = JSON.parse(scrollPosition)

  if (scrollX === sX && scrollY === sY) {
    return true
  } else {
    return false
  }
}
