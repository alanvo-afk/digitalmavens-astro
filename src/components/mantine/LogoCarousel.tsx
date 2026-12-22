import type { CarouselImage as CarouselImageData } from '../../lib/images';
import { CarouselImage } from './CarouselImage';
import { CarouselSlide, ContentCarousel } from './ContentCarousel';

export function LogoCarousel({
  logos,
  label,
}: {
  logos: CarouselImageData[];
  label: string;
}) {
  return (
    <ContentCarousel
      label={label}
      slideSize={{
        base: '50%',
        sm: '33.333333%',
        md: '25%',
        lg: '20%',
      }}
      slideGap="md"
      withControls
      loop
      autoplayMs={2000}
      align="start"
    >
      {logos.map((logo) => (
        <CarouselSlide key={logo.src}>
          <div className="logo-tile">
            <CarouselImage image={logo} loading="eager" />
          </div>
        </CarouselSlide>
      ))}
    </ContentCarousel>
  );
}
