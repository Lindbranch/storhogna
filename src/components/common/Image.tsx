import NextImage from 'next/image'
import type { SanityImage } from '@/lib/types'

interface OptimizedImageProps {
  image: SanityImage
  fill?: boolean
  className?: string
  containerClassName?: string
  priority?: boolean
  quality?: number
  sizes?: string
}

/**
 * Optimized image component wrapper
 * Handles Sanity images with blur placeholder support
 */
export function OptimizedImage({
  image,
  fill = false,
  className = '',
  containerClassName = '',
  priority = false,
  quality = 90,
  sizes,
}: OptimizedImageProps) {
  if (!image?.asset?.url) {
    return null
  }

  const { url, width, height } = image.asset
  const alt = image.alt || 'Image'

  if (fill) {
    return (
      <div className={`relative w-full h-full ${containerClassName}`}>
        <NextImage
          src={url}
          alt={alt}
          fill
          quality={quality}
          priority={priority}
          className={`object-cover ${className}`}
          placeholder={image.lqip ? 'blur' : 'empty'}
          blurDataURL={image.lqip}
          sizes={sizes}
        />
      </div>
    )
  }

  return (
    <NextImage
      src={url}
      alt={alt}
      width={width || 400}
      height={height || 300}
      quality={quality}
      priority={priority}
      className={`w-full h-auto ${className}`}
      placeholder={image.lqip ? 'blur' : 'empty'}
      blurDataURL={image.lqip}
      sizes={sizes}
    />
  )
}
