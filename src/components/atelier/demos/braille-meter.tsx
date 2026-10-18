'use client'

import {
  ArrowCounterClockwiseIcon,
  CheckIcon,
  CopyIcon,
} from '@/components/icon'
import { cn } from '@/utils/cn'
import { haptic } from '@/utils/haptics'
import * as RadixSlider from '@radix-ui/react-slider'
import { useReducedMotion } from 'motion/react'
import {
  type CSSProperties,
  type ReactNode,
  useEffect,
  useRef,
  useState,
} from 'react'
import {
  cell,
  DOTS_PER_CELL,
  meterGlyphs,
  meterSteps,
  type MeterTone,
  rateTone,
  SPINNER_FRAMES,
} from './braille-meter-cells'

/**
 * One braille font for every cell, so the blank cell and the full one share
 * an advance (Apple Braille: all 256 cells at 0.68 em); the site's sans and
 * mono stacks have no braille of their own
 */
const GLYPH_FONT: CSSProperties = {
  fontFamily:
    '"Apple Braille", "Segoe UI Symbol", "Noto Sans Symbols 2", "DejaVu Sans", monospace',
}
/** Milliseconds per spinner frame */
const SPIN_MS = 80
/** How long the upload spins before it knows the file size */
const SIZING_MS = 1100
/** Milliseconds between progress reports from the simulated upload */
const TICK_MS = 120
/** Megabytes per tick: the rate drifts inside this band, with the odd stall */
const RATE = { min: 16, max: 56, start: 30, drift: 12, stall: 0.06 }

const TONE: Record<MeterTone, string> = {
  primary: 'text-label',
  warning: 'text-orange',
  critical: 'text-red',
}

type MeterProps = {
  /** 0–1 */
  value: number
  /** Eight dots each; 10 cells give 80 steps */
  cells?: number
  tone?: MeterTone
  /** `meter` for a static share or rate, `progressbar` for work under way */
  role?: 'progressbar' | 'meter'
  label: string
  valueText?: string
  className?: string
}

/** Progress drawn in braille: pure text, so it copies into a terminal as is */
export function BrailleMeter({
  value,
  cells = 10,
  tone = 'primary',
  role = 'progressbar',
  label,
  valueText,
  className,
}: MeterProps) {
  const percent = Math.floor(Math.min(Math.max(value, 0), 1) * 100)
  const glyphs = meterGlyphs(meterSteps(value, cells), cells)

  return (
    <span
      role={role}
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={percent}
      aria-valuetext={valueText ?? `${percent}%`}
      className={cn('inline-flex', className)}>
      <Cells>
        {/* The empty dots, behind; left out of a copy so only the reading pastes */}
        <span className="text-fill col-start-1 row-start-1 select-none">
          {cell(DOTS_PER_CELL).repeat(cells)}
        </span>
        {/* No transition: dots step on the same frame the value changes */}
        <span className={cn('col-start-1 row-start-1', TONE[tone])}>
          {glyphs}
        </span>
      </Cells>
    </span>
  )
}

/** The indeterminate state, one spinning cell; padded to `cells` so a meter can take its place */
export function BrailleLoader({
  label,
  cells = 1,
  className,
}: {
  label: string
  cells?: number
  className?: string
}) {
  const reduce = useReducedMotion()
  const [frame, setFrame] = useState(0)

  useEffect(() => {
    if (reduce) return
    const id = setInterval(
      () => setFrame((f) => (f + 1) % SPINNER_FRAMES.length),
      SPIN_MS,
    )
    return () => clearInterval(id)
  }, [reduce])

  return (
    <span role="status" className={cn('inline-flex', className)}>
      <Cells>
        <span className="col-start-1 row-start-1">
          {/* Paused on the first frame under reduced motion */}
          {SPINNER_FRAMES[reduce ? 0 : frame]}
          {cell(0).repeat(cells - 1)}
        </span>
      </Cells>
      <span className="sr-only">{label}</span>
    </span>
  )
}

function Cells({ children }: { children: ReactNode }) {
  return (
    <span
      aria-hidden
      className="inline-grid leading-none tracking-normal whitespace-pre"
      style={GLYPH_FONT}>
      {children}
    </span>
  )
}

/** An upload, a table of rates and a slider, all drawn in braille cells */
export function BrailleMeterDemo() {
  const [run, setRun] = useState(0)

  return (
    <div className="grid w-full gap-8">
      <Section title="Original Point Cloud">
        {/* A new key restarts the upload from scratch */}
        <Upload key={run} onReplay={() => setRun((r) => r + 1)} />
      </Section>
      <Section title="Verification by location">
        <Locations />
      </Section>
      <Section title="Resolution">
        <Resolution />
      </Section>
    </div>
  )
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="grid gap-3">
      <h3 className="text-subhead text-label-secondary">{title}</h3>
      {children}
    </section>
  )
}

const FILE = { name: 'Level 2 scan.e57', megabytes: 2800 }

function Upload({ onReplay }: { onReplay: () => void }) {
  // Unknown size spins; the moment it is known, the spinner becomes the meter
  const [sized, setSized] = useState(false)
  const [loaded, setLoaded] = useState(0)

  useEffect(() => {
    let sent = 0
    let rate = RATE.start
    let tick: ReturnType<typeof setInterval> | undefined
    const sizing = setTimeout(() => {
      setSized(true)
      tick = setInterval(() => {
        // A random walk reads like a real connection: never steady, never jumpy
        rate += (Math.random() - 0.5) * RATE.drift
        rate = Math.min(Math.max(rate, RATE.min), RATE.max)
        const chunk = Math.random() < RATE.stall ? rate * 0.1 : rate
        sent = Math.min(sent + chunk, FILE.megabytes)
        setLoaded(sent)
        if (sent === FILE.megabytes) clearInterval(tick)
      }, TICK_MS)
    }, SIZING_MS)
    return () => {
      clearTimeout(sizing)
      clearInterval(tick)
    }
  }, [])

  const done = loaded === FILE.megabytes
  const fraction = loaded / FILE.megabytes
  const percent = Math.floor(fraction * 100)
  const reading = `${formatGB(loaded)} of ${formatGB(FILE.megabytes)} · ${percent}% complete`

  return (
    <div className="grid gap-2">
      <div className="flex items-center justify-between gap-3">
        <span className="text-subhead truncate font-medium">{FILE.name}</span>
        <button
          type="button"
          onClick={() => {
            haptic()
            onReplay()
          }}
          className="text-footnote text-label-secondary hover:text-label bg-fill-tertiary focus-visible:ring-teal flex shrink-0 items-center gap-1.5 rounded-full px-3 py-1 outline-none focus-visible:ring-2">
          <ArrowCounterClockwiseIcon aria-hidden weight="bold" />
          Replay
        </button>
      </div>
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
        {sized ? (
          <BrailleMeter
            value={fraction}
            label={`Uploading ${FILE.name}`}
            valueText={reading}
            className="text-title-3"
          />
        ) : (
          <BrailleLoader
            label="Checking file size"
            cells={10}
            className="text-title-3"
          />
        )}
        <span
          aria-hidden
          className="text-footnote text-label-secondary tabular-nums">
          {!sized
            ? 'Checking file size'
            : done
              ? `All ${formatGB(FILE.megabytes)} uploaded`
              : reading}
        </span>
      </div>
    </div>
  )
}

/** Floors, so "2.8 GB of 2.8 GB" only shows once it is all there */
function formatGB(megabytes: number) {
  return `${(Math.floor(megabytes / 100) / 10).toFixed(1)} GB`
}

type Location = {
  name: string
  area: number
  /** Share of levels checked against the scan; high is good */
  verified: number
}

const LOCATIONS: Location[] = [
  { name: '140 Broadway', area: 21870, verified: 0.96 },
  { name: 'Harbour Point', area: 48200, verified: 0.71 },
  { name: 'Riverside Depot', area: 12400, verified: 0.38 },
  { name: 'North Campus', area: 64500, verified: 0.83 },
]

const PORTFOLIO_AREA = LOCATIONS.reduce((sum, l) => sum + l.area, 0)

function Locations() {
  return (
    <table className="text-footnote w-full tabular-nums">
      <caption className="text-footnote text-label-secondary mb-2 text-left">
        {LOCATIONS.length} locations · {PORTFOLIO_AREA.toLocaleString('en-US')}{' '}
        sq ft
      </caption>
      <thead className="text-label-secondary">
        <tr>
          <th scope="col" className="pb-2 text-left font-normal">
            Location
          </th>
          <th scope="col" className="pb-2 text-left font-normal">
            Share of area
          </th>
          <th scope="col" className="pb-2 text-left font-normal">
            Verified
          </th>
        </tr>
      </thead>
      <tbody>
        {LOCATIONS.map((location) => {
          const share = location.area / PORTFOLIO_AREA
          return (
            <tr key={location.name} className="border-separator border-t">
              <th scope="row" className="py-2 pr-3 text-left font-medium">
                {location.name}
              </th>
              <td className="py-2 pr-3">
                {/* A plain share has no good or bad, so it stays primary */}
                <Rate value={share} label={`${location.name} share of area`} />
              </td>
              <td className="py-2">
                <Rate
                  value={location.verified}
                  tone={rateTone(location.verified)}
                  label={`${location.name} levels verified`}
                />
              </td>
            </tr>
          )
        })}
      </tbody>
    </table>
  )
}

function Rate({
  value,
  tone,
  label,
}: {
  value: number
  tone?: MeterTone
  label: string
}) {
  return (
    <span className="flex items-center gap-2 whitespace-nowrap">
      <BrailleMeter
        role="meter"
        value={value}
        cells={5}
        tone={tone}
        label={label}
        className="text-footnote sm:text-subhead"
      />
      <span aria-hidden className="min-w-[4ch] text-right">
        {Math.floor(value * 100)}%
      </span>
    </span>
  )
}

const RESOLUTION_CELLS = 10
const RESOLUTION_STEPS = RESOLUTION_CELLS * DOTS_PER_CELL

/** One slider, one meter: every one of the 80 steps is a dot */
function Resolution() {
  const [steps, setSteps] = useState(33)
  const [copied, setCopied] = useState(false)
  const slider = useRef<HTMLSpanElement>(null)

  // The sheet listens for touches to page and dismiss; a drag must not reach it
  useEffect(() => {
    const el = slider.current
    const stop = (e: TouchEvent) => e.stopPropagation()
    el?.addEventListener('touchstart', stop, { passive: true })
    return () => el?.removeEventListener('touchstart', stop)
  }, [])

  // Reset the "Copied" label a moment after a copy
  useEffect(() => {
    if (!copied) return
    const id = setTimeout(() => setCopied(false), 1500)
    return () => clearTimeout(id)
  }, [copied])

  const percent = Math.floor((steps / RESOLUTION_STEPS) * 100)

  async function copy() {
    const text = `${meterGlyphs(steps, RESOLUTION_CELLS)} ${percent}%`
    try {
      await navigator.clipboard.writeText(text)
      haptic()
      setCopied(true)
    } catch {
      // Clipboard blocked: the meter is still selectable text
    }
  }

  return (
    <div className="grid gap-4">
      <div className="flex items-center justify-between gap-3">
        <BrailleMeter
          value={steps / RESOLUTION_STEPS}
          cells={RESOLUTION_CELLS}
          label="Braille meter"
          valueText={`${steps} of ${RESOLUTION_STEPS} dots`}
          className="text-title-1 sm:text-large-title"
        />
        <button
          type="button"
          onClick={copy}
          className="text-footnote text-label-secondary hover:text-label bg-fill-tertiary focus-visible:ring-teal flex shrink-0 items-center gap-1.5 rounded-full px-3 py-1 outline-none focus-visible:ring-2">
          {copied ? (
            <CheckIcon aria-hidden weight="bold" />
          ) : (
            <CopyIcon aria-hidden weight="bold" />
          )}
          {copied ? 'Copied' : 'Copy'}
        </button>
      </div>
      <RadixSlider.Root
        ref={slider}
        value={[steps]}
        min={0}
        max={RESOLUTION_STEPS}
        step={1}
        onValueChange={([next]) => {
          // A light tick each time a cell fills or empties
          if (
            Math.floor(next / DOTS_PER_CELL) !==
            Math.floor(steps / DOTS_PER_CELL)
          )
            haptic(8)
          setSteps(next)
        }}
        className="relative flex h-6 w-full cursor-pointer touch-none items-center select-none">
        <RadixSlider.Track className="bg-fill relative h-1.5 grow overflow-hidden rounded-full">
          <RadixSlider.Range className="bg-label absolute h-full" />
        </RadixSlider.Track>
        <RadixSlider.Thumb
          aria-label="Dots"
          aria-valuetext={`${steps} of ${RESOLUTION_STEPS} dots`}
          className="focus-visible:ring-teal block size-5 rounded-full bg-white shadow-[0_0_0_0.5px_rgb(0_0_0/0.12),0_2px_6px_rgb(0_0_0/0.2)] outline-none focus-visible:ring-2"
        />
      </RadixSlider.Root>
      <p className="text-footnote text-label-secondary tabular-nums">
        {steps} of {RESOLUTION_STEPS} dots · {percent}%
      </p>
    </div>
  )
}
