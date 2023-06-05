import * as NavigationMenuPrimitive from '@radix-ui/react-navigation-menu'
import { forwardRef } from 'react'

export const NavigationMenuRoot = forwardRef<
  React.ElementRef<typeof NavigationMenuPrimitive.Root>,
  React.ComponentPropsWithoutRef<typeof NavigationMenuPrimitive.Root>
>(function (props, forwardedRef) {
  return <NavigationMenuPrimitive.Root {...props} ref={forwardedRef} />
})

export const NavigationMenuList = forwardRef<
  React.ElementRef<typeof NavigationMenuPrimitive.List>,
  React.ComponentPropsWithoutRef<typeof NavigationMenuPrimitive.List>
>(function (props, forwardedRef) {
  return <NavigationMenuPrimitive.List {...props} ref={forwardedRef} />
})

export const NavigationMenuItem = forwardRef<
  React.ElementRef<typeof NavigationMenuPrimitive.Item>,
  React.ComponentPropsWithoutRef<typeof NavigationMenuPrimitive.Item>
>(function (props, forwardedRef) {
  return <NavigationMenuPrimitive.Item {...props} ref={forwardedRef} />
})

export const NavigationMenuTrigger = forwardRef<
  React.ElementRef<typeof NavigationMenuPrimitive.Trigger>,
  React.ComponentPropsWithoutRef<typeof NavigationMenuPrimitive.Trigger>
>(function (props, forwardedRef) {
  return <NavigationMenuPrimitive.Trigger {...props} ref={forwardedRef} />
})

export const NavigationMenuContent = forwardRef<
  React.ElementRef<typeof NavigationMenuPrimitive.Content>,
  React.ComponentPropsWithoutRef<typeof NavigationMenuPrimitive.Content>
>(function (props, forwardedRef) {
  return <NavigationMenuPrimitive.Content {...props} ref={forwardedRef} />
})

export const NavigationMenuLink = forwardRef<
  React.ElementRef<typeof NavigationMenuPrimitive.Link>,
  React.ComponentPropsWithoutRef<typeof NavigationMenuPrimitive.Link>
>(function (props, forwardedRef) {
  return <NavigationMenuPrimitive.Link {...props} ref={forwardedRef} />
})

export const NavigationMenuViewport = forwardRef<
  React.ElementRef<typeof NavigationMenuPrimitive.Viewport>,
  React.ComponentPropsWithoutRef<typeof NavigationMenuPrimitive.Viewport>
>(function (props, forwardedRef) {
  return <NavigationMenuPrimitive.Viewport {...props} ref={forwardedRef} />
})

NavigationMenuRoot.displayName = 'NavigationMenuRoot'
NavigationMenuList.displayName = 'NavigationMenuList'
NavigationMenuItem.displayName = 'NavigationMenuItem'
NavigationMenuTrigger.displayName = 'NavigationMenuTrigger'
NavigationMenuContent.displayName = 'NavigationMenuContent'
NavigationMenuLink.displayName = 'NavigationMenuLink'
NavigationMenuViewport.displayName = 'NavigationMenuViewport'
