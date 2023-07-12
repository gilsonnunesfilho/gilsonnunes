import { ComponentPropsWithoutRef, ElementRef, forwardRef } from 'react'

type Props = ComponentPropsWithoutRef<'div'> & {}

export const Nav = forwardRef<ElementRef<'div'>, Props>(function (
  { ...props },
  forwardedRef,
) {
  return (
    <div
      className="mt-10 flex justify-between gap-5 border-t border-dashed border-neutral-300 py-5 dark:border-neutral-700"
      ref={forwardedRef}
      {...props}
    />
  )
})

Nav.displayName = 'ShowcaseNav'
