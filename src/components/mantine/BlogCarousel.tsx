import type { CarouselImage as CarouselImageData } from '../../lib/images';
import { CarouselImage } from './CarouselImage';
import { CarouselSlide, ContentCarousel } from './ContentCarousel';
import { CtaLink } from './CtaLink';

export type BlogCarouselItem = {
  href: string;
  heading: string;
  description: string;
  image?: CarouselImageData;
};

export function BlogCarousel({
  items,
  label = 'Latest blog posts',
}: {
  items: BlogCarouselItem[];
  label?: string;
}) {
  return (
    <ContentCarousel
      label={label}
      slideSize={{ base: '100%', sm: '50%', md: '33.333333%' }}
      slideGap="md"
      withControls
      withIndicators
      slidesToScroll={{ base: 1, sm: 2, md: 3 }}
    >
      {items.map((item) => (
        <CarouselSlide key={item.href}>
          <article className="h-full overflow-hidden rounded-xl border-l-4 border-accent bg-[#1a2b3d]">
            {item.image && (
              <a href={item.href} className="card-media rounded-none">
                <CarouselImage image={item.image} />
              </a>
            )}
            <div className="p-5">
              <h3 className="text-xl font-black">
                <a href={item.href} className="text-accent no-underline">
                  {item.heading}
                </a>
              </h3>
              <p className="mt-3 text-sm text-muted">{item.description}</p>
              <p className="mt-5">
                <CtaLink
                  href={item.href}
                  ariaLabel={`Read more: ${item.heading}`}
                >
                  Read More
                </CtaLink>
              </p>
            </div>
          </article>
        </CarouselSlide>
      ))}
    </ContentCarousel>
  );
}
