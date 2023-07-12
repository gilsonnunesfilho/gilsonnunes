import { cn } from '@/utils/cn'
import * as RScrollArea from '@radix-ui/react-scroll-area'
import { ComponentPropsWithoutRef, ElementRef, forwardRef } from 'react'

type Props = ComponentPropsWithoutRef<typeof RScrollArea.Root> & {}

export const ScrollArea = forwardRef<
  ElementRef<typeof RScrollArea.Root>,
  Props
>(function ({ children, ...props }, forwardedRef) {
  return (
    <RScrollArea.Root className="h-full">
      <RScrollArea.Viewport
        className="h-full [&>*]:h-full"
        ref={forwardedRef}
        {...props}>
        {children}
        <RScrollArea.Scrollbar
          className={cn(
            'flex touch-none select-none p-0.5 transition-colors duration-[160ms] ease-out data-[orientation=horizontal]:h-2.5 data-[orientation=vertical]:w-4 data-[orientation=horizontal]:flex-col',
            'border-0 border-l border-solid',
            'border-neutral-200 dark:border-neutral-700',
            'bg-neutral-50 dark:bg-neutral-950',
            'hover:bg-neutral-100 dark:hover:bg-neutral-900',
          )}
          orientation="vertical">
          <RScrollArea.Thumb
            className={cn(
              "relative flex-1 rounded-[10px] before:absolute before:left-1/2 before:top-1/2 before:h-full before:min-h-[44px] before:w-full before:min-w-[44px] before:-translate-x-1/2 before:-translate-y-1/2 before:content-['']",
              'bg-neutral-500 hover:bg-[--accent-light]',
              'dark:bg-neutral-600 dark:hover:bg-[--accent-dark]',
              'border-[transparent]',
            )}
          />
        </RScrollArea.Scrollbar>
      </RScrollArea.Viewport>
    </RScrollArea.Root>
  )
})

ScrollArea.displayName = 'ShowcaseScrollArea'
