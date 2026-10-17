import { cn } from '@/utils/cn'

export const TheTritones = ({
  isOpen: _isOpen,
  className,
  ...props
}: IllustrationProps) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    fill="none"
    viewBox="0 0 252 210"
    className={cn('h-full w-full', className)}
    {...props}>
    <path
      fill="currentColor"
      d="m125.15 11.3-77.9 42.9v23.88h2.77V55.9l75.13-41.54 75.13 41.54 1.38-2.46-76.51-42.15ZM131.25 0l-2.28 4.1 76.5 42.26 2.28-4.1L131.25 0ZM125.15 198l77.9-43v-23.87h-2.77v22.19l-75.13 41.46-75.13-41.46-1.3 2.46L125.14 198Z"
    />
    <path fill="currentColor" d="M119.69 168.52h.77v.77h-.77v-.77Z" />
  </svg>
)
