import type { CarouselImage as CarouselImageData } from '../../lib/images';
import { CarouselImage } from './CarouselImage';
import { CarouselSlide, ContentCarousel } from './ContentCarousel';

export type ReviewCarouselItem = {
  name: string;
  quote: string;
  rating?: number;
  logo?: CarouselImageData;
  star?: CarouselImageData;
};

export function ReviewCarousel({ items }: { items: ReviewCarouselItem[] }) {
  return (
    <ContentCarousel
      label="Client reviews"
      slideSize={{ base: '100%', sm: '50%', lg: '33.333333%' }}
      slideGap="md"
      withControls
      withIndicators
      slidesToScroll={{ base: 1, sm: 2, lg: 3 }}
    >
      {items.map((item) => {
        const rating = item.rating ?? 5;
        return (
          <CarouselSlide key={item.name}>
            <article className="h-full rounded-xl bg-[#131f2d] p-6">
              <div className="flex items-center gap-4">
                {item.logo && (
                  <CarouselImage
                    image={item.logo}
                    className="h-16 w-16 rounded-full bg-white object-contain p-1"
                  />
                )}
                <div>
                  <h3 className="text-xl font-black">{item.name}</h3>
                  <p
                    className="mt-2 flex gap-1"
                    aria-label={`${rating} out of 5 stars`}
                  >
                    {Array.from({ length: rating }, (_, index) =>
                      item.star ? (
                        <CarouselImage
                          key={`${item.name}-star-${index}`}
                          image={{ ...item.star, alt: '' }}
                          className="h-5 w-5 object-contain"
                        />
                      ) : (
                        <span
                          key={`${item.name}-star-${index}`}
                          aria-hidden="true"
                        >
                          ★
                        </span>
                      ),
                    )}
                  </p>
                </div>
              </div>
              <p className="mt-4 text-sm text-muted">{item.quote}</p>
            </article>
          </CarouselSlide>
        );
      })}
    </ContentCarousel>
  );
}
