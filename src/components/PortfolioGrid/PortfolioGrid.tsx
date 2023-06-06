import { cn } from '@/utils/cn'

let items = [4, 2, 2, 2, 4, 5, 2, 5, 2, 4, 2, 2, 2, 3, 3, 4, 1, 1, 4, 2, 2, 2]

export function PortfolioGrid() {
  return (
    <section className="mx-auto max-w-screen-2xl">
      <Tiles22>
        {items.map((n, i) => {
          const contrast = i % 23
          const safeContrast = (contrast % 5) + 1
          return <Tile key={i + 1} level={n} contrast={safeContrast} />
        })}
      </Tiles22>
    </section>
  )
}

type TileProps = React.ComponentProps<'div'> & {
  level: number
  contrast: number
}

export function Tile({ className, level, contrast, ...props }: TileProps) {
  function getLevelBase() {
    let className: string
    switch (level) {
      case 1:
        return (className = 'col-[span_1] row-[span_1]')
      case 2:
        return (className = 'col-[span_2] row-[span_1]')
      case 3:
        return (className = 'col-[span_2] row-[span_2]')
      case 4:
        return (className = 'col-[span_3] row-[span_2]')
      case 5:
        return (className = 'col-[span_3] row-[span_3]')
    }
  }
  function getLevelLg() {
    let className: string
    switch (level) {
      case 1:
        return (className = 'lg:col-span-1 lg:row-[span_2]')
      case 2:
        return (className = 'lg:col-span-2 lg:row-[span_2]')
      case 3:
        return (className = 'lg:col-span-2 lg:row-[span_3]')
      case 4:
        return (className = 'lg:col-span-2 lg:row-[span_4]')
      case 5:
        return (className = 'lg:col-span-2 lg:row-[span_5]')
    }
  }

  function getContrastLight() {
    let className: string
    switch (contrast) {
      case 1:
        return (className = 'bg-neutral-50')
      case 2:
        return (className = 'bg-neutral-100')
      case 3:
        return (className = 'bg-neutral-200')
      case 4:
        return (className = 'bg-neutral-300')
      case 5:
        return (className = 'bg-neutral-400')
    }
  }

  function getContrastDark() {
    let className: string
    switch (contrast) {
      case 1:
        return (className = 'dark:bg-neutral-950')
      case 2:
        return (className = 'dark:bg-neutral-900')
      case 3:
        return (className = 'dark:bg-neutral-800')
      case 4:
        return (className = 'dark:bg-neutral-700')
      case 5:
        return (className = 'dark:bg-neutral-600')
    }
  }

  return (
    <div
      className={cn(
        'grid min-h-[4rem] place-content-center rounded-lg',
        getContrastLight(),
        getContrastDark(),
        getLevelBase(),
        getLevelLg(),
        className,
      )}
      {...props}
    />
  )
}

type TilesProps = React.ComponentProps<'div'> & {}

export function Tiles({ className, ...props }: TilesProps) {
  return (
    <div
      className={cn(
        'grid grid-flow-dense p-5',
        'gap-2 lg:gap-5',
        'grid-cols-[repeat(5,_1fr)]',
        'lg:grid-cols-[repeat(10,_1fr)] lg:grid-rows-[repeat(12,_1fr)]',
        className,
      )}
      {...props}
    />
  )
}

type Tiles22Props = TilesProps & {}

export function Tiles22({ className, ...props }: Tiles22Props) {
  return (
    <Tiles
      className={cn('aspect-[9/16] lg:aspect-video', className)}
      {...props}
    />
  )
}
