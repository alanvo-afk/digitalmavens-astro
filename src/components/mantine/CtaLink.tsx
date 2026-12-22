import { Button } from '@mantine/core';
import { MantineRoot } from './MantineRoot';

type CtaLinkProps = {
  href: string;
  children: string;
  variant?: 'white' | 'outline' | 'filled';
  ariaLabel?: string;
};

export function CtaLink({
  href,
  children,
  variant = 'white',
  ariaLabel,
}: CtaLinkProps) {
  const mantineVariant =
    variant === 'outline'
      ? 'outline'
      : variant === 'filled'
        ? 'filled'
        : 'white';

  return (
    <MantineRoot>
      <Button
        component="a"
        href={href}
        variant={mantineVariant}
        color={variant === 'outline' ? 'gray' : 'orange'}
        radius="xl"
        size="md"
        aria-label={ariaLabel}
        styles={{
          root: {
            fontWeight: 900,
            paddingInline: 40,
            height: 52,
            ...(variant === 'white'
              ? { background: '#fff', color: '#1b364f' }
              : {}),
            ...(variant === 'outline'
              ? { borderColor: '#fff', color: '#fff' }
              : {}),
          },
        }}
      >
        {children}
      </Button>
    </MantineRoot>
  );
}
