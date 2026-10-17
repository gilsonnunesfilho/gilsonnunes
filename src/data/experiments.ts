export type ExperimentStatus = 'live' | 'in-progress'

export type Experiment = {
  slug: string
  title: string
  /** One-line category shown under the title */
  kind: string
  status: ExperimentStatus
  /** `YYYY-MM` */
  date: string
  tags: string[]
  /** Cover gradient and the open panel's background */
  colors: { from: string; to: string; panel: string }
  summary: string
  body: string[]
}

/** Newest first. Placeholders stay `in-progress` until their demo ships */
export const experiments: Experiment[] = [
  {
    slug: 'auto-fix',
    title: 'Auto Fix',
    kind: 'Interaction · Motion',
    status: 'live',
    date: '2026-10',
    tags: ['Motion', 'Drag', 'Springs', 'Sequencing'],
    colors: { from: '#00c6ff', to: '#0072ff', panel: '#0b2a4a' },
    summary:
      'Drag the heading anywhere. A designer’s cursor flies in, grabs it and puts it right back.',
    body: [
      'Originally the hero of fluido.design. The heading sits in a Figma-style selection with corner handles, a size label and a dashed outline where it belongs. Move it out of place, and after a moment a cursor labelled Designer comes in to fix it.',
      'The designer checks what is actually wrong. If the heading is tilted, it grabs the corner handle and turns it straight, staying on the corner as it rotates. If it has moved, it grabs the middle and springs it home. Grab the heading while it is being fixed and the designer backs off until you let go.',
    ],
  },
  {
    slug: 'elastic-slider',
    title: 'Elastic Slider',
    kind: 'Interaction · Physics',
    status: 'live',
    date: '2026-10',
    tags: ['Radix', 'Motion', 'Springs', 'Rubber-banding'],
    colors: { from: '#f7971e', to: '#ffd200', panel: '#5a3a10' },
    summary:
      'A volume slider that stretches like rubber when you drag past its ends, then springs back.',
    body: [
      'Hover and the slider grows to invite a grab. Drag past either end and the track stretches toward your pointer, thinning as it goes, while the speaker icon on that side is pushed along and gives a little pop.',
      'The stretch follows a sigmoid falloff, so it resists more the further you pull, and a bouncy spring snaps it back on release. Radix Slider handles the keyboard and screen-reader side.',
    ],
  },
  {
    slug: 'fluted-glass',
    title: 'Fluted Glass',
    kind: 'Material · CSS',
    status: 'live',
    date: '2026-10',
    tags: ['backdrop-filter', 'Gradients', 'CSS'],
    colors: { from: '#7f00ff', to: '#00f5a0', panel: '#2a1450' },
    summary:
      'Reeded glass in pure CSS: blur, saturation and repeating highlights that bend whatever sits behind them.',
    body: [
      'A pane of fluted glass held still while different backgrounds slide behind it: soft gradients, hard stripes, dots and blobs. Each one shows a different side of how the glass picks up and spreads color.',
      'It is only a few layers: a backdrop blur with boosted saturation, a repeating linear gradient for the reeds, and a light wash on top. No images, no canvas.',
    ],
  },
  {
    slug: 'expandable-list',
    title: 'Expandable List',
    kind: 'Component · Motion',
    status: 'live',
    date: '2026-10',
    tags: ['React', 'WAAPI', 'Gestures', 'State machine'],
    colors: { from: '#ff5f6d', to: '#ffc371', panel: '#6b1d1b' },
    summary:
      'A headless "tap to expand into a pager" primitive inspired by the Apple Books store sheet.',
    body: [
      'You are looking at it. Every card on this page is a trigger: the cover flies to its twin, the card grows out of it, the content fades in late and the chrome arrives last. Closing plays it back, chrome leaving first.',
      'Once open it behaves like a pager. Swipe or use the side arrows to move between items, drag up to grow the card to full screen on phones, or pull down to dismiss it.',
      'All behaviour lives in a pure reducer you can unit test without a DOM. The components only translate DOM events into machine events and machine states into the DOM, through WAAPI, clip-path and refs, outside React’s render cycle.',
    ],
  },
  {
    slug: 'quick-access',
    title: 'Quick Access',
    kind: 'Navigation · Motion',
    status: 'live',
    date: '2026-10',
    tags: ['Radix', 'Motion', 'Keyboard shortcuts'],
    colors: { from: '#232526', to: '#414345', panel: '#1c1c1e' },
    summary:
      'A pill that unfolds into the site’s navigation, with staggered links and keyboard shortcuts.',
    body: [
      'The navigation of this site lives in a single pill. Open it and the panel grows to fit its content while the links pop in one after another.',
      'Built on Radix Navigation Menu for keyboard and screen-reader support, with Motion handling the size and stagger. Each link underlines its shortcut letter on larger screens.',
    ],
  },
  {
    slug: 'esc-25-years',
    title: 'ESC 25 Years',
    kind: 'Motion · Identity',
    status: 'live',
    date: '2026-10',
    tags: ['SVG', 'Motion', 'Path drawing', 'Masks'],
    colors: { from: '#003d77', to: '#003d77', panel: '#003d77' },
    summary:
      'An animated reveal for ESC’s 25th anniversary mark, drawn stroke by stroke in SVG.',
    body: [
      'ESC is an engineering firm serving the Brazilian electrical sector, and this is the mark made for its 25th anniversary.',
      'The letters trace their outlines before filling in, the rays light up one after another through an SVG mask and keep breathing, and the tagline and years arrive once the name has landed. It replays whenever it scrolls back into view.',
    ],
  },
  {
    slug: 'macos-dock',
    title: 'macOS Dock',
    kind: 'Interaction · Physics',
    status: 'live',
    date: '2026-10',
    tags: ['Springs', 'Pointer', 'Magnification'],
    colors: { from: '#3a7bd5', to: '#00d2ff', panel: '#22385a' },
    summary:
      'The Dock’s magnification, rebuilt for the web with springs and pointer tracking.',
    body: [
      'A study of the macOS Dock: icons swell under the pointer along a smooth falloff, neighbours get nudged aside, and the shelf stretches to make room, all driven by springs.',
      'Click an icon to see the launch bounce. The magnification needs a mouse, so on touch screens the Dock stays still.',
    ],
  },
  {
    slug: 'ios-menu',
    title: 'iOS Menu',
    kind: 'Component · Gestures',
    status: 'in-progress',
    date: '2026-11',
    tags: ['Context menu', 'Long press', 'Blur'],
    colors: { from: '#7f00ff', to: '#e100ff', panel: '#4c1858' },
    summary:
      'The iOS context menu: long press, lift, and a menu that grows out of your finger.',
    body: [
      'Recreating the iOS context menu: the press that lifts the element, the backdrop that recedes, and a menu that scales out from its anchor and tracks your finger to choose.',
      'This one is still on the workbench. Check back soon.',
    ],
  },
  {
    slug: 'layout-components',
    title: 'Layout Components',
    kind: 'Design system · Layout',
    status: 'in-progress',
    date: '2027-01',
    tags: ['CSS Grid', 'Container queries', 'Tokens'],
    colors: { from: '#11998e', to: '#38ef7d', panel: '#1b4334' },
    summary:
      'Stack, Cluster, Grid and friends: the layout primitives a design system is built on.',
    body: [
      'A small set of layout primitives — Stack, Cluster, Sidebar, Grid, Cover — that hold up when content is long, translated or resized, built on CSS Grid and container queries.',
      'This one is still on the workbench. Check back soon.',
    ],
  },
]

export function formatExperimentDate(date: string) {
  const [year, month] = date.split('-').map(Number)
  return new Date(Date.UTC(year, month - 1)).toLocaleDateString('en-US', {
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  })
}
