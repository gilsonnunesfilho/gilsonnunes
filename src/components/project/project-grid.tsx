import { cn } from '@/utils/cn'
import { ComponentProps } from 'react'

/** Dense mosaic the project covers are laid out on */
export function ProjectGrid({ className, ...props }: ComponentProps<'div'>) {
  return (
    <div
      className={cn(
        'grid grid-flow-dense p-5',
        'gap-2.5 md:gap-4 xl:gap-5',
        'auto-rows-[minmax(8rem,1fr)] grid-cols-[repeat(5,1fr)]',
        'md:grid-cols-[repeat(12,_1fr)]',
        'lg:grid-cols-[repeat(10,_1fr)] lg:grid-rows-[repeat(12,_minmax(3rem,1fr))]',
        className,
      )}
      {...props}
    />
  )
}
