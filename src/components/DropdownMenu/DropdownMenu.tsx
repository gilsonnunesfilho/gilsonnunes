import * as DropdownMenuPrimitive from '@radix-ui/react-dropdown-menu'
import { forwardRef } from 'react'

export const DropdownMenuRoot = forwardRef<
  React.ElementRef<typeof DropdownMenuPrimitive.Root>,
  React.ComponentPropsWithoutRef<typeof DropdownMenuPrimitive.Root>
>(function (props, forwardedRef) {
  return <DropdownMenuPrimitive.Root {...props} ref={forwardedRef} />
})

export const DropdownMenuPortal = forwardRef<
  React.ElementRef<typeof DropdownMenuPrimitive.Portal>,
  React.ComponentPropsWithoutRef<typeof DropdownMenuPrimitive.Portal>
>(function (props, forwardedRef) {
  return <DropdownMenuPrimitive.Portal {...props} ref={forwardedRef} />
})

export const DropdownMenuItem = forwardRef<
  React.ElementRef<typeof DropdownMenuPrimitive.Item>,
  React.ComponentPropsWithoutRef<typeof DropdownMenuPrimitive.Item>
>(function (props, forwardedRef) {
  return <DropdownMenuPrimitive.Item {...props} ref={forwardedRef} />
})

export const DropdownMenuTrigger = forwardRef<
  React.ElementRef<typeof DropdownMenuPrimitive.Trigger>,
  React.ComponentPropsWithoutRef<typeof DropdownMenuPrimitive.Trigger>
>(function (props, forwardedRef) {
  return <DropdownMenuPrimitive.Trigger {...props} ref={forwardedRef} />
})

export const DropdownMenuContent = forwardRef<
  React.ElementRef<typeof DropdownMenuPrimitive.Content>,
  React.ComponentPropsWithoutRef<typeof DropdownMenuPrimitive.Content>
>(function (props, forwardedRef) {
  return <DropdownMenuPrimitive.Content {...props} ref={forwardedRef} />
})

DropdownMenuRoot.displayName = 'DropdownMenuRoot'
DropdownMenuPortal.displayName = 'DropdownMenuPortal'
DropdownMenuItem.displayName = 'DropdownMenuItem'
DropdownMenuTrigger.displayName = 'DropdownMenuTrigger'
DropdownMenuContent.displayName = 'DropdownMenuContent'
