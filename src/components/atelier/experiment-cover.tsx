import { Experiment } from '@/data/experiments'
import { cn } from '@/utils/cn'
import { EscLogo } from './demos/esc-logo'
import { ComponentProps, CSSProperties } from 'react'

type Props = ComponentProps<'div'> & {
  experiment: Experiment
}

/** Vibrant gradient art for an experiment; scales with its box */
export function ExperimentCover({ experiment, className, ...props }: Props) {
  const { from, to } = experiment.colors

  return (
    <div
      aria-hidden
      className={cn(
        '@container relative aspect-[4/5] overflow-hidden rounded-[8%/6.4%] select-none',
        'shadow-[0_1px_2px_rgb(0_0_0/0.18),0_12px_28px_-10px_rgb(0_0_0/0.35)]',
        className,
      )}
      style={{ background: `linear-gradient(150deg, ${from}, ${to})` }}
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
