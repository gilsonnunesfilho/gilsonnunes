import { cn } from '@/utils/cn'
import { Slot } from '@radix-ui/react-slot'
import { ComponentProps } from 'react'

type TitleProps = ComponentProps<'p'> & {
  asChild?: boolean
}

export function Title({ asChild, className, ...props }: TitleProps) {
  const Tag = asChild ? Slot : 'p'

  return (
    <Tag
      className={cn('text-start text-2xl font-bold leading-normal', className)}
      {...props}
    />
  )
}
