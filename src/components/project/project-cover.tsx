import * as Banners from '@/components/banners'
import { Client } from '@/data/clients'
import { cn } from '@/utils/cn'
import { ComponentProps } from 'react'

type Props = ComponentProps<'div'> & {
  client: Client
  isOpen?: boolean
}

/** The client's themed banner, used by the grid tile and the open card */
export function ProjectCover({
  client,
  isOpen,
  className,
  style,
  ...props
}: Props) {
  const Banner = client.componentName ? Banners[client.componentName] : null

  return (
    <div
      style={
        {
          '--bg-light': client.themes?.light?.background,
          '--fg-light': client.themes?.light?.foreground,
          '--bg-dark': client.themes?.dark?.background,
          '--fg-dark': client.themes?.dark?.foreground,
          ...style,
        } as CSSWithVars
      }
      className={cn(
        'relative overflow-hidden bg-neutral-100 dark:bg-neutral-800',
        client.themes?.light && 'bg-(--bg-light) text-(--fg-light)',
        client.themes?.dark && 'dark:bg-(--bg-dark) dark:text-(--fg-dark)',
        className,
      )}
      {...props}>
      {Banner && (
        <div className="absolute inset-0 grid place-content-center">
          <div className="h-full overflow-hidden">
            <Banner isOpen={isOpen} />
          </div>
        </div>
      )}
    </div>
  )
}
