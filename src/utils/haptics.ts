/**
 * Haptics the way IPX does them: the Vibration API on Android, and the
 * "iOS checkbox trick" on iOS Safari, where toggling a hidden
 * `<input type="checkbox" switch>` fires the system haptic.
 */

let toggle: HTMLLabelElement | null = null

function iosTick() {
  if (!toggle) {
    toggle = document.createElement('label')
    toggle.ariaHidden = 'true'
    toggle.style.display = 'none'
    const input = document.createElement('input')
    input.type = 'checkbox'
    input.setAttribute('switch', '')
    toggle.append(input)
    document.body.append(toggle)
  }
  toggle.click()
}

/** One tick: a corner landing, a detent, a step. Defaults to a 50 ms pulse */
export function haptic(ms = 50) {
  if (typeof window === 'undefined') return
  if (!matchMedia('(pointer: coarse)').matches) return
  if (navigator.vibrate?.(ms)) return
  iosTick()
}

/** Two quick ticks, for a disabled control that was tapped anyway */
export function hapticBuzz() {
  if (typeof window === 'undefined') return
  if (!matchMedia('(pointer: coarse)').matches) return
  if (navigator.vibrate?.([30, 40, 30])) return
  iosTick()
  setTimeout(iosTick, 70)
}
