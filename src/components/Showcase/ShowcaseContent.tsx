import { motion } from 'framer-motion'
import {
  ComponentPropsWithoutRef,
  ElementRef,
  ReactNode,
  forwardRef,
} from 'react'

type Props = ComponentPropsWithoutRef<typeof motion.article> & {
  children: ReactNode
}

export const Content = forwardRef<ElementRef<typeof motion.article>, Props>(
  function ({ children, ...props }, forwardedRef) {
    return (
      <motion.article
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        layout="position"
        className="px-5 pb-32 pt-8 md:px-10 md:pt-12"
        ref={forwardedRef}
        {...props}>
        <div className="prose mx-auto dark:prose-invert">{children}</div>
      </motion.article>
    )
  },
)

Content.displayName = 'ShowcaseContent'
