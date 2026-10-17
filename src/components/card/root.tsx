import { cn } from '@/utils/cn'
import { Slot } from '@radix-ui/react-slot'
import { ComponentProps } from 'react'

type RootProps = ComponentProps<'div'> & {
  asChild?: boolean
}

export function Root({ asChild, className, ...props }: RootProps) {
  const Tag = asChild ? Slot : 'div'
  return (
    <Tag
      className={cn(
        'relative flex h-full w-full flex-col overflow-hidden rounded-lg bg-white dark:bg-neutral-900',
        className,
      )}
      {...props}
    />
  )
}
