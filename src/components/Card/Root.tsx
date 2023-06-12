import { cn } from '@/utils/cn'
import { Slot } from '@radix-ui/react-slot'
import { ComponentPropsWithoutRef, ElementRef, forwardRef } from 'react'

type RootProps = ComponentPropsWithoutRef<'div'> & {
  asChild?: boolean
}

export const Root = forwardRef<ElementRef<'div'>, RootProps>(function (
  { asChild, className, ...props },
  forwardedRef,
) {
  const Tag = asChild ? Slot : 'div'
  return (
    <Tag
      className={cn(
        'relative flex h-full w-full flex-col overflow-hidden rounded-lg bg-white dark:bg-neutral-900',
        className,
      )}
      ref={forwardedRef}
      {...props}
    />
  )
})

Root.displayName = 'Root'
