import { fonts, SocialCard } from '@/utils/og'
import { ImageResponse } from 'next/og'

export const alt = 'Gilson Nunes, Design Engineer'
export const size = { width: 1200, height: 630 }
export const contentType = 'image/png'

export default function Image() {
  return new ImageResponse(
    <SocialCard title="Gilson Nunes" subtitle="Design Engineer" />,
    { ...size, fonts },
  )
}
