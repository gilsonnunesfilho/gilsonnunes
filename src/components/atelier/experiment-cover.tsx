import { Experiment, experimentPanelColor } from '@/data/experiments'
import { cn } from '@/utils/cn'
import { EscLogo } from './demos/esc-logo'
import { FlutedGlass } from './demos/fluted-glass'
import { ComponentProps, CSSProperties } from 'react'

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
        'gradient-(color:--cover) @container relative aspect-[4/5] overflow-hidden rounded-[8%/6.4%] text-[1rem] select-none',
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
      <div className="absolute inset-0 grid place-items-center">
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
              className={cn('absolute inset-0 rounded-[14%]', glass)}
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
            'flex items-end gap-[3%] rounded-[18%/40%] p-[4%]',
            glass,
          )}
          style={{ width: '82%' }}>
          {sizes.map((s, i) => (
            <div
              key={i}
              className="flex-1 rounded-[24%] bg-white/80"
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
          <div className="aspect-square w-[10%] rounded-full bg-white/80" />
          <div
            className={cn(
              'h-[0.7em] flex-1 overflow-hidden rounded-full',
              glass,
            )}
            style={{
              transform: 'scaleX(1.12) scaleY(0.85)',
              transformOrigin: 'left',
            }}>
            <div className="h-full w-[85%] rounded-full bg-white/85" />
          </div>
          <div className="aspect-square w-[10%] translate-x-[40%] scale-125 rounded-full bg-white/80" />
        </div>
      )
    case 'ios-menu':
      return (
        <div
          className={cn(
            'flex w-[60%] flex-col gap-[6%] rounded-[12%] p-[8%]',
            glass,
          )}>
          {[1, 0.7, 0.85, 0.6].map((w, i) => (
            <div
              key={i}
              className="h-[0.6em] rounded-full bg-white/80"
              style={{ width: `${w * 100}%` } as CSSProperties}
            />
          ))}
        </div>
      )
    case 'fluted-glass':
      return (
        <div className="relative aspect-square w-[64%]">
          <div className="bg-yellow absolute top-[8%] left-[6%] size-[46%] rounded-full" />
          <div className="bg-pink absolute right-[4%] bottom-[10%] size-[40%] rounded-full" />
          <FlutedGlass className="absolute inset-[12%] rounded-[12%] [&>div:first-child]:bg-[repeating-linear-gradient(to_right,rgb(255_255_255/0.25)_0.0625rem,transparent_0.6rem)]" />
        </div>
      )
    case 'auto-fix':
      return (
        <div className="relative aspect-[3/2] w-[64%]">
          <div className="absolute inset-0 rounded-[6%] border border-dashed border-white/70" />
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
                  'size-full rounded-[4%]',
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
            'flex w-[62%] items-center gap-[6%] rounded-[20%/50%] p-[4%]',
            glass,
          )}>
          <div className="aspect-square w-[22%] rounded-[28%] bg-white/80" />
          <div className="flex flex-1 flex-col gap-[0.35em]">
            <div className="h-[0.55em] w-[60%] rounded-full bg-white/80" />
            <div className="h-[0.4em] w-[85%] rounded-full bg-white/50" />
          </div>
          <div className="aspect-square w-[14%] rounded-full bg-white/80" />
        </div>
      )
    case 'layout-components':
      return (
        <div className="grid aspect-square w-[64%] grid-cols-3 grid-rows-3 gap-[5%]">
          <div className="col-span-2 rounded-[14%] bg-white/80" />
          <div className={cn('row-span-2 rounded-[14%]', glass)} />
          <div className={cn('rounded-[14%]', glass)} />
          <div className="rounded-[14%] bg-white/55" />
          <div className="col-span-3 rounded-[10%] bg-white/40" />
        </div>
      )
    default:
      return null
  }
}
