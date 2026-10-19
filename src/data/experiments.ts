/** iOS system accents from globals.css (`--color-<name>`) */
export type ExperimentColor =
  | 'red'
  | 'orange'
  | 'yellow'
  | 'green'
  | 'mint'
  | 'teal'
  | 'cyan'
  | 'blue'
  | 'indigo'
  | 'purple'
  | 'pink'
  | 'brown'
  | 'gray'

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
  /** Cover gradient; the open panel is a darker shade of it */
  color: ExperimentColor
  summary: string
  body: string[]
}

/** Newest first. Placeholders stay `in-progress` until their demo ships */
export const experiments: Experiment[] = [
  {
    slug: 'momentum-panel',
    title: 'Momentum Panel',
    kind: 'Interaction · Physics',
    status: 'live',
    date: '2026-10',
    tags: ['Springs', 'Momentum', 'Drag', 'Rubber-banding'],
    color: 'mint',
    summary:
      'A floating panel over a building scan that you throw into a corner. It keeps your speed and never ends up covering the model.',
    body: [
      'Panels that float over a 3D or point-cloud viewer usually stop dead wherever you let go, often right on top of the part you wanted to see. This one behaves like picture-in-picture on a phone. Throw it and it carries your speed, then settles into the nearest corner. Drag it past an edge and it resists instead of hitting a wall; pull it down far enough and it tucks away into a small pill you tap to bring back. With the header focused, the arrow keys move it one corner over.',
      'When you let go, it works out where the throw would coast to with the same slowdown iOS uses for scrolling, and picks the corner nearest that point, so even a short flick reaches the corner it points at. A spring takes over at the speed your finger left it, and grabbing the panel mid-flight catches it where it is. Only the panel moves: its position lives outside React and changes by transform alone, and the list inside never animates. The scan underneath is drawn in the discipline colors a BIM viewer uses, and every landing gives a haptic tick on phones.',
    ],
  },
  {
    slug: 'area-dial',
    title: 'Area Dial',
    kind: 'Interaction · Physics',
    status: 'live',
    date: '2026-10',
    tags: ['Logarithmic', 'Detents', 'Momentum', 'Haptics'],
    color: 'brown',
    summary:
      'A sideways picker for floor area, on a log scale from 100 to 10 million sq ft, with detents where the size bands meet.',
    body: [
      'Choosing the size of a building means covering five orders of magnitude, from a 100 sq ft room to a 10 million sq ft campus. Here the slider becomes a ruler you drag like an iOS picker turned on its side. Every power of ten gets the same width, so 6,000 sq ft is as easy to land on as 600,000. Flick it and it coasts, then comes to rest on a round number for that size: tens under 1,000, hundreds under 10,000, and so on. Where Small meets Medium, and Medium meets Large, it sticks for a moment and ticks under your thumb.',
      'Pick BIMIT100 or BIMIT200 and a wall appears at 100,000 sq ft. The dial stretches against it and springs back, and the bands past it dim and shake off a tap. The measured chip jumps the dial to the area read from the point cloud. The ruler is one SVG moved by a motion value, so dragging, momentum and the bounce never wait on React, while the figure and the band switch instantly. It is a real slider for keyboards and screen readers: the arrow keys step one round unit, and Page Up and Page Down jump a band.',
    ],
  },
  {
    slug: 'tour-spotlight',
    title: 'Tour Spotlight',
    kind: 'Component · Motion',
    status: 'live',
    date: '2026-10',
    tags: ['Spotlight', 'Springs', 'Masks', 'Onboarding'],
    color: 'blue',
    summary:
      'A guided tour where one spotlight travels from step to step, so your eye goes with it instead of finding it again.',
    body: [
      'A small Members app with a tour over it. Press Start tour and the dim closes in around the first row, then moves to a role chip, into a member drawer that slides open on the way, and up to the Invite button. The hole changes position, size and corner roundness as it goes, and the step card follows a beat behind, landing on whichever side has room. Hammer Next and it bends toward the new target instead of starting over.',
      'The cutout is a rect in an SVG mask, driven by springs that keep their speed when you retarget them. Each target is measured live, relative to the app, and again whenever something resizes or scrolls. The radius comes from the target’s own corners plus the padding, so a pill stays a pill. The arrow keys, Enter and Escape act straight away, focus moves to the step card, and screen readers hear “Step 2 of 4”. With reduced motion on, the hole crossfades between steps instead of sliding.',
    ],
  },
  {
    slug: 'scan-to-plan',
    title: 'Scan to Plan',
    kind: 'Motion · Data',
    status: 'live',
    date: '2026-10',
    tags: ['Canvas', 'Point cloud', 'SVG', 'Scrubbing'],
    color: 'yellow',
    summary:
      'A noisy building scan settling into a clean floor plan, one pipeline stage at a time.',
    body: [
      'While a floor plan is being drawn you usually wait behind a loader and a percentage. This shows the part worth watching instead. A few thousand scan points start as one noisy cloud, split into two levels, settle onto the walls, ducts and pipes, and take their model colors before the plan draws in over them. Press Run to watch it through, or drag the scrubber, hover the stages, or slide a finger across them to stop at any moment.',
      'The stages follow a real delivery timeline, from Scan checked to Floor plan drawn, and only the stage that is working shows a braille loader. The points are drawn on a canvas. Each one has its start, its level and its spot on a wall worked out ahead from a seeded random sequence, so every visit scatters the same scan, and each waits a moment before it moves, so the walls fill in rather than land all at once. The plan lines are SVG on top. Labels and figures change instantly; only the scan moves, and with reduced motion it crossfades between stages instead.',
    ],
  },
  {
    slug: 'braille-meter',
    title: 'Braille Meter',
    kind: 'Component · Type',
    status: 'live',
    date: '2026-10',
    tags: ['Unicode', 'Braille', 'Progress', 'Accessibility'],
    color: 'green',
    summary:
      'Progress drawn in braille cells. Eight dots a cell, so ten cells give 80 steps, and it copies into a terminal as plain text.',
    body: [
      'A braille spinner is good for “working on it”, but it can’t say how far along you are. This meter can. An upload spins while it checks the file size, and the moment the size is known the spinner becomes a row of cells filling dot by dot: “1.2 GB of 2.8 GB · 42% complete”. The same cells sit in a table of locations: a plain share of area stays in the primary color, while a verification rate turns amber under 75% and red under 50%. Drag the slider to step through all 80 dots, or copy the meter and paste it anywhere.',
      'Each cell is a single Unicode character. Its dots fill down the left column, then the right, so a value is just a string, crisp at any size. The dots step on the same frame the value changes, with no tween. Only the spinner moves, and it stays on its first frame if you prefer reduced motion. Screen readers get a real progress bar or meter with its value in words, and the glyphs themselves are hidden from them.',
    ],
  },
  {
    slug: 'level-stack',
    title: 'Level Stack',
    kind: 'Component · 3D',
    status: 'live',
    date: '2026-10',
    tags: ['CSS 3D', 'Motion', 'Springs', 'Radio group'],
    color: 'teal',
    summary:
      'A building taken apart floor by floor. Pick a level and the ones above lift off to show its plan.',
    body: [
      'Floor plans usually sit behind a row of tabs, so you lose track of where a level is in the building. Here the levels stay stacked in an isometric view. Hover the stack and it spreads apart; point at a floor, or pick one from the list, and every floor above it rises and turns to glass so you can read the plan underneath. On a touchscreen, press and slide across the floors or the list to scrub through them like a hover; let go to pick one.',
      'The focused floor draws its walls in full and lights up its ducts and pipes, the way a BIM viewer colors building systems. Only the building moves: the list and the figures switch instantly, because you flick through them too often to wait on a transition. It is all CSS 3D transforms with springs on depth only. The list is a native radio group, so the arrow keys move between floors and screen readers announce each one.',
    ],
  },
  {
    slug: 'auto-fix',
    title: 'Auto Fix',
    kind: 'Interaction · Motion',
    status: 'live',
    date: '2026-10',
    tags: ['Motion', 'Drag', 'Springs', 'Sequencing'],
    color: 'blue',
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
    color: 'orange',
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
    color: 'purple',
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
    color: 'red',
    summary:
      'A headless "tap to expand into a pager" primitive inspired by the Apple Books store sheet.',
    body: [
      'You are looking at it. Every card on this page is a trigger: the cover flies to its twin, the card grows out of it, the content fades in late and the chrome arrives last. Closing plays it back, chrome leaving first.',
      'Once open it behaves like a pager. Swipe or use the side arrows to move between items, drag up to grow the card to full screen on phones, or pull down to dismiss it.',
      'All behavior lives in a pure reducer you can unit test without a DOM. The components only translate DOM events into machine events and machine states into the DOM, through WAAPI, clip-path and refs, outside React’s render cycle.',
    ],
  },
  {
    slug: 'quick-access',
    title: 'Quick Access',
    kind: 'Navigation · Motion',
    status: 'live',
    date: '2026-10',
    tags: ['Radix', 'Motion', 'Keyboard shortcuts'],
    color: 'gray',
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
    color: 'indigo',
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
    color: 'cyan',
    summary:
      'The Dock’s magnification, rebuilt for the web with springs and pointer tracking.',
    body: [
      'A study of the macOS Dock: icons swell under the pointer along a smooth falloff, neighbors get nudged aside, and the shelf stretches to make room, all driven by springs.',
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
    color: 'pink',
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
    color: 'green',
    summary:
      'Stack, Cluster, Grid and friends: the layout primitives a design system is built on.',
    body: [
      'A small set of layout primitives — Stack, Cluster, Sidebar, Grid, Cover — that hold up when content is long, translated or resized, built on CSS Grid and container queries.',
      'This one is still on the workbench. Check back soon.',
    ],
  },
]

/** What visitors see: in-progress entries stay hidden until their demo ships */
export const liveExperiments = experiments.filter((e) => e.status === 'live')

/** The open panel's background: the accent pulled toward black */
export function experimentPanelColor(color: ExperimentColor) {
  return `color-mix(in srgb, var(--color-${color}), black 65%)`
}

export function formatExperimentDate(date: string) {
  const [year, month] = date.split('-').map(Number)
  return new Date(Date.UTC(year, month - 1)).toLocaleDateString('en-US', {
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  })
}
