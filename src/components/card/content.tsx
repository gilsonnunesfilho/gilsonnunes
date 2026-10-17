import { cn } from '@/utils/cn'
import { Slot } from '@radix-ui/react-slot'
import { ComponentProps } from 'react'

type Props = ComponentProps<'div'> & {
  asChild?: boolean
}

export function Content({ asChild, className, ...props }: Props) {
  const Tag = asChild ? Slot : 'div'

  return <Tag className={cn('', className)} {...props} />
}
