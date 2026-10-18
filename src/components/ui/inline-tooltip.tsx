'use client'

import * as Tooltip from '@radix-ui/react-tooltip'
import { ReactNode, useRef, useState } from 'react'

type Props = {
  children: ReactNode
  content: ReactNode
}

/** A phrase in running text that reveals more on hover, focus or tap */
export function InlineTooltip({ children, content }: Props) {
  const [open, setOpen] = useState(false)
  // Radix tooltips ignore touch, so a tap toggles it instead. The open state
  // is read at press time because the tap also counts as outside the content,
  // which closes it before the click lands
  const press = useRef({ isTouch: false, wasOpen: false })

  return (
    <Tooltip.Provider delayDuration={150}>
      <Tooltip.Root open={open} onOpenChange={setOpen}>
        <Tooltip.Trigger
          type="button"
          onPointerDown={(e) => {
            press.current = {
              isTouch: e.pointerType === 'touch',
              wasOpen: open,
            }
            if (press.current.isTouch) e.preventDefault()
          }}
          onClick={(e) => {
            if (!press.current.isTouch) return
            e.preventDefault()
            setOpen(!press.current.wasOpen)
          }}
          className="text-label decoration-separator inline cursor-help underline decoration-dotted underline-offset-4">
          {children}
        </Tooltip.Trigger>
        <Tooltip.Portal>
          <Tooltip.Content
            side="top"
            sideOffset={6}
            collisionPadding={16}
            className="text-caption-2 border-separator-opaque bg-background-tertiary text-label squircle-lg z-50 max-w-64 border px-2.5 py-1.5 text-pretty shadow">
            {content}
          </Tooltip.Content>
        </Tooltip.Portal>
      </Tooltip.Root>
    </Tooltip.Provider>
  )
}
