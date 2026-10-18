import { cn } from '@/utils/cn'
import { ComponentProps } from 'react'

/** Backgrounds that scroll behind the glass to show how it bends color */
const BACKDROPS = [
  {
    label: 'Sunset',
    background: 'linear-gradient(90deg, #ff5f6d, #ffc371)',
  },
  {
    label: 'Aurora',
    background:
      'radial-gradient(60% 80% at 30% 30%, #00f5a0, transparent 70%), radial-gradient(60% 80% at 70% 70%, #7f00ff, transparent 70%), #0b1023',
  },
  {
    label: 'Spectrum',
    background:
      'conic-gradient(from 90deg at 50% 50%, #ff0080, #ff8c00, #ffe600, #00e676, #00b0ff, #7c4dff, #ff0080)',
  },
  {
    label: 'Stripes',
    background:
      'repeating-linear-gradient(45deg, #111 0 1.5rem, #f5f5f5 1.5rem 3rem)',
  },
  {
    label: 'Dots',
    background:
      'radial-gradient(circle, #ffd60a 0 0.75rem, transparent 0.8rem) 0 0 / 3rem 3rem, #1d3557',
  },
  {
    label: 'Ocean',
    background: 'linear-gradient(180deg, #00d2ff, #3a7bd5 50%, #0b132b)',
  },
  {
    label: 'Blobs',
    background:
      'radial-gradient(circle at 20% 70%, #ff4d6d 0 18%, transparent 19%), radial-gradient(circle at 60% 30%, #4cc9f0 0 22%, transparent 23%), radial-gradient(circle at 85% 80%, #f9c74f 0 14%, transparent 15%), #f1faee',
  },
]

/**
 * Fluted (reeded) glass: a blurred, saturated backdrop crossed by
 * repeating vertical highlights, with a soft fade on one side
 */
export function FlutedGlass({
  className,
  children,
  ...props
}: ComponentProps<'div'>) {
  return (
    <div
      className={cn(
        'relative overflow-hidden backdrop-blur-md backdrop-saturate-200',
        className,
      )}
      {...props}>
      <div className="absolute inset-0 bg-[repeating-linear-gradient(to_right,rgb(255_255_255/0.2)_0.125rem,transparent_1.375rem)] dark:bg-[repeating-linear-gradient(to_left,rgb(0_0_0/0.2)_0.125rem,transparent_1.375rem)]" />
      <div className="absolute inset-0 bg-linear-to-b from-white/30 dark:from-black/30" />
      <div className="absolute inset-0 shadow-[inset_0_0_0_1px_rgb(255_255_255/0.35)]" />
      {children && <div className="relative">{children}</div>}
    </div>
  )
}

/** The glass stays put while the backgrounds scroll underneath it */
export function FlutedGlassDemo() {
  return (
    <div>
      <div className="relative">
        <div className="flex snap-x snap-mandatory [scrollbar-width:none] overflow-x-auto overscroll-x-contain">
          {BACKDROPS.map((backdrop) => (
            <div
              key={backdrop.label}
              className="relative h-80 w-[70%] shrink-0 snap-center first:ml-[15%] last:mr-[15%] md:h-96"
              style={{ background: backdrop.background }}>
              <span className="text-caption-1 squircle-full absolute bottom-3 left-3 bg-black/50 px-2.5 py-1 font-medium text-white">
                {backdrop.label}
              </span>
            </div>
          ))}
        </div>
        <FlutedGlass className="squircle-2xl pointer-events-none absolute inset-y-10 left-1/2 w-[min(60%,22rem)] -translate-x-1/2 md:inset-y-14" />
      </div>
      <p className="text-caption-1 text-label-secondary mt-4 text-center font-medium">
        Scroll sideways to slide backgrounds behind the glass.
      </p>
    </div>
  )
}
