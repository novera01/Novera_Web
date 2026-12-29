'use client'

import { useEffect, useRef, useState } from 'react'

interface SmoothImageProps extends React.ImgHTMLAttributes<HTMLImageElement> {
  wrapperClassName?: string
}

export default function SmoothImage({
  className = '',
  wrapperClassName = '',
  src,
  alt = '',
  ...rest
}: SmoothImageProps) {
  const imgRef = useRef<HTMLImageElement | null>(null)
  const [loaded, setLoaded] = useState(false)

  useEffect(() => {
    setLoaded(false)
    if (imgRef.current?.complete && imgRef.current.naturalWidth > 0) {
      setLoaded(true)
    }
  }, [src])

  return (
    <div
      className={`relative w-full h-full overflow-hidden ${
        !loaded ? 'skeleton-shimmer' : ''
      } ${wrapperClassName}`}
    >
      <img
        ref={imgRef}
        src={src}
        alt={alt}
        onLoad={() => setLoaded(true)}
        onError={() => setLoaded(true)}
        className={`transition-all duration-700 ease-out ${
          loaded ? 'opacity-100 scale-100' : 'opacity-0 scale-[1.02]'
        } ${className}`}
        {...rest}
      />
    </div>
  )
}
