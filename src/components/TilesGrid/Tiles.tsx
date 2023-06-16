import { cn } from '@/utils/cn'

type TilesProps = React.ComponentProps<'div'> & {}

export function Tiles({ className, ...props }: TilesProps) {
  return (
    <div
      className={cn(
        'grid grid-flow-dense p-5',
        'gap-1.5 md:gap-2 lg:gap-2.5',
        'auto-rows-[5rem] grid-cols-[repeat(5,_1fr)]',
        'md:grid-cols-[repeat(12,_1fr)]',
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
