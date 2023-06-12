import { cn } from '@/utils/cn'
import { Slot } from '@radix-ui/react-slot'
import { ComponentPropsWithoutRef, ElementRef, forwardRef } from 'react'

type TitleProps = ComponentPropsWithoutRef<'p'> & {
  asChild?: boolean
}

export const Title = forwardRef<ElementRef<'p'>, TitleProps>(function (
  { asChild, className, ...props },
  forwardedRef,
) {
  const Tag = asChild ? Slot : 'p'

  return (
    <Tag
      className={cn('text-start text-2xl font-bold leading-normal', className)}
      ref={forwardedRef}
      {...props}
    />
  )
})

Title.displayName = 'Title'
