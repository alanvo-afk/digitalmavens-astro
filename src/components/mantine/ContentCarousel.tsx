import { Carousel } from '@mantine/carousel';
import { useMediaQuery, useReducedMotion } from '@mantine/hooks';
import Autoplay from 'embla-carousel-autoplay';
import { useRef, type ReactNode } from 'react';
import { MantineRoot } from './MantineRoot';

function useSlidesToScroll(value: number | Record<string, number>) {
  const sm = useMediaQuery('(min-width: 48em)');
  const md = useMediaQuery('(min-width: 62em)');
  const lg = useMediaQuery('(min-width: 75em)');

  if (typeof value === 'number') return value;
  if (lg && value.lg) return value.lg;
  if (md && value.md) return value.md;
  if (sm && value.sm) return value.sm;
  return value.base ?? 1;
}

type SlideSize = string | Record<string, string>;

type ContentCarouselProps = {
  label: string;
  children: ReactNode;
  slideSize: SlideSize;
  slideGap?: SlideSize;
  withControls?: boolean;
  withIndicators?: boolean;
  loop?: boolean;
  autoplayMs?: number;
  align?: 'start' | 'center';
  slidesToScroll?: number | Record<string, number>;
};

export function ContentCarousel({
  label,
  children,
  slideSize,
  slideGap = 'md',
  withControls = true,
  withIndicators = false,
  loop = false,
  autoplayMs,
  align = 'start',
  slidesToScroll = 1,
}: ContentCarouselProps) {
  const reduceMotion = useReducedMotion();
  const scrollCount = useSlidesToScroll(slidesToScroll);
  const autoplay = useRef(
    Autoplay({
      delay: autoplayMs ?? 2000,
      stopOnInteraction: false,
      stopOnMouseEnter: true,
      stopOnFocusIn: true,
    }),
  );
  const enableAutoplay = Boolean(autoplayMs) && !reduceMotion;

  return (
    <MantineRoot>
      <Carousel
        className="dm-carousel"
        aria-label={label}
        slideSize={slideSize}
        slideGap={slideGap}
        withControls={withControls}
        withIndicators={withIndicators}
        controlSize={36}
        nextControlProps={{ 'aria-label': 'Next slide' }}
        previousControlProps={{ 'aria-label': 'Previous slide' }}
        emblaOptions={{
          align,
          loop,
          dragFree: false,
          containScroll: 'trimSnaps',
          slidesToScroll: scrollCount,
        }}
        plugins={enableAutoplay ? [autoplay.current] : []}
        onMouseEnter={enableAutoplay ? autoplay.current.stop : undefined}
        onMouseLeave={
          enableAutoplay ? () => autoplay.current.play() : undefined
        }
      >
        {children}
      </Carousel>
    </MantineRoot>
  );
}

export function CarouselSlide({ children }: { children: ReactNode }) {
  return <Carousel.Slide>{children}</Carousel.Slide>;
}
