import { ComponentProps } from 'react'

type Props = ComponentProps<'div'> & {}

export function Nav({ ...props }: Props) {
  return (
    <div
      className="mt-10 flex justify-between gap-5 border-t border-dashed border-neutral-300 py-5 dark:border-neutral-700"
      {...props}
    />
  )
}
