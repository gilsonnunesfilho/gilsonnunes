import { cn } from '@/utils/cn'
import { Slot } from '@radix-ui/react-slot'
import { ComponentPropsWithoutRef, ElementRef, forwardRef } from 'react'

type ContentProps = ComponentPropsWithoutRef<'div'> & {
  asChild?: boolean
}

export const Content = forwardRef<ElementRef<'div'>, ContentProps>(function (
  { asChild, className, ...props },
  forwardedRef,
) {
  const Tag = asChild ? Slot : 'div'

  return <Tag className={cn('', className)} ref={forwardedRef} {...props} />
})

Content.displayName = 'Content'
