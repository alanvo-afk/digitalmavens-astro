import type { CarouselImage as CarouselImageData } from '../../lib/images';

type CarouselImageProps = {
  image: CarouselImageData;
  className?: string;
  loading?: 'lazy' | 'eager';
};

export function CarouselImage({
  image,
  className,
  loading = 'lazy',
}: CarouselImageProps) {
  const img = (
    <img
      src={image.src}
      alt={image.alt}
      width={image.width}
      height={image.height}
      className={className}
      loading={loading}
      decoding="async"
    />
  );

  if (!image.webp) return img;

  return (
    <picture>
      <source srcSet={image.webp} type="image/webp" />
      {img}
    </picture>
  );
}
