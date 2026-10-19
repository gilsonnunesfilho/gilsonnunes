import { fonts, Monogram } from '@/utils/og'
import { ImageResponse } from 'next/og'

export const size = { width: 180, height: 180 }
export const contentType = 'image/png'

/** Full bleed: iOS applies its own corner mask to home screen icons */
export default function AppleIcon() {
  return new ImageResponse(<Monogram size={180} radius={0} />, {
    ...size,
    fonts,
  })
}
