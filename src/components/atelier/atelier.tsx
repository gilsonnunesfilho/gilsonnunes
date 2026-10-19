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
import {
  Experiment,
  experimentPanelColor,
  formatExperimentDate,
  liveExperiments,
} from '@/data/experiments'
import { CSSProperties } from 'react'
import { AutoFix } from './demos/auto-fix'
import { MomentumPanel } from './demos/momentum-panel'
import { AreaDial } from './demos/area-dial'
import { TourSpotlight } from './demos/tour-spotlight'
import { ScanToPlan } from './demos/scan-to-plan'
import { BrailleMeterDemo } from './demos/braille-meter'
import { FlutedGlassDemo } from './demos/fluted-glass'
import { ElasticSlider } from './demos/elastic-slider'
import { LevelStack } from './demos/level-stack'
import { MacosDock } from './demos/macos-dock'
import { BookShelf } from './demos/book-shelf'
import { StepIndicator } from './demos/step-indicator'
import { QuickAccess } from '@/components/quick-access'
import { ExperimentCover } from './experiment-cover'

/** The Atelier shelf: every experiment expands into its own sheet */
export function Atelier() {
  return (
    <ExpandableList count={liveExperiments.length}>
      <ul className="grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3 lg:grid-cols-4">
        {liveExperiments.map((experiment, i) => (
          <li
            key={experiment.slug}
            className="enter-card @container"
            // Picks up after the intro text; capped so cards further down never wait long
            style={
              {
                '--enter-delay': `${400 + Math.min(i, 7) * 60}ms`,
              } as CSSProperties
            }>
            <ExpandableListTrigger index={i} asChild>
              <button
                type="button"
                aria-label={experiment.title}
                className="group squircle-3xl grid w-full gap-3 text-start">
                <ExpandableListShared name="cover">
                  <ExperimentCover
                    experiment={experiment}
                    className="transition-transform duration-150 ease-out group-active:scale-[0.97]"
                  />
                </ExpandableListShared>
                <div className="px-5">
                  <div className="text-subhead font-medium">
                    {experiment.title}
                  </div>
                  {/* <div className="text-subhead text-label-secondary">
                    {experiment.kind}
                  </div> */}
                </div>
              </button>
            </ExpandableListTrigger>
          </li>
        ))}
      </ul>

      <ExperimentPanels items={liveExperiments} />
    </ExpandableList>
  )
}

/** One sheet per experiment; also used by the lists nested inside the sheets */
function ExperimentPanels({ items }: { items: Experiment[] }) {
  return (
    <ExpandableListContent label="Experiment details">
      {items.map((experiment, i) => (
        <ExpandableListPanel
          key={experiment.slug}
          index={i}
          aria-label={experiment.title}
          className="bg-(--panel) text-white"
          style={
            {
              '--panel': experimentPanelColor(experiment.color),
            } as CSSProperties
          }>
          <ExpandableListClose className="text-white/70 hover:text-white" />
          <ExperimentHero experiment={experiment} />
          <ExpandableListBody className="bg-background-secondary text-label -mx-(--expandable-inset) px-(--expandable-inset)">
            <ExperimentSheet experiment={experiment} />
          </ExpandableListBody>
        </ExpandableListPanel>
      ))}
    </ExpandableListContent>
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
        <p className="text-subhead font-medium tracking-wide text-white/60 uppercase">
          {experiment.kind}
        </p>
        <h2 className="text-title-1 md:text-large-title mt-2 font-semibold tracking-tight text-balance">
          {experiment.title}
        </h2>
        <p className="text-body mt-4 text-pretty text-white/80">
          {experiment.summary}
        </p>
        <div className="mt-8 flex flex-wrap items-center justify-center gap-3 md:mt-auto md:justify-start md:pt-8">
          <span className="text-subhead rounded-full bg-white px-4 py-1.5 font-semibold text-black">
            Live on this page
          </span>
          <span className="text-subhead text-white/60">
            {formatExperimentDate(experiment.date)}
          </span>
        </div>
      </div>
    </header>
  )
}

function ExperimentSheet({ experiment }: { experiment: Experiment }) {
  return (
    <div className="gutter-6 gutter-max-4xl md:gutter-12 pt-10 pb-32">
      {experiment.slug === 'auto-fix' && (
        <div className="bg-background-tertiary mb-10 overflow-hidden rounded-2xl">
          <AutoFix />
        </div>
      )}
      {experiment.slug === 'expandable-list' && (
        <div className="bg-background-tertiary mb-10 overflow-hidden rounded-2xl py-6 md:py-8">
          <BookShelf />
        </div>
      )}
      {experiment.slug === 'macos-dock' && (
        <div className="bg-background-tertiary mb-10 grid min-h-64 place-items-center overflow-hidden rounded-2xl px-4 pt-24 pb-8">
          <MacosDock />
        </div>
      )}
      {experiment.slug === 'elastic-slider' && (
        <div className="bg-background-tertiary mb-10 grid min-h-64 place-items-center rounded-2xl px-4 py-8">
          <ElasticSlider />
        </div>
      )}
      {experiment.slug === 'fluted-glass' && (
        <div className="bg-background-tertiary mb-10 overflow-hidden rounded-2xl py-8">
          <FlutedGlassDemo />
        </div>
      )}
      {experiment.slug === 'level-stack' && (
        <div className="bg-background-tertiary mb-10 overflow-hidden rounded-2xl px-4 py-6 md:px-8">
          <LevelStack />
        </div>
      )}
      {experiment.slug === 'quick-access' && (
        <div className="bg-background-tertiary mb-10 grid min-h-96 place-items-center rounded-2xl px-4 py-8">
          <QuickAccess />
        </div>
      )}
      {experiment.slug === 'braille-meter' && (
        <div className="bg-background-tertiary mb-10 overflow-hidden rounded-2xl px-4 py-6 md:px-8">
          <BrailleMeterDemo />
        </div>
      )}
      {experiment.slug === 'scan-to-plan' && (
        <div className="bg-background-tertiary mb-10 overflow-hidden rounded-2xl px-4 py-6 md:px-8">
          <ScanToPlan />
        </div>
      )}
      {experiment.slug === 'tour-spotlight' && (
        <div className="bg-background-tertiary mb-10 overflow-hidden rounded-2xl px-4 py-6 md:px-8">
          <TourSpotlight />
        </div>
      )}
      {experiment.slug === 'area-dial' && (
        <div className="bg-background-tertiary mb-10 overflow-hidden rounded-2xl px-4 py-6 md:px-8">
          <AreaDial />
        </div>
      )}
      {experiment.slug === 'momentum-panel' && (
        <div className="bg-background-tertiary mb-10 overflow-hidden rounded-2xl px-4 py-6 md:px-8">
          <MomentumPanel />
        </div>
      )}
      {experiment.slug === 'step-indicator' && (
        <div className="bg-background-tertiary mb-10 overflow-hidden rounded-2xl px-4 py-8 md:px-8 md:py-12">
          <StepIndicator />
        </div>
      )}
      <h3 className="text-title-3 font-semibold">About this experiment</h3>
      <div className="text-body text-label-secondary mt-3 max-w-[65ch] space-y-4 text-pretty">
        {experiment.body.map((paragraph) => (
          <p key={paragraph}>{paragraph}</p>
        ))}
      </div>

      <dl className="border-separator mt-8 grid grid-cols-3 gap-4 border-t pt-5">
        <div>
          <dt className="text-subhead text-label-secondary">Date</dt>
          <dd className="mt-0.5 font-medium">
            {formatExperimentDate(experiment.date)}
          </dd>
        </div>
        <div>
          <dt className="text-subhead text-label-secondary">Status</dt>
          <dd className="mt-0.5 font-medium">Live</dd>
        </div>
        <div>
          <dt className="text-subhead text-label-secondary">Built with</dt>
          <dd className="mt-0.5 font-medium">{experiment.tags.join(', ')}</dd>
        </div>
      </dl>

      <MoreFromAtelier current={experiment} />
    </div>
  )
}

/**
 * Keeps people browsing: a list of its own, so each one opens on top of
 * this sheet, and its sheets carry their own list in turn
 */
function MoreFromAtelier({ current }: { current: Experiment }) {
  const others = liveExperiments.filter((e) => e.slug !== current.slug)

  return (
    <section className="mt-12">
      <h3 className="text-title-3 font-semibold">More from the Atelier</h3>
      <ExpandableList count={others.length}>
        <ul className="bleed mt-4 grid snap-x snap-mandatory scrollbar-none auto-cols-34 grid-flow-col gap-4 overflow-x-auto overscroll-x-contain pb-2">
          {others.map((experiment, i) => (
            <li key={experiment.slug} className="@container snap-start">
              <ExpandableListTrigger index={i} asChild>
                <button
                  type="button"
                  aria-label={experiment.title}
                  className="group grid w-full gap-2 rounded-xl text-start">
                  <ExpandableListShared name="cover">
                    <ExperimentCover
                      experiment={experiment}
                      className="transition-transform duration-150 ease-out group-active:scale-[0.97]"
                    />
                  </ExpandableListShared>
                  <span className="text-subhead font-medium">
                    {experiment.title}
                  </span>
                </button>
              </ExpandableListTrigger>
            </li>
          ))}
        </ul>
        <ExperimentPanels items={others} />
      </ExpandableList>
    </section>
  )
}
