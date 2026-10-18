import { ComponentProps } from 'react'

type Props = ComponentProps<'div'> & {}

export function Nav({ ...props }: Props) {
  return (
    <div
      className="border-separator mt-10 flex justify-between gap-5 border-t border-dashed py-5"
      {...props}
    />
  )
}
