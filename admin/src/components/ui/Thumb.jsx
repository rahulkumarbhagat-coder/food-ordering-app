import { useState } from 'react'
import { ImageOff, ImagePlus } from 'lucide-react'
import './thumb.scss'

/**
 * Square dish image with a graceful fallback tile. If `src` is empty it shows
 * a neutral placeholder; if it fails to load it shows a "no image" tile.
 * Give it `key={src}` so the failed state resets when the source changes.
 */
const Thumb = ({ src, alt = '', size = 'md', className = '' }) => {
  const [failed, setFailed] = useState(false)
  const [loaded, setLoaded] = useState(false)

  return (
    <span className={`thumb thumb--${size} ${className}`}>
      {src && !failed ? (
        <img
          src={src}
          alt={alt}
          loading="lazy"
          decoding="async"
          className={loaded ? 'is-loaded' : ''}
          onLoad={() => setLoaded(true)}
          onError={() => setFailed(true)}
        />
      ) : (
        <span className="thumb__empty" role={alt ? 'img' : undefined} aria-label={alt ? `${alt} (no image)` : undefined}>
          {src ? <ImageOff size={20} /> : <ImagePlus size={20} />}
        </span>
      )}
    </span>
  )
}

export default Thumb
