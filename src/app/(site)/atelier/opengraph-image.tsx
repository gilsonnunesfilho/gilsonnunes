import { fonts, SocialCard } from '@/utils/og'
import { ImageResponse } from 'next/og'

export const alt =
  'Atelier by Gilson Nunes: experiments in interaction, motion and interface craft'
export const size = { width: 1200, height: 630 }
export const contentType = 'image/png'

export default function Image() {
  return new ImageResponse(
    <SocialCard
      eyebrow="Gilson Nunes"
      title="Atelier"
      subtitle="Experiments in interaction, motion and interface craft."
    />,
    { ...size, fonts },
  )
}
