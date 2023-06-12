import { Client, clientSchema } from '@/data/clients'
import { cn } from '@/utils/cn'
import { Slot } from '@radix-ui/react-slot'
import { ComponentPropsWithoutRef, ElementRef, forwardRef } from 'react'

type HeaderProps = ComponentPropsWithoutRef<'header'> & {
  asChild?: boolean
  client: Client
  contrast: number
}

export const Header = forwardRef<ElementRef<'header'>, HeaderProps>(function (
  { asChild, className, client, contrast, ...props },
  forwardedRef,
) {
  const Tag = asChild ? Slot : 'header'

  const { themes } = clientSchema.parse(client)

  function getContrastLight() {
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
    <Tag
      style={
        {
          '--bg-light': themes?.light?.background,
          '--fg-light': themes?.light?.foreground,
          '--accent-light': themes?.light?.accent,
          '--bg-dark': themes?.dark?.background,
          '--fg-dark': themes?.dark?.foreground,
          '--accent-dark': themes?.dark?.accent,
        } as CSSWithVars
      }
      className={cn(
        themes?.light
          ? 'bg-[--bg-light] text-[--fg-light]'
          : getContrastLight(),
        themes?.dark
          ? 'dark:bg-[--bg-dark] dark:text-[--fg-dark]'
          : getContrastDark(),
        'h-full w-full px-3 py-2',
        className,
      )}
      ref={forwardedRef}
      {...props}
    />
  )
})

Header.displayName = 'Header'
