import type { CarouselImage as CarouselImageData } from '../../lib/images';
import { CarouselImage } from './CarouselImage';
import { CarouselSlide, ContentCarousel } from './ContentCarousel';

export function GalleryCarousel({
  images,
  label = 'Project gallery',
}: {
  images: CarouselImageData[];
  label?: string;
}) {
  if (images.length === 0) return null;

  if (images.length === 1) {
    return (
      <CarouselImage
        image={images[0]}
        className="mx-auto h-auto w-full rounded-xl"
        loading="eager"
      />
    );
  }

  return (
    <ContentCarousel label={label} slideSize="100%" withControls withIndicators>
      {images.map((image) => (
        <CarouselSlide key={image.src}>
          <CarouselImage
            image={image}
            className="mx-auto h-auto w-full rounded-xl"
          />
        </CarouselSlide>
      ))}
    </ContentCarousel>
  );
}
