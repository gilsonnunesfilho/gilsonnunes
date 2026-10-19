'use client'

import {
  ExpandableList,
  ExpandableListBody,
  ExpandableListClose,
  ExpandableListContent,
  ExpandableListPanel,
  ExpandableListShared,
  ExpandableListTrigger,
} from '@/components/ui/expandable-list'
import { ExperimentColor, experimentPanelColor } from '@/data/experiments'
import { cn } from '@/utils/cn'
import { CSSProperties } from 'react'

type Book = {
  slug: string
  title: string
  author: string
  year: number
  pages: number
  genre: string
  color: ExperimentColor
  blurb: string
}

/** Public-domain classics, so the shelf never goes stale */
const BOOKS: Book[] = [
  {
    slug: 'frankenstein',
    title: 'Frankenstein',
    author: 'Mary Shelley',
    year: 1818,
    pages: 280,
    genre: 'Gothic',
    color: 'green',
    blurb:
      'A young scientist builds a living being out of the dead, then runs from what he made. Left alone, the creature teaches itself to read, to speak and to want, and comes looking for the one person who owes it an answer.',
  },
  {
    slug: 'moby-dick',
    title: 'Moby-Dick',
    author: 'Herman Melville',
    year: 1851,
    pages: 635,
    genre: 'Adventure',
    color: 'blue',
    blurb:
      'Ishmael signs on to the whaler Pequod and finds its captain has one purpose: to hunt down the white whale that took his leg. Part sea story, part encyclopedia of whaling, all of it heading for the same open water.',
  },
  {
    slug: 'pride-and-prejudice',
    title: 'Pride and Prejudice',
    author: 'Jane Austen',
    year: 1813,
    pages: 432,
    genre: 'Romance',
    color: 'pink',
    blurb:
      'Elizabeth Bennet is quick to judge and Mr Darcy is slow to explain himself. Over balls, letters and a few badly timed proposals, both have to admit they were wrong about the other.',
  },
  {
    slug: 'the-time-machine',
    title: 'The Time Machine',
    author: 'H. G. Wells',
    year: 1895,
    pages: 118,
    genre: 'Science Fiction',
    color: 'orange',
    blurb:
      'A Victorian inventor rides his machine to the year 802,701 and finds humanity split in two: the gentle Eloi in the sunlight and the Morlocks below. Getting there was easy. Getting home is not.',
  },
  {
    slug: 'alice',
    title: 'Alice’s Adventures in Wonderland',
    author: 'Lewis Carroll',
    year: 1865,
    pages: 192,
    genre: 'Fantasy',
    color: 'purple',
    blurb:
      'Alice follows a white rabbit down a hole into a world where size is negotiable, cats vanish and the Queen wants everyone’s head. Nothing makes sense, and everyone insists it does.',
  },
]

/**
 * A store shelf inside the sheet: each book opens on top of it, and its
 * sheet is a dead end, so the only way on is to close it and come back
 */
export function BookShelf() {
  return (
    <ExpandableList count={BOOKS.length}>
      {/* Scrolls sideways on phones, like a store shelf; five fit side by side from `sm` */}
      <ul className="grid snap-x snap-mandatory scrollbar-none auto-cols-28 grid-flow-col gap-4 overflow-x-auto overscroll-x-contain px-4 sm:grid-flow-row sm:grid-cols-5 sm:overflow-visible md:px-8">
        {BOOKS.map((book, i) => (
          <li key={book.slug} className="snap-start scroll-ms-4">
            <ExpandableListTrigger index={i} asChild>
              <button
                type="button"
                aria-label={`${book.title} by ${book.author}`}
                className="group grid w-full gap-2 rounded-md text-start">
                <ExpandableListShared name="cover">
                  <BookCover
                    book={book}
                    className="transition-transform duration-150 ease-out group-active:scale-[0.97]"
                  />
                </ExpandableListShared>
                <span className="grid">
                  <span className="text-footnote truncate font-medium">
                    {book.title}
                  </span>
                  <span className="text-footnote text-label-secondary truncate">
                    {book.author}
                  </span>
                </span>
              </button>
            </ExpandableListTrigger>
          </li>
        ))}
      </ul>

      <ExpandableListContent label="Book details">
        {BOOKS.map((book, i) => (
          <ExpandableListPanel
            key={book.slug}
            index={i}
            aria-label={book.title}
            className="bg-(--panel) text-white"
            style={
              { '--panel': experimentPanelColor(book.color) } as CSSProperties
            }>
            <ExpandableListClose className="text-white/70 hover:text-white" />
            <BookSheet book={book} />
          </ExpandableListPanel>
        ))}
      </ExpandableListContent>
    </ExpandableList>
  )
}

function BookSheet({ book }: { book: Book }) {
  return (
    <div className="mx-auto max-w-xl px-6 pt-16 pb-32 text-center">
      <ExpandableListShared name="cover" className="mx-auto w-[min(50%,12rem)]">
        <BookCover book={book} />
      </ExpandableListShared>
      <ExpandableListBody>
        <h3 className="text-title-2 mt-8 font-semibold tracking-tight text-balance">
          {book.title}
        </h3>
        <p className="text-body mt-1 text-white/70">{book.author}</p>

        <dl className="mt-8 grid grid-cols-3 border-y border-white/15 py-4">
          <BookFact label="Genre" value={book.genre} />
          <BookFact label="Published" value={book.year} />
          <BookFact label="Length" value={`${book.pages} pages`} />
        </dl>

        <p className="text-body mt-8 text-start text-pretty text-white/80">
          {book.blurb}
        </p>
      </ExpandableListBody>
    </div>
  )
}

function BookFact({ label, value }: { label: string; value: string | number }) {
  return (
    <div className="px-2 not-first:border-s not-first:border-white/15">
      <dt className="text-footnote text-white/60">{label}</dt>
      <dd className="text-subhead mt-0.5 font-medium">{value}</dd>
    </div>
  )
}

/** Typeset cover; the spine shadow on the left reads as a bound book */
function BookCover({ book, className }: { book: Book; className?: string }) {
  return (
    <div
      aria-hidden
      className={cn(
        'gradient-(color:--cover) @container relative flex aspect-2/3 flex-col justify-between overflow-hidden rounded-[3%/2%] p-[10%] text-white select-none',
        'shadow-[0_1px_2px_rgb(0_0_0/0.2),0_10px_24px_-8px_rgb(0_0_0/0.4)]',
        className,
      )}
      style={{ '--cover': `var(--color-${book.color})` } as CSSProperties}>
      <div className="absolute inset-y-0 left-0 w-[6%] bg-linear-to-r from-black/25 to-white/10" />
      <span className="text-[11cqi] leading-[1.05] font-semibold tracking-tight text-balance">
        {book.title}
      </span>
      <span className="text-[7cqi] font-medium tracking-wide text-white/80 uppercase">
        {book.author}
      </span>
    </div>
  )
}
