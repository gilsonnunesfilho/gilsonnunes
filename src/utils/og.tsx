import { readFile } from 'node:fs/promises'
import { join } from 'node:path'

/** Shared pieces for the generated icons and social images (next/og) */

const fontsDir = join(process.cwd(), 'assets/fonts')

const [interRegular, interSemiBold] = await Promise.all([
  readFile(join(fontsDir, 'Inter-Regular.ttf')),
  readFile(join(fontsDir, 'Inter-SemiBold.ttf')),
])

export const fonts = [
  {
    name: 'Inter',
    data: interRegular,
    style: 'normal' as const,
    weight: 400 as const,
  },
  {
    name: 'Inter',
    data: interSemiBold,
    style: 'normal' as const,
    weight: 600 as const,
  },
]

/** iOS system colors, light appearance (see globals.css) */
const colors = {
  label: '#000',
  labelSecondary: 'rgba(60, 60, 67, 0.6)',
  labelTertiary: 'rgba(60, 60, 67, 0.3)',
  background: '#fff',
}

/** The "G" monogram: white on black, the way the site sets its label color */
export function Monogram({ size, radius }: { size: number; radius: number }) {
  return (
    <div
      style={{
        width: size,
        height: size,
        borderRadius: radius,
        background: colors.label,
        color: colors.background,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        fontFamily: 'Inter',
        fontWeight: 600,
        fontSize: size * 0.72,
        letterSpacing: '-0.04em',
        lineHeight: 1,
      }}>
      G
    </div>
  )
}

/** 1200×630 card: monogram and domain on top, title and subtitle below */
export function SocialCard({
  eyebrow,
  title,
  subtitle,
}: {
  eyebrow?: string
  title: string
  subtitle: string
}) {
  return (
    <div
      style={{
        width: '100%',
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        padding: 88,
        background: colors.background,
        fontFamily: 'Inter',
        color: colors.label,
      }}>
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
        }}>
        <Monogram size={72} radius={18} />
        <div
          style={{
            fontSize: 28,
            color: colors.labelTertiary,
            letterSpacing: '-0.01em',
          }}>
          gilsonnunes.com
        </div>
      </div>
      <div style={{ display: 'flex', flexDirection: 'column' }}>
        {eyebrow && (
          <div
            style={{
              fontSize: 32,
              fontWeight: 600,
              color: colors.labelSecondary,
              letterSpacing: '-0.01em',
              marginBottom: 16,
            }}>
            {eyebrow}
          </div>
        )}
        <div
          style={{
            fontSize: 96,
            fontWeight: 600,
            letterSpacing: '-0.035em',
            lineHeight: 1.05,
          }}>
          {title}
        </div>
        <div
          style={{
            fontSize: 44,
            color: colors.labelSecondary,
            letterSpacing: '-0.02em',
            lineHeight: 1.25,
            marginTop: 20,
            maxWidth: 900,
          }}>
          {subtitle}
        </div>
      </div>
    </div>
  )
}
