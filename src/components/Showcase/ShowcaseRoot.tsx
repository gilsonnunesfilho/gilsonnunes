import { Client } from '@/data/clients'
import { cn } from '@/utils/cn'
import { LayoutGroup, motion } from 'framer-motion'
import {
  ComponentPropsWithoutRef,
  ElementRef,
  forwardRef,
  useState,
} from 'react'

type Props = ComponentPropsWithoutRef<typeof motion.div> & {
  client: Client
  isOpen?: boolean
  isStandalone?: boolean
}

export const Root = forwardRef<ElementRef<typeof motion.div>, Props>(function (
  { client, isOpen, isStandalone, className, ...props },
  forwardedRef,
) {
  const [isAnimating, setIsAnimating] = useState(false)

  return (
    <LayoutGroup id={client.slug}>
      <motion.div
        style={
          {
            '--rounded-t': isStandalone ? 0 : isOpen ? '40px' : '12px',
            '--rounded-b': isStandalone ? 0 : isOpen ? '0px' : '12px',
            '--bg-light': client.themes?.light?.background,
            '--fg-light': client.themes?.light?.foreground,
            '--accent-light': client.themes?.light?.accent,
            '--bg-dark': client.themes?.dark?.background,
            '--fg-dark': client.themes?.dark?.foreground,
            '--accent-dark': client.themes?.dark?.accent,
          } as CSSWithVars
        }
        layoutId="showcase"
        onLayoutAnimationStart={() => setIsAnimating(true)}
        onLayoutAnimationComplete={() => setIsAnimating(false)}
        className={cn(
          'absolute inset-0',
          'h-full',
          isStandalone ? '' : 'overflow-hidden',
          'bg-white dark:bg-neutral-900 md:rounded-b-[--rounded-b] md:rounded-t-[--rounded-t]',
          isStandalone ? '' : 'border border-black/10 dark:border-white/10',
          !isOpen && 'rounded-xl',
          isAnimating && 'z-20',
          className,
        )}
        ref={forwardedRef}
        {...props}
      />
    </LayoutGroup>
  )
})

Root.displayName = 'ShowcaseRoot'
