'use client'

import { sortedClients } from '@/data/clients'
import {
  ExpandableList,
  ExpandableListBody,
  ExpandableListClose,
  ExpandableListContent,
  ExpandableListPanel,
  ExpandableListTrigger,
} from '@/components/ui/expandable-list'
import { cn } from '@/utils/cn'
import { ProjectArticle } from './project-article'
import { ProjectCover } from './project-cover'
import { ProjectGrid } from './project-grid'

const items = [4, 2, 2, 2, 4, 5, 2, 5, 2, 4, 2, 2, 2, 3, 3, 4, 1, 1, 4, 2, 2, 2]

const cards = items.map((level, i) => {
  return {
    level,
    client: sortedClients[i % sortedClients.length],
  }
})

export function Project() {
  return (
    <ExpandableList count={cards.length}>
      <ProjectGrid className="relative container mx-auto">
        {cards.map(({ client, level }, i) => (
          <div
            key={client.slug}
            className={cn(
              getLevelBase(level),
              getLevelMd(level),
              getLevelLg(level),
              'relative grid min-w-0',
            )}>
            {/* A real link: modified clicks open the standalone page */}
            <ExpandableListTrigger index={i} asChild>
              <a
                href={`/works/${client.slug}`}
                aria-label={client.name}
                className="squircle-xl relative select-none">
                <ProjectCover
                  client={client}
                  className="border-separator squircle-xl absolute inset-0 border"
                />
              </a>
            </ExpandableListTrigger>
          </div>
        ))}
      </ProjectGrid>
      <ExpandableListContent label="Project details">
        {cards.map(({ client }, i) => (
          <ExpandableListPanel
            key={client.slug}
            index={i}
            aria-label={client.name}>
            <ExpandableListClose />
            <ProjectCover
              client={client}
              isOpen
              className="h-80 xl:h-[30rem]"
            />
            <ExpandableListBody className="px-5 pt-8 pb-32 md:px-10 md:pt-12">
              <article className="prose mx-auto">
                <ProjectArticle client={client} />
              </article>
            </ExpandableListBody>
          </ExpandableListPanel>
        ))}
      </ExpandableListContent>
    </ExpandableList>
  )
}

function getLevelBase(level: number) {
  switch (level) {
    case 1:
      return 'col-[span_1] row-[span_1]'
    case 2:
      return 'col-[span_2] row-[span_1]'
    case 3:
      return 'col-[span_2] row-[span_2]'
    case 4:
      return 'col-[span_3] row-[span_2]'
    case 5:
      return 'col-[span_3] row-[span_3]'
  }
}

function getLevelMd(level: number) {
  switch (level) {
    case 1:
      return 'md:col-[span_2] md:row-[span_1]'
    case 2:
      return 'md:col-[span_4] md:row-[span_1]'
    case 3:
      return 'md:col-[span_4] md:row-[span_2]'
    case 4:
      return 'md:col-[span_4] md:row-[span_3]'
    case 5:
      return 'md:col-[span_6] md:row-[span_3]'
  }
}

function getLevelLg(level: number) {
  switch (level) {
    case 1:
      return 'lg:col-span-1 lg:row-[span_2]'
    case 2:
      return 'lg:col-span-2 lg:row-[span_2]'
    case 3:
      return 'lg:col-span-2 lg:row-[span_3]'
    case 4:
      return 'lg:col-span-2 lg:row-[span_4]'
    case 5:
      return 'lg:col-span-2 lg:row-[span_5]'
  }
}
