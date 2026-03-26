/**
 * Hero Image Component
 * Optimized full-viewport image with blur placeholder
 * Target: LCP < 2.5s, CLS = 0, WebP format with JPEG fallback
 */

import type { SanityImage } from '@/lib/types'
import NextImage from 'next/image'

interface HeroImageProps {
  image: SanityImage
}

export function HeroImage({ image }: HeroImageProps) {
  if (!image?.asset?.url) {
    return (
      <div className="absolute inset-0 bg-gradient-to-b from-scandinavian-green to-scandinavian-dark" />
    )
  }

  return (
    <div
      className="absolute inset-0 w-full h-full"
      style={{
        backgroundColor: image.lqip ? undefined : '#8B9F8F',
      }}
    >
      <NextImage
        src={image.asset.url}
        alt={image.alt || 'Storhogna house hero image'}
        fill
        priority
        quality={90}
        className="object-cover"
        placeholder={image.lqip ? 'blur' : 'empty'}
        blurDataURL={image.lqip}
        sizes="100vw"
      />
    </div>
  )
}
