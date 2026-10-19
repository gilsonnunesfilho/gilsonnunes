'use client'

import { cn } from '@/utils/cn'
import { motion, MotionConfig } from 'motion/react'
import { useState } from 'react'

const STEPS = [
  {
    title: 'Details',
    heading: 'Name the project',
    body: 'Give it a name and the site address.',
    lines: [0.8, 1, 0.55],
  },
  {
    title: 'Upload',
    heading: 'Add your files',
    body: 'Drop in scans, photos or existing drawings.',
    lines: [1, 0.7, 0.85],
  },
  {
    title: 'Scope',
    heading: 'Choose deliverables',
    body: 'Pick what you need and how detailed it should be.',
    lines: [0.65, 0.9, 0.75],
  },
  {
    title: 'Review',
    heading: 'Check and submit',
    body: 'Make sure everything looks right before sending.',
    lines: [0.9, 0.6, 1],
  },
]

type Status = 'inactive' | 'active' | 'complete'

/** The card's own surface; the circles share it so the halo hides behind them */
const surface = 'bg-[light-dark(var(--color-white),var(--color-gray-6))]'

/** A four-step flow whose indicator fills, ticks and lights the way forward */
export function StepIndicator() {
  // 1–4 is the step in progress; one past the end means all are done
  const [current, setCurrent] = useState(1)
  // Only moving forward waits for the line to reach the next step
  const [forward, setForward] = useState(true)
  const done = current > STEPS.length
  const step = STEPS[Math.min(current, STEPS.length) - 1]

  function go(next: number) {
    setForward(next > current)
    setCurrent(next)
  }

  return (
    <MotionConfig reducedMotion="user">
      <div
        className={cn(
          'squircle-xl mx-auto w-full max-w-md text-left shadow-[0_0_0_1px_var(--color-separator)]',
          surface,
        )}>
        <ol className="flex items-center px-8 pt-8 pb-12">
          {STEPS.map(({ title }, i) => {
            const n = i + 1
            const status: Status =
              n === current ? 'active' : n > current ? 'inactive' : 'complete'
            return (
              <li
                key={title}
                className={cn('flex items-center', i > 0 && 'flex-1')}>
                {i > 0 && <Connector filled={n <= current} />}
                <Step
                  n={n}
                  title={title}
                  status={status}
                  forward={forward}
                  onSelect={() => go(n)}
                />
              </li>
            )
          })}
        </ol>

        {/* Instant, like every readout: only the indicator moves */}
        <div className="px-8">
          <h3 className="text-headline font-semibold">
            {done ? 'Project submitted' : step.heading}
          </h3>
          <p className="text-footnote text-label-secondary mt-1">
            {done ? 'We’ll email you as soon as it’s ready.' : step.body}
          </p>
          <div className={cn('mt-5 space-y-2', done && 'invisible')}>
            {step.lines.map((width, i) => (
              <div
                key={i}
                className="bg-fill-tertiary squircle-full h-3"
                style={{ width: `${width * 100}%` }}
              />
            ))}
          </div>
        </div>

        <div className="flex items-center justify-between px-8 pt-10 pb-8">
          {/* aria-disabled, not disabled, so focus isn't dropped on step 1 */}
          <button
            type="button"
            aria-disabled={current === 1}
            onClick={() => current > 1 && go(current - 1)}
            className="text-subhead text-label-secondary not-aria-disabled:hover:text-label squircle-lg -mx-3 px-3 py-1.5 font-medium aria-disabled:opacity-40">
            Back
          </button>
          {/* One button for Continue, Submit and Start over, so focus stays put */}
          <button
            type="button"
            onClick={() => go(done ? 1 : current + 1)}
            className="text-subhead bg-blue squircle-full px-4 py-1.5 font-semibold text-white transition-transform duration-150 ease-out active:scale-[0.97]">
            {done
              ? 'Start over'
              : current === STEPS.length
                ? 'Submit'
                : 'Continue'}
          </button>
        </div>
      </div>

      <p aria-live="polite" className="sr-only">
        {done
          ? `All ${STEPS.length} steps complete`
          : `Step ${current} of ${STEPS.length}: ${step.title}`}
      </p>
    </MotionConfig>
  )
}

function Step({
  n,
  title,
  status,
  forward,
  onSelect,
}: {
  n: number
  title: string
  status: Status
  forward: boolean
  onSelect: () => void
}) {
  const complete = status === 'complete'

  return (
    <div className="relative shrink-0">
      {/* The halo: grows out from behind once the fill has landed */}
      <motion.span
        aria-hidden
        className="bg-blue/20 absolute inset-0 rounded-full"
        initial={false}
        animate={{ scale: complete ? 1.25 : 1 }}
        transition={
          complete
            ? { type: 'tween', ease: 'circOut', duration: 0.6, delay: 0.2 }
            : { duration: 0.2 }
        }
      />
      {/* Always a button, so its colors transition instead of remounting; only finished steps go anywhere */}
      <button
        type="button"
        aria-disabled={!complete}
        aria-current={status === 'active' ? 'step' : undefined}
        aria-label={
          complete
            ? `${title}, done`
            : status === 'active'
              ? `${title}, current step`
              : title
        }
        onClick={() => complete && onSelect()}
        className={cn(
          'text-subhead relative grid size-10 place-items-center rounded-full border-2 font-semibold tabular-nums transition-[background-color,border-color,color] duration-200 aria-disabled:cursor-default',
          status === 'inactive' && [
            surface,
            'border-gray-4 text-label-tertiary',
          ],
          status === 'active' && [surface, 'border-blue text-blue'],
          // Lights up as the line arrives, not before
          status === 'active' && forward && 'delay-250',
          complete && 'border-blue bg-blue text-white',
        )}>
        {complete ? <CheckIcon /> : n}
      </button>
      {/* Instant: the label is a readout, the circle carries the motion */}
      <span
        aria-hidden
        className={cn(
          'text-caption-1 absolute top-full left-1/2 mt-2 -translate-x-1/2 font-medium whitespace-nowrap',
          status === 'inactive' ? 'text-label-tertiary' : 'text-label',
        )}>
        {title}
      </span>
    </div>
  )
}

/** The track between two steps, filling toward the next one */
function Connector({ filled }: { filled: boolean }) {
  return (
    <span
      aria-hidden
      className="bg-gray-4 mx-3 h-0.5 flex-1 overflow-hidden rounded-full">
      <motion.span
        className="bg-blue block size-full origin-left"
        initial={false}
        animate={{ scaleX: filled ? 1 : 0 }}
        transition={
          filled
            ? { duration: 0.3, delay: 0.05, ease: 'easeOut' }
            : { duration: 0.2, ease: 'easeOut' }
        }
      />
    </span>
  )
}

/** Mounts with each completion, so the tick draws itself every time */
function CheckIcon() {
  return (
    <svg
      aria-hidden
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={3}
      className="size-5">
      <motion.path
        initial={{ pathLength: 0 }}
        animate={{ pathLength: 1 }}
        transition={{
          type: 'tween',
          ease: 'easeOut',
          duration: 0.3,
          delay: 0.2,
        }}
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M5 13l4 4L19 7"
      />
    </svg>
  )
}
