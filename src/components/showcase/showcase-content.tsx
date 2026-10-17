import { motion } from 'motion/react'
import { ComponentProps, ReactNode } from 'react'

type Props = ComponentProps<typeof motion.article> & {
  children: ReactNode
}

export function Content({ children, ...props }: Props) {
  return (
    <motion.article
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      layout="position"
      className="px-5 pt-8 pb-32 md:px-10 md:pt-12"
      {...props}>
      <div className="prose dark:prose-invert mx-auto">{children}</div>
    </motion.article>
  )
}
