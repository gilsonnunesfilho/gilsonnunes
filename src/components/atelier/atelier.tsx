'use client'

import { useExpandableList } from '@/components/expandable-list'
import {
  ExpandableList,
  ExpandableListBody,
  ExpandableListClose,
  ExpandableListContent,
  ExpandableListPanel,
  ExpandableListShared,
  ExpandableListTrigger,
} from '@/components/ui/expandable-list'
import {
  Experiment,
  experiments,
  formatExperimentDate,
} from '@/data/experiments'
import { cn } from '@/utils/cn'
import { CSSProperties } from 'react'
import { AutoFix } from './demos/auto-fix'
import { FlutedGlassDemo } from './demos/fluted-glass'
import { ElasticSlider } from './demos/elastic-slider'
import { MacosDock } from './demos/macos-dock'
import { QuickAccess } from '@/components/quick-access'
import { ExperimentCover } from './experiment-cover'

/** The Atelier shelf: every experiment expands into its own sheet */
export function Atelier() {
  return (
    <ExpandableList count={experiments.length}>
      <ul className="grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3 lg:grid-cols-5">
        {experiments.map((experiment, i) => (
          <li key={experiment.slug}>
            <ExpandableListTrigger index={i} asChild>
              <button
                type="button"
                aria-label={experiment.title}
                className="group grid w-full gap-3 rounded-xl text-start">
                <ExpandableListShared name="cover">
                  <ExperimentCover
                    experiment={experiment}
                    className="transition-transform duration-150 ease-out group-active:scale-[0.97]"
                  />
                </ExpandableListShared>
                <div>
                  <div className="text-sm font-medium">{experiment.title}</div>
                  <div className="text-sm text-neutral-500 dark:text-neutral-400">
                    {experiment.status === 'live'
                      ? experiment.kind
                      : 'Coming soon'}
                  </div>
                </div>
              </button>
            </ExpandableListTrigger>
          </li>
        ))}
      </ul>

      <ExpandableListContent label="Experiment details">
        {experiments.map((experiment, i) => (
          <ExpandableListPanel
            key={experiment.slug}
            index={i}
            aria-label={experiment.title}
            className="bg-(--panel) text-white dark:bg-(--panel)"
            style={{ '--panel': experiment.colors.panel } as CSSProperties}>
            <ExpandableListClose className="text-white/70 hover:text-white dark:text-white/70" />
            <ExperimentHero experiment={experiment} />
            <ExpandableListBody className="-mx-(--expandable-inset) bg-white px-(--expandable-inset) text-black dark:bg-black dark:text-white">
              <ExperimentSheet experiment={experiment} index={i} />
            </ExpandableListBody>
          </ExpandableListPanel>
        ))}
      </ExpandableListContent>
    </ExpandableList>
  )
}

function ExperimentHero({ experiment }: { experiment: Experiment }) {
  return (
    <header className="mx-auto grid max-w-4xl gap-8 px-6 pt-20 pb-10 text-center md:grid-cols-[minmax(10rem,16rem)_1fr] md:gap-12 md:px-12 md:text-start">
      <ExpandableListShared
        name="cover"
        className="mx-auto w-[min(56%,15rem)] md:w-full">
        <ExperimentCover experiment={experiment} />
      </ExpandableListShared>
      <div className="flex flex-col">
        <p className="text-sm font-medium tracking-wide text-white/60 uppercase">
          {experiment.kind}
        </p>
        <h2 className="mt-2 text-3xl font-semibold tracking-tight text-balance md:text-5xl">
          {experiment.title}
        </h2>
        <p className="mt-4 text-lg leading-snug text-pretty text-white/80">
          {experiment.summary}
        </p>
        <div className="mt-8 flex flex-wrap items-center justify-center gap-3 md:mt-auto md:justify-start md:pt-8">
          <span
            className={cn(
              'rounded-full px-4 py-1.5 text-sm font-semibold',
              experiment.status === 'live'
                ? 'bg-white text-black'
                : 'bg-white/15 text-white',
            )}>
            {experiment.status === 'live' ? 'Live on this page' : 'Coming soon'}
          </span>
          <span className="text-sm text-white/60">
            {formatExperimentDate(experiment.date)}
          </span>
        </div>
      </div>
    </header>
  )
}

function ExperimentSheet({
  experiment,
  index,
}: {
  experiment: Experiment
  index: number
}) {
  return (
    <div className="mx-auto max-w-4xl px-6 pt-10 pb-32 md:px-12">
      {experiment.slug === 'auto-fix' && (
        <div className="mb-10 overflow-hidden rounded-2xl bg-neutral-100 dark:bg-neutral-900">
          <AutoFix />
        </div>
      )}
      {experiment.slug === 'macos-dock' && (
        <div className="mb-10 grid min-h-64 place-items-center overflow-hidden rounded-2xl bg-neutral-100 px-4 pt-24 pb-8 dark:bg-neutral-900">
          <MacosDock />
        </div>
      )}
      {experiment.slug === 'elastic-slider' && (
        <div className="mb-10 grid min-h-64 place-items-center rounded-2xl bg-neutral-100 px-4 py-8 dark:bg-neutral-900">
          <ElasticSlider />
        </div>
      )}
      {experiment.slug === 'fluted-glass' && (
        <div className="mb-10 overflow-hidden rounded-2xl bg-neutral-100 py-8 dark:bg-neutral-900">
          <FlutedGlassDemo />
        </div>
      )}
      {experiment.slug === 'quick-access' && (
        <div className="mb-10 grid min-h-96 place-items-center rounded-2xl bg-neutral-100 px-4 py-8 dark:bg-neutral-900">
          <QuickAccess />
        </div>
      )}
      <h3 className="text-xl font-semibold">About this experiment</h3>
      <div className="mt-3 max-w-[65ch] space-y-4 text-[1.0625rem] leading-relaxed text-pretty text-neutral-600 dark:text-neutral-400">
        {experiment.body.map((paragraph) => (
          <p key={paragraph}>{paragraph}</p>
        ))}
      </div>

      <dl className="mt-8 grid grid-cols-3 gap-4 border-t border-black/10 pt-5 dark:border-white/10">
        <div>
          <dt className="text-sm text-neutral-500">Date</dt>
          <dd className="mt-0.5 font-medium">
            {formatExperimentDate(experiment.date)}
          </dd>
        </div>
        <div>
          <dt className="text-sm text-neutral-500">Status</dt>
          <dd className="mt-0.5 font-medium">
            {experiment.status === 'live' ? 'Live' : 'In progress'}
          </dd>
        </div>
        <div>
          <dt className="text-sm text-neutral-500">Built with</dt>
          <dd className="mt-0.5 font-medium">{experiment.tags.join(', ')}</dd>
        </div>
      </dl>

      <MoreFromAtelier currentIndex={index} />
    </div>
  )
}

/** Keeps people browsing: jumps the pager straight to another experiment */
function MoreFromAtelier({ currentIndex }: { currentIndex: number }) {
  const { send } = useExpandableList()

  return (
    <section className="mt-12">
      <h3 className="text-xl font-semibold">More from the Atelier</h3>
      <ul className="-mx-6 mt-4 grid [scrollbar-width:none] auto-cols-[8.5rem] grid-flow-col gap-4 overflow-x-auto px-6 pb-2 md:mx-0 md:px-0">
        {experiments.map((experiment, i) =>
          i === currentIndex ? null : (
            <li key={experiment.slug}>
              <button
                type="button"
                onClick={() => send({ type: 'SELECT', index: i })}
                className="grid w-full cursor-pointer gap-2 rounded-xl text-start outline-none focus-visible:ring-2 focus-visible:ring-cyan-600">
                <ExperimentCover experiment={experiment} />
                <span className="text-sm leading-tight font-medium">
                  {experiment.title}
                </span>
              </button>
            </li>
          ),
        )}
      </ul>
    </section>
  )
}
