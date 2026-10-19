import { fonts, Monogram } from '@/utils/og'
import { ImageResponse } from 'next/og'

export const size = { width: 32, height: 32 }
export const contentType = 'image/png'

export default function Icon() {
  return new ImageResponse(<Monogram size={32} radius={8} />, {
    ...size,
    fonts,
  })
}
