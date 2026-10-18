import { cn } from '@/utils/cn'
import * as RScrollArea from '@radix-ui/react-scroll-area'
import { ComponentProps } from 'react'

type Props = ComponentProps<typeof RScrollArea.Root> & {}

export function ScrollArea({ children, ...props }: Props) {
  return (
    <RScrollArea.Root className="h-full">
      <RScrollArea.Viewport className="h-full *:h-full" {...props}>
        {children}
        <RScrollArea.Scrollbar
          className={cn(
            'flex touch-none select-none p-0.5 transition-colors duration-160 ease-out data-[orientation=horizontal]:h-2.5 data-[orientation=vertical]:w-4 data-[orientation=horizontal]:flex-col',
            'border-0 border-l border-solid',
            'border-separator-opaque',
            'bg-gray-6',
            'hover:bg-gray-5',
          )}
          orientation="vertical">
          <RScrollArea.Thumb
            className={cn(
              "relative flex-1 squircle-[10px] before:absolute before:left-1/2 before:top-1/2 before:h-full before:min-h-[44px] before:w-full before:min-w-[44px] before:-translate-x-1/2 before:-translate-y-1/2 before:content-['']",
              'bg-gray-2 hover:bg-(--accent-light)',
              'dark:hover:bg-(--accent-dark)',
              'border-transparent',
            )}
          />
        </RScrollArea.Scrollbar>
      </RScrollArea.Viewport>
    </RScrollArea.Root>
  )
}
