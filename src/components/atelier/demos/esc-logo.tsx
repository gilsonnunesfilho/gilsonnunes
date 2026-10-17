'use client'

import { motion, useInView, type Variants } from 'motion/react'
import { type SVGProps, useId, useRef } from 'react'
import { letters, rays, years } from './esc-paths'

/**
 * ESC's 25th anniversary mark: letters draw in, rays pulse, tagline slides.
 * Sized in `cqw`, so it fills whatever container it sits in
 */
export function EscLogo() {
  const ref = useRef(null)
  const inView = useInView(ref)
  // The panel can mount more than once, so SVG ids must be unique
  const id = useId()
  const maskId = `${id}-rays`
  const gradientId = `${id}-background`

  return (
    <motion.div
      ref={ref}
      initial="hidden"
      animate={inView ? 'visible' : 'hidden'}
      className="grid grid-cols-[repeat(4,3.5em)] grid-rows-[repeat(3,3em)] gap-x-[0.15em] text-[5.4cqw]">
      <svg
        fill="none"
        width={688}
        height={288}
        strokeWidth={4}
        viewBox="0 0 688 288"
        aria-hidden
        className="col-[2/4] row-[2/3] h-full w-full fill-current stroke-current">
        <g className="text-white/10">
          {letters.map((d) => (
            <path key={d} fill="currentColor" d={d} />
          ))}
        </g>
        <motion.g variants={variants.logotype}>
          {letters.map((d) => (
            <motion.path key={d} variants={variants.letter} d={d} />
          ))}
        </motion.g>
      </svg>

      <svg
        width={441}
        height={864}
        viewBox="0 0 441 864"
        fill="none"
        strokeLinecap="round"
        strokeWidth={4}
        strokeLinejoin="round"
        aria-hidden
        className="col-[1/3] row-[1/-1] -ml-[0.3em] h-full w-full stroke-white">
        <mask
          id={maskId}
          mask-type="alpha"
          maskUnits="userSpaceOnUse"
          x="1"
          y="0"
          width="441"
          height="865">
          <motion.g variants={variants.icon}>
            {rays.map((d) => (
              <motion.path key={d} variants={variants.ray} d={d} />
            ))}
          </motion.g>
        </mask>
        <g mask={`url(#${maskId})`}>
          <rect x="1" width="438" height="864" fill={`url(#${gradientId})`} />
        </g>
        <defs>
          <radialGradient
            id={gradientId}
            cx="0"
            cy="0"
            r="1"
            gradientUnits="userSpaceOnUse"
            gradientTransform="translate(439 432) rotate(-180) scale(438)">
            <stop offset="0.5" stopColor="#A5C73D" />
            <stop offset="1" stopColor="#01919D" />
          </radialGradient>
        </defs>
      </svg>

      <motion.p
        variants={variants.tagline}
        aria-hidden
        className="col-[3/4] row-[3/3] mt-auto w-max text-[0.625em] leading-tight antialiased">
        <motion.span variants={variants.line} className="block">
          <span className="uppercase">soluções</span>
        </motion.span>
        <motion.span variants={variants.line} className="block">
          de <span className="uppercase">engenharia</span>
        </motion.span>
        <motion.span variants={variants.line} className="block">
          para o setor <span className="uppercase">elétrico</span>
        </motion.span>
      </motion.p>

      <div className="relative col-[4/5] row-[2/3] flex">
        <motion.div
          variants={variants.separator}
          className="absolute -inset-y-[0.5em] left-0 w-px shrink-0 origin-center bg-white/30"
        />
        <Years />
      </div>
    </motion.div>
  )
}

function Years(props: SVGProps<SVGSVGElement>) {
  return (
    <svg
      fill="none"
      viewBox="0 0 240 240"
      aria-hidden
      className="ml-auto h-full fill-current stroke-current"
      {...props}>
      {/* Inherits hidden/visible from the parent motion.div */}
      <motion.g variants={variants.years}>
        {years.map((d) => (
          <motion.path key={d} variants={variants.letter} d={d} />
        ))}
      </motion.g>
    </svg>
  )
}

const variants = {
  logotype: {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: { duration: 0.1, staggerChildren: 0.4 },
    },
  },
  letter: {
    hidden: {
      pathLength: 0,
      strokeWidth: 4,
      fill: 'rgba(255, 255, 255, 0)',
    },
    visible: {
      pathLength: 3,
      strokeWidth: 0,
      fill: 'rgba(255, 255, 255, 1)',
      transition: { duration: 1.2, ease: [1, 0, 0.8, 1] },
    },
  },
  icon: {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        duration: 0.1,
        staggerChildren: 0.1,
        staggerDirection: -1,
        delayChildren: 2,
      },
    },
  },
  ray: {
    hidden: {
      opacity: 0,
      pathLength: 0,
      fill: 'rgba(255, 255, 255, 0)',
    },
    visible: {
      opacity: 1,
      pathLength: 2,
      fill: 'rgba(255, 255, 255, 1)',
      transition: {
        duration: 1.2,
        ease: [1, 0, 0.8, 1],
        repeat: Infinity,
        repeatDelay: -0.2,
        repeatType: 'reverse',
        opacity: { duration: 1 },
      },
    },
  },
  tagline: {
    visible: {
      transition: { staggerChildren: 0.4, delayChildren: 0.4 },
    },
  },
  line: {
    hidden: {
      x: 24,
      clipPath: 'inset(0% 100% 0% 0%)',
      opacity: 0.001,
    },
    visible: {
      x: 0,
      clipPath: 'inset(0% 0% 0% 0%)',
      opacity: 1,
      transition: { duration: 1.2 },
    },
  },
  years: {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: { delayChildren: 2, duration: 0.05, staggerChildren: 0.1 },
    },
  },
  separator: {
    hidden: { scaleY: 0, opacity: 0 },
    visible: {
      scaleY: 1,
      opacity: 1,
      transition: {
        opacity: { delay: 2.2, duration: 0.3 },
        scaleY: { delay: 2, duration: 1.5 },
      },
    },
  },
} satisfies Record<string, Variants>
