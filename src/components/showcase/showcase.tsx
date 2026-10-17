'use client'

import { Content } from './showcase-content'
import { Intro } from './showcase-intro'
import { Nav } from './showcase-nav'
import { Root } from './showcase-root'
import { ScrollArea } from './showcase-scroll-area'
import { Viewport } from './showcase-viewport'

import { Client, clientSchema } from '@/data/clients'
import { ProjectArticle } from '@/components/project/project-article'
import Link from 'next/link'
import { sortedClients } from '../tiles-grid'

type Props = {
  client: Client
  isOpen?: boolean
  isStandalone?: boolean
  onSettled?: () => void
  /** Takes over the prev/next links, e.g. to slide the dialog carousel */
  onNavigate?: (direction: -1 | 1) => void
}

export function Showcase({
  client,
  isOpen,
  isStandalone,
  onSettled,
  onNavigate,
}: Props) {
  const clientIndex = sortedClients.findIndex((c) => c.slug === client.slug)
  const prevClient = clientSchema.parse(
    sortedClients[
      clientIndex === 0 ? sortedClients.length - 1 : clientIndex - 1
    ],
  )
  const nextClient = clientSchema.parse(
    sortedClients[(clientIndex + 1) % sortedClients.length],
  )

  return (
    <Root
      client={client}
      isOpen={isOpen}
      isStandalone={isStandalone}
      onSettled={onSettled}>
      <ScrollArea>
        <Viewport>
          <Intro client={client} isOpen={isOpen} />
          {isOpen && (
            <Content>
              <ProjectArticle client={client} />
              <Nav>
                <Link
                  style={
                    {
                      '--bg-light': prevClient.themes?.light?.background,
                      '--bg-dark': prevClient.themes?.dark?.background,
                      '--fg-light': prevClient.themes?.light?.foreground,
                      '--fg-dark': prevClient.themes?.dark?.foreground,
                    } as CSSWithVars
                  }
                  className="min-w-[10rem] rounded-xl bg-neutral-200 px-5 py-4 text-center no-underline transition-colors hover:bg-(--bg-light) hover:text-(--fg-light) dark:bg-neutral-800 dark:hover:bg-(--bg-dark) dark:hover:text-(--fg-dark)"
                  scroll={false}
                  href={`/works/${prevClient.slug}`}
                  onClick={(event) => {
                    if (!onNavigate) return
                    event.preventDefault()
                    onNavigate(-1)
                  }}>
                  {prevClient.name}
                </Link>
                <Link
                  style={
                    {
                      '--bg-light': nextClient.themes?.light?.background,
                      '--bg-dark': nextClient.themes?.dark?.background,
                      '--fg-light': nextClient.themes?.light?.foreground,
                      '--fg-dark': nextClient.themes?.dark?.foreground,
                    } as CSSWithVars
                  }
                  className="min-w-[10rem] rounded-xl bg-neutral-200 px-5 py-4 text-center no-underline transition-colors hover:bg-(--bg-light) hover:text-(--fg-light) dark:bg-neutral-800 dark:hover:bg-(--bg-dark) dark:hover:text-(--fg-dark)"
                  scroll={false}
                  href={`/works/${nextClient.slug}`}
                  onClick={(event) => {
                    if (!onNavigate) return
                    event.preventDefault()
                    onNavigate(1)
                  }}>
                  {nextClient.name}
                </Link>
              </Nav>
            </Content>
          )}
        </Viewport>
      </ScrollArea>
    </Root>
  )
}
