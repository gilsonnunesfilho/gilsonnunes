'use client'

import * as ExpandableListPrimitive from '@/components/expandable-list'
import { CaretLeftIcon, CaretRightIcon, XCircleIcon } from '@/components/icon'
import { cn } from '@/utils/cn'
import { ComponentProps, useSyncExternalStore } from 'react'

const PHONE_QUERY = '(max-width: 767px)'

function subscribeToPhone(onChange: () => void) {
  const media = window.matchMedia(PHONE_QUERY)
  media.addEventListener('change', onChange)
  return () => media.removeEventListener('change', onChange)
}

function useIsPhone() {
  return useSyncExternalStore(
    subscribeToPhone,
    () => window.matchMedia(PHONE_QUERY).matches,
    () => false,
  )
}

function ExpandableList(
  props: ComponentProps<typeof ExpandableListPrimitive.Root>,
) {
  return <ExpandableListPrimitive.Root data-slot="expandable-list" {...props} />
}

function ExpandableListTrigger({
  className,
  ...props
}: ComponentProps<typeof ExpandableListPrimitive.Trigger>) {
  return (
    <ExpandableListPrimitive.Trigger
      data-slot="expandable-list-trigger"
      className={cn(
        'cursor-pointer outline-none',
        'focus-visible:ring-2 focus-visible:ring-cyan focus-visible:ring-offset-2',
        'ring-offset-background',
        className,
      )}
      {...props}
    />
  )
}

function ExpandableListShared(
  props: ComponentProps<typeof ExpandableListPrimitive.Shared>,
) {
  return (
    <ExpandableListPrimitive.Shared
      data-slot="expandable-list-shared"
      {...props}
    />
  )
}

type ExpandableListContentProps = ComponentProps<
  typeof ExpandableListPrimitive.Viewport
> & {
  /** Drag distance (px) that grows the card to full screen on phones */
  grow?: number
}

/** The overlay: backdrop, the pager holding the panels, and the side arrows */
function ExpandableListContent({
  className,
  grow = 200,
  ...props
}: ExpandableListContentProps) {
  const isPhone = useIsPhone()

  return (
    <ExpandableListPrimitive.Portal>
      {/* Sizes the cards; `contents` keeps the variables inheritable without adding a box */}
      {/* Phones split the 1rem margin like Apple Books: a tight 4px gap, so neighbors peek 12px */}
      <div
        data-slot="expandable-list-portal"
        className="contents [--expandable-card-radius:2.5rem] [--expandable-card-top:2.5rem] [--expandable-gap:0.25rem] [--expandable-panel-width:min(100vw_-_2rem,48rem)] lg:[--expandable-gap:0.75rem]">
        {/* A nested layer only lightly dims the card it opens over */}
        <ExpandableListPrimitive.Backdrop
          data-slot="expandable-list-backdrop"
          className="bg-gray/80 data-nested:bg-black/30 dark:bg-black/80 dark:data-nested:bg-black/40"
        />
        <ExpandableListPrimitive.Viewport
          data-slot="expandable-list-viewport"
          grow={isPhone ? grow : 0}
          className={cn('group/viewport', className)}
          {...props}
        />
        <ExpandableListNav side="prev" />
        <ExpandableListNav side="next" />
      </div>
    </ExpandableListPrimitive.Portal>
  )
}

/**
 * One card. Desktop hides the neighbors until an arrow is hovered or the
 * pager is swiped, then slides them in from their own side as they fade;
 * phones keep them peeking at the edges.
 */
function ExpandableListPanel({
  className,
  children,
  ...props
}: ComponentProps<typeof ExpandableListPrimitive.Panel>) {
  return (
    <ExpandableListPrimitive.Panel
      data-slot="expandable-list-panel"
      className={cn(
        'bg-background-secondary',
        'transition-[opacity,translate] duration-300 ease-out',
        '[--peek-offset:38px] motion-reduce:[--peek-offset:0px]',
        'lg:data-[state=inactive]:opacity-0',
        'lg:data-[position=prev]:-translate-x-(--peek-offset)',
        'lg:data-[position=next]:translate-x-(--peek-offset)',
        // `data-[state=inactive]` only adds specificity, so these beat the resting rules above
        'lg:group-data-scrolling/viewport:data-[state=inactive]:opacity-100',
        'lg:group-data-scrolling/viewport:data-[state=inactive]:translate-x-0',
        'lg:group-data-[peek=prev]/viewport:data-[position=prev]:opacity-100',
        'lg:group-data-[peek=prev]/viewport:data-[position=prev]:translate-x-0',
        'lg:group-data-[peek=next]/viewport:data-[position=next]:opacity-100',
        'lg:group-data-[peek=next]/viewport:data-[position=next]:translate-x-0',
        // Under a nested layer only the card itself recedes, its neighbors step aside
        'group-data-stack/viewport:data-[state=inactive]:opacity-0',
        className,
      )}
      {...props}>
      {/* The card is as wide as the window and clipped down; this keeps content inside the visible part */}
      {/* Also the size container: fluid type (`cqi`) scales to the visible card, not the window */}
      <div className="@container px-(--expandable-inset)">{children}</div>
    </ExpandableListPrimitive.Panel>
  )
}

/** Foreground that fades in once the card has nearly opened */
function ExpandableListBody(
  props: ComponentProps<typeof ExpandableListPrimitive.Content>,
) {
  return (
    <ExpandableListPrimitive.Content
      data-slot="expandable-list-body"
      {...props}
    />
  )
}

/** Chrome that arrives after the card has opened and leaves first */
function ExpandableListReveal(
  props: ComponentProps<typeof ExpandableListPrimitive.Reveal>,
) {
  return (
    <ExpandableListPrimitive.Reveal
      data-slot="expandable-list-reveal"
      {...props}
    />
  )
}

/** Stays pinned to the top corner of the card while its content scrolls */
function ExpandableListClose({
  className,
  children,
  ...props
}: ComponentProps<typeof ExpandableListPrimitive.Close>) {
  return (
    <div className="pointer-events-none sticky top-0 z-10 flex h-0 justify-end">
      <ExpandableListPrimitive.Reveal asChild>
        <ExpandableListPrimitive.Close
          data-slot="expandable-list-close"
          className={cn(
            'pointer-events-auto m-4 h-fit cursor-pointer rounded-full',
            'text-label-secondary transition-colors hover:text-label',
            'outline-none focus-visible:ring-2 focus-visible:ring-cyan',
            className,
          )}
          {...props}>
          {children ?? <XCircleIcon weight="fill" className="text-[2rem]" />}
        </ExpandableListPrimitive.Close>
      </ExpandableListPrimitive.Reveal>
    </div>
  )
}

type ExpandableListNavProps = ComponentProps<
  typeof ExpandableListPrimitive.Next
> & {
  side: 'prev' | 'next'
}

/** Covers the gutter beside the open card; hovering it peeks the neighbor */
function ExpandableListNav({
  side,
  className,
  ...props
}: ExpandableListNavProps) {
  const Nav =
    side === 'prev'
      ? ExpandableListPrimitive.Prev
      : ExpandableListPrimitive.Next
  const Icon = side === 'prev' ? CaretLeftIcon : CaretRightIcon

  return (
    <Nav
      data-slot="expandable-list-nav"
      className={cn(
        'group fixed inset-y-0 z-[51] hidden w-[calc((100vw_-_var(--expandable-panel-width))/2)] cursor-pointer items-center outline-none lg:flex',
        side === 'prev'
          ? 'left-0 justify-end pr-6'
          : 'right-0 justify-start pl-6',
        'transition-opacity duration-200',
        'disabled:pointer-events-none disabled:opacity-0',
        'data-[status=closing]:opacity-0 data-[status=opening]:opacity-0',
        className,
      )}
      {...props}>
      <Icon
        weight="bold"
        className="text-title-1 text-white/60 transition-colors duration-200 group-hover:text-white group-focus-visible:text-white"
      />
    </Nav>
  )
}

export {
  ExpandableList,
  ExpandableListBody,
  ExpandableListClose,
  ExpandableListContent,
  ExpandableListNav,
  ExpandableListPanel,
  ExpandableListReveal,
  ExpandableListShared,
  ExpandableListTrigger,
}
