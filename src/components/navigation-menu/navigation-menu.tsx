import * as NavigationMenuPrimitive from '@radix-ui/react-navigation-menu'
import { ComponentProps } from 'react'

export function NavigationMenuRoot(
  props: ComponentProps<typeof NavigationMenuPrimitive.Root>,
) {
  return <NavigationMenuPrimitive.Root {...props} />
}

export function NavigationMenuList(
  props: ComponentProps<typeof NavigationMenuPrimitive.List>,
) {
  return <NavigationMenuPrimitive.List {...props} />
}

export function NavigationMenuItem(
  props: ComponentProps<typeof NavigationMenuPrimitive.Item>,
) {
  return <NavigationMenuPrimitive.Item {...props} />
}

export function NavigationMenuTrigger(
  props: ComponentProps<typeof NavigationMenuPrimitive.Trigger>,
) {
  return <NavigationMenuPrimitive.Trigger {...props} />
}

export function NavigationMenuContent(
  props: ComponentProps<typeof NavigationMenuPrimitive.Content>,
) {
  return <NavigationMenuPrimitive.Content {...props} />
}

export function NavigationMenuLink(
  props: ComponentProps<typeof NavigationMenuPrimitive.Link>,
) {
  return <NavigationMenuPrimitive.Link {...props} />
}

export function NavigationMenuViewport(
  props: ComponentProps<typeof NavigationMenuPrimitive.Viewport>,
) {
  return <NavigationMenuPrimitive.Viewport {...props} />
}
