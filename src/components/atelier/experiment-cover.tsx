import { Experiment, experimentPanelColor } from '@/data/experiments'
import { cn } from '@/utils/cn'
import { EscLogo } from './demos/esc-logo'
import { FlutedGlass } from './demos/fluted-glass'
import { ComponentProps, CSSProperties, Fragment } from 'react'

type Props = ComponentProps<'div'> & {
  experiment: Experiment
}

/** Vibrant gradient art for an experiment; scales with its box */
export function ExperimentCover({ experiment, className, ...props }: Props) {
  return (
    <div
      aria-hidden
      className={cn(
        // Pinned: the artwork is sized in `em`, so it must not follow the body's fluid size
        'gradient-(color:--cover) @container relative aspect-4/5 overflow-hidden squircle-3xl text-[1rem] select-none',
        'shadow-[0_1px_2px_rgb(0_0_0/0.18),0_12px_28px_-10px_rgb(0_0_0/0.35)]',
        className,
      )}
      style={
        {
          '--cover': `var(--color-${experiment.color})`,
          '--panel': experimentPanelColor(experiment.color),
        } as CSSProperties
      }
      {...props}>
      <div className="absolute inset-0 bg-[radial-gradient(120%_80%_at_20%_0%,rgb(255_255_255/0.35),transparent_60%)]" />
      {/* Hook for the home entrance, which settles the art a beat after the card */}
      <div data-cover-art className="absolute inset-0 grid place-items-center">
        <CoverArt slug={experiment.slug} />
      </div>
    </div>
  )
}

const glass = 'bg-white/30 shadow-[inset_0_0_0_1px_rgb(255_255_255/0.35)]'

function CoverArt({ slug }: { slug: string }) {
  switch (slug) {
    case 'expandable-list':
      return (
        <div className="relative h-[58%] w-[58%]">
          {[0, 1, 2].map((i) => (
            <div
              key={i}
              className={cn('absolute inset-0 squircle-[14%]', glass)}
              style={{
                transform: `translate(${(i - 1) * 14}%, ${(1 - i) * 10}%) rotate(${(i - 1) * 8}deg)`,
                opacity: 0.55 + i * 0.2,
              }}
            />
          ))}
        </div>
      )
    case 'macos-dock': {
      const sizes = [0.5, 0.7, 1, 0.7, 0.5]
      return (
        <div
          className={cn(
            'flex items-end gap-[3%] squircle-[18%]/[40%] p-[4%]',
            glass,
          )}
          style={{ width: '82%' }}>
          {sizes.map((s, i) => (
            <div
              key={i}
              className="squircle-[24%] flex-1 bg-white/80"
              style={{
                aspectRatio: '1',
                transform: `scale(${s})`,
                transformOrigin: 'bottom',
              }}
            />
          ))}
        </div>
      )
    }
    case 'elastic-slider':
      return (
        <div className="flex w-[72%] items-center gap-[6%]">
          <div className="squircle-full aspect-square w-[10%] bg-white/80" />
          <div
            className={cn(
              'h-[0.7em] flex-1 overflow-hidden squircle-full',
              glass,
            )}
            style={{
              transform: 'scaleX(1.12) scaleY(0.85)',
              transformOrigin: 'left',
            }}>
            <div className="squircle-full h-full w-[85%] bg-white/85" />
          </div>
          <div className="squircle-full aspect-square w-[10%] translate-x-[40%] scale-125 bg-white/80" />
        </div>
      )
    case 'ios-menu':
      return (
        <div
          className={cn(
            'flex w-[60%] flex-col gap-[6%] squircle-[12%] p-[8%]',
            glass,
          )}>
          {[1, 0.7, 0.85, 0.6].map((w, i) => (
            <div
              key={i}
              className="squircle-full h-[0.6em] bg-white/80"
              style={{ width: `${w * 100}%` } as CSSProperties}
            />
          ))}
        </div>
      )
    case 'fluted-glass':
      return (
        <div className="relative aspect-square w-[64%]">
          <div className="bg-yellow squircle-full absolute top-[8%] left-[6%] size-[46%]" />
          <div className="bg-pink squircle-full absolute right-[4%] bottom-[10%] size-[40%]" />
          <FlutedGlass className="squircle-[12%] absolute inset-[12%] [&>div:first-child]:bg-[repeating-linear-gradient(to_right,rgb(255_255_255/0.25)_0.0625rem,transparent_0.6rem)]" />
        </div>
      )
    case 'auto-fix':
      return (
        <div className="relative aspect-[3/2] w-[64%]">
          <div className="squircle-[6%] absolute inset-0 border border-dashed border-white/70" />
          <div
            className="absolute inset-0 border border-white bg-white/30"
            style={{ transform: 'translate(-8%, 22%) rotate(8deg)' }}>
            {[
              '-top-[3%] -left-[2%]',
              '-top-[3%] -right-[2%]',
              '-bottom-[3%] -right-[2%]',
              '-bottom-[3%] -left-[2%]',
            ].map((position) => (
              <div
                key={position}
                className={cn(
                  'absolute aspect-square w-[6%] bg-white',
                  position,
                )}
              />
            ))}
          </div>
          <svg
            viewBox="0 0 24 24"
            className="absolute top-[78%] left-[72%] w-[22%] drop-shadow-sm"
            aria-hidden>
            <path
              d="M2.5 2.5 19.6 9.2c.9.35.86 1.64-.06 1.93l-6.7 2.07-2.1 6.68c-.29.92-1.58.96-1.93.06Z"
              className="fill-(--panel)"
              stroke="white"
              strokeWidth={1.5}
              strokeLinejoin="round"
            />
          </svg>
        </div>
      )
    case 'level-stack':
      return (
        <div className="relative aspect-[3/2] w-[60%] translate-y-[45%]">
          {[0, 1, 2, 3].map((i) => (
            // Two floors rest low, the two above have lifted off
            <div
              key={i}
              className="absolute inset-0"
              style={{
                transform: `translateY(${-(i * 16 + (i > 1 ? 30 : 0))}%)`,
              }}>
              <div
                className={cn(
                  'size-full squircle-[4%]',
                  i === 1 ? 'bg-white/85' : glass,
                )}
                style={{ transform: 'rotateX(58deg) rotateZ(-38deg)' }}
              />
            </div>
          ))}
        </div>
      )
    case 'esc-25-years':
      return <EscLogo />
    case 'quick-access':
      return (
        <div
          className={cn(
            'flex w-[62%] items-center gap-[6%] squircle-[20%]/[50%] p-[4%]',
            glass,
          )}>
          <div className="squircle-[28%] aspect-square w-[22%] bg-white/80" />
          <div className="flex flex-1 flex-col gap-[0.35em]">
            <div className="squircle-full h-[0.55em] w-[60%] bg-white/80" />
            <div className="squircle-full h-[0.4em] w-[85%] bg-white/50" />
          </div>
          <div className="squircle-full aspect-square w-[14%] bg-white/80" />
        </div>
      )
    case 'layout-components':
      return (
        <div className="grid aspect-square w-[64%] grid-cols-3 grid-rows-3 gap-[5%]">
          <div className="squircle-[14%] col-span-2 bg-white/80" />
          <div className={cn('row-span-2 squircle-[14%]', glass)} />
          <div className={cn('squircle-[14%]', glass)} />
          <div className="squircle-[14%] bg-white/55" />
          <div className="squircle-[10%] col-span-3 bg-white/40" />
        </div>
      )
    case 'braille-meter':
      return (
        <div
          className={cn(
            'flex w-[78%] justify-between squircle-[14%]/[40%] px-[7%] py-[6%]',
            glass,
          )}>
          {[8, 8, 8, 4, 0, 0].map((dots, i) => (
            // A braille cell: two columns of four dots, filled column-wise
            <div
              key={i}
              className="grid w-[9%] grid-flow-col grid-cols-2 grid-rows-4 gap-[0.18em]">
              {Array.from({ length: 8 }, (_, d) => (
                <div
                  key={d}
                  className={cn(
                    'aspect-square squircle-full',
                    d < dots ? 'bg-white/90' : 'bg-white/30',
                  )}
                />
              ))}
            </div>
          ))}
        </div>
      )
    case 'scan-to-plan': {
      // Scan points, loose at the ends, thickening into a solid L of wall
      const trail = [
        [49, 0, 8, 0.85],
        [57, 1, 7, 0.75],
        [64, -1.5, 6, 0.68],
        [71, 2, 5, 0.6],
        [78, -2.5, 4, 0.52],
        [84, 3, 3.4, 0.45],
        [90, -3, 2.8, 0.4],
        [96, 4, 2.2, 0.34],
      ]
      const dots = [
        ...trail.map(([p, off, s, o]) => [4.5 + off, p, s, o]),
        ...trail.map(([p, off, s, o]) => [p, 4.5 + off, s, o]),
        [20, 68, 2, 0.3],
        [30, 34, 1.6, 0.26],
        [14, 88, 1.8, 0.28],
        [66, 22, 1.8, 0.28],
      ]
      return (
        <div className="relative aspect-square w-[58%]">
          <div className="squircle-[0.2em] absolute bottom-0 left-0 h-[9%] w-[46%] bg-white/85" />
          <div className="squircle-[0.2em] absolute bottom-0 left-0 h-[46%] w-[9%] bg-white/85" />
          {dots.map(([x, y, size, opacity], i) => (
            <div
              key={i}
              className="squircle-full absolute aspect-square -translate-x-1/2 translate-y-1/2 bg-white"
              style={{
                left: `${x}%`,
                bottom: `${y}%`,
                width: `${size}%`,
                opacity,
              }}
            />
          ))}
        </div>
      )
    }
    case 'tour-spotlight':
      return (
        <div
          className={cn(
            'relative aspect-[4/5] w-[60%] overflow-hidden squircle-[12%]/[9.6%]',
            glass,
          )}>
          {[70, 56, 64, 48].map((w, i) => (
            <div
              key={i}
              className={cn(
                'absolute left-[12%] h-[8%] squircle-full',
                i === 1 ? 'bg-white/90' : 'bg-white/60',
              )}
              style={{ top: `${14 + i * 17}%`, width: `${w}%` }}
            />
          ))}
          {/* The cutout: a rounded hole in the dim, around the second row */}
          <div className="squircle-[0.9em] absolute top-[26%] left-[6%] h-[20%] w-[70%] shadow-[0_0_0_30em_rgb(0_0_0/0.28),inset_0_0_0_1px_rgb(255_255_255/0.7)]" />
          {/* The step card, trailing just below it */}
          <div className="squircle-[0.7em] absolute top-[52%] left-[24%] flex w-[64%] flex-col gap-[0.4em] bg-white/95 p-[7%] shadow-[0_0.4em_1em_rgb(0_0_0/0.2)]">
            <div className="squircle-full h-[0.45em] w-[80%] bg-(--panel) opacity-70" />
            <div className="squircle-full h-[0.45em] w-[55%] bg-(--panel) opacity-35" />
            <div className="squircle-full mt-[0.3em] h-[0.9em] w-[38%] self-end bg-(--panel)" />
          </div>
        </div>
      )
    case 'area-dial':
      return (
        <div className="relative aspect-square w-[70%] translate-y-[8%]">
          {/* A curved ruler: ticks fanned around a centre at the bottom */}
          {Array.from({ length: 19 }, (_, i) => (
            <div
              key={i}
              className="absolute inset-0"
              style={{
                transform: `rotate(${(i - 9) * 4}deg)`,
                transformOrigin: '50% 100%',
              }}>
              <div
                className={cn(
                  'absolute top-[8%] left-1/2 w-[2.4%] -translate-x-1/2 squircle-full',
                  i === 9
                    ? 'h-[26%] bg-white'
                    : i % 5 === 4
                      ? 'h-[15%] bg-white/70'
                      : 'h-[9%] bg-white/45',
                )}
              />
            </div>
          ))}
          {/* The notch, over the one long tick */}
          <svg
            viewBox="0 0 12 7"
            className="absolute top-0 left-1/2 w-[10%] -translate-x-1/2 fill-white drop-shadow-sm">
            <path d="M0 0H12L6 7Z" />
          </svg>
        </div>
      )
    case 'momentum-panel':
      return (
        <div className="relative aspect-[4/3] w-[72%]">
          <div className="squircle-[8%] absolute inset-0 border border-white/60" />
          {/* The throw's path, curving up into the corner where the panel came to rest */}
          <svg
            viewBox="0 0 100 75"
            fill="none"
            className="absolute inset-0 size-full">
            <path
              d="M10 66C26 64 40 58 50 46"
              stroke="white"
              strokeOpacity={0.6}
              strokeWidth={2.2}
              strokeLinecap="round"
              strokeDasharray="0 6"
            />
          </svg>
          <div
            className={cn(
              'absolute top-[8%] right-[6%] flex h-[48%] w-[40%] flex-col gap-[10%] squircle-[12%] p-[6%]',
              glass,
            )}>
            <div className="squircle-full h-[0.5em] w-[70%] bg-white/85" />
            <div className="squircle-full h-[0.4em] w-[90%] bg-white/50" />
            <div className="squircle-full h-[0.4em] w-[60%] bg-white/50" />
          </div>
        </div>
      )
    case 'step-indicator':
      return (
        <div className="flex w-[80%] items-center">
          {[0, 1, 2, 3].map((i) => (
            // Two steps done, the third in progress, the last still ahead
            <Fragment key={i}>
              {i > 0 && (
                <div
                  className={cn(
                    'mx-[3%] h-[0.2em] flex-1 rounded-full',
                    i <= 2 ? 'bg-white/85' : 'bg-white/30',
                  )}
                />
              )}
              <div
                className={cn(
                  'grid aspect-square w-[14%] place-items-center rounded-full',
                  i < 2 &&
                    'bg-white/90 shadow-[0_0_0_0.3em_rgb(255_255_255/0.28)]',
                  i === 2 && 'shadow-[inset_0_0_0_0.2em_white]',
                  i > 2 && glass,
                )}>
                {i < 2 && (
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    className="w-[62%] stroke-(--panel)"
                    strokeWidth={3.5}
                    strokeLinecap="round"
                    strokeLinejoin="round">
                    <path d="M5 13l4 4L19 7" />
                  </svg>
                )}
              </div>
            </Fragment>
          ))}
        </div>
      )
    default:
      return null
  }
}
