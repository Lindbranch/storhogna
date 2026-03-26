/**
 * Gallery Image Component
 * Individual gallery image with lazy loading
 */

import type { GalleryImage as GalleryImageType } from '@/lib/types'
import NextImage from 'next/image'

interface GalleryImageProps {
  image: GalleryImageType
  priority?: boolean
}

export function GalleryImage({ image, priority = false }: GalleryImageProps) {
  return (
    <div className="relative w-full h-64 overflow-hidden rounded-lg bg-scandinavian-sand group">
      <NextImage
        src={image.asset.url}
        alt={image.alt || 'Gallery image'}
        fill
        className="object-cover group-hover:scale-105 transition-transform duration-300"
        loading={priority ? 'eager' : 'lazy'}
        priority={priority}
        sizes="(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 33vw"
      />

      {/* Gradient overlay on hover */}
      <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-colors" />

      {/* Caption if available */}
      {image.caption && (
        <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/80 to-transparent p-4">
          <p className="text-white text-sm">{image.caption}</p>
        </div>
      )}
    </div>
  )
}
