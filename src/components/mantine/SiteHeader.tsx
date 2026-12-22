import { ActionIcon, Anchor, Burger, Group, Menu, Stack } from '@mantine/core';
import { useDisclosure } from '@mantine/hooks';

type NavItem = { href: string; label: string };

type SiteHeaderProps = {
  logoSrc: string;
  mavensLogoSrc: string;
  mavensAi: string;
  linkedin: string;
  serviceNav: readonly NavItem[];
  onSearch: () => void;
};

function SearchIcon() {
  return (
    <svg
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
    >
      <circle cx="11" cy="11" r="7" stroke="currentColor" strokeWidth="2" />
      <path
        d="M20 20l-3.5-3.5"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
      />
    </svg>
  );
}

function LinkedInIcon() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true">
      <path
        fill="currentColor"
        d="M4.98 3.5C4.98 4.88 3.86 6 2.5 6S0 4.88 0 3.5 1.12 1 2.5 1s2.48 1.12 2.48 2.5zM.5 8.5h4V24h-4V8.5zM8.5 8.5h3.8v2.1h.05c.53-1 1.84-2.1 3.79-2.1 4.05 0 4.8 2.67 4.8 6.14V24h-4v-7.7c0-1.84-.03-4.2-2.56-4.2-2.56 0-2.95 2-2.95 4.06V24h-4V8.5z"
      />
    </svg>
  );
}

export function SiteHeader({
  logoSrc,
  mavensLogoSrc,
  mavensAi,
  linkedin,
  serviceNav,
  onSearch,
}: SiteHeaderProps) {
  const [opened, { toggle, close }] = useDisclosure(false);

  return (
    <header
      style={{
        position: 'sticky',
        top: 0,
        zIndex: 50,
        background: '#1b364f',
      }}
    >
      <Group justify="flex-end" px={32} pt={24} visibleFrom="md">
        <Anchor href={mavensAi} c="white" fw={700} underline="never">
          <Group gap={8}>
            Checkout the MavensAi site
            <img src={mavensLogoSrc} alt="MavensAI" width={122} height={20} />
          </Group>
        </Anchor>
      </Group>

      <Group justify="space-between" px={{ base: 24, lg: 40 }} py="md">
        <Anchor href="/" aria-label="Digital Mavens home" underline="never">
          <img
            src={logoSrc}
            alt="Digital Mavens"
            width={220}
            height={55}
            style={{ height: 55, width: 'auto' }}
          />
        </Anchor>

        <Group gap="lg" visibleFrom="md">
          <nav aria-label="Primary">
            <Group gap="lg">
              <Menu shadow="md" width={240} position="bottom-end">
                <Menu.Target>
                  <Anchor
                    component="button"
                    type="button"
                    c="white"
                    fw={700}
                    underline="never"
                  >
                    Services ▾
                  </Anchor>
                </Menu.Target>
                <Menu.Dropdown>
                  {serviceNav.map((item) => (
                    <Menu.Item key={item.href} component="a" href={item.href}>
                      {item.label}
                    </Menu.Item>
                  ))}
                </Menu.Dropdown>
              </Menu>
              <Anchor href="/work/" c="white" fw={700} underline="never">
                Our Work
              </Anchor>
              <Anchor href="/blog/" c="white" fw={700} underline="never">
                Blog
              </Anchor>
              <Anchor href="/contact-us/" c="white" fw={700} underline="never">
                Contact Us
              </Anchor>
            </Group>
          </nav>
          <ActionIcon
            variant="transparent"
            color="gray"
            aria-label="Search"
            onClick={onSearch}
          >
            <SearchIcon />
          </ActionIcon>
          <Anchor href={linkedin} aria-label="Visit our LinkedIn" c="#fe822a">
            <LinkedInIcon />
          </Anchor>
        </Group>

        <Group gap="sm" hiddenFrom="md">
          <ActionIcon
            variant="transparent"
            color="gray"
            aria-label="Search"
            onClick={onSearch}
          >
            <SearchIcon />
          </ActionIcon>
          <Burger
            opened={opened}
            onClick={toggle}
            color="white"
            aria-label={opened ? 'Close menu' : 'Open menu'}
          />
        </Group>
      </Group>

      {opened && (
        <nav
          aria-label="Mobile"
          style={{ borderTop: '1px solid #2b4660', background: '#131f2d' }}
        >
          <Stack gap="sm" px={24} py="md">
            <Anchor
              href={mavensAi}
              c="white"
              fw={700}
              underline="never"
              onClick={close}
            >
              Checkout the MavensAi site
            </Anchor>
            <Anchor c="#fe822a" fw={700} underline="never">
              Services
            </Anchor>
            {serviceNav.map((item) => (
              <Anchor
                key={item.href}
                href={item.href}
                c="white"
                fw={700}
                underline="never"
                pl="md"
                onClick={close}
              >
                {item.label}
              </Anchor>
            ))}
            <Anchor
              href="/work/"
              c="white"
              fw={700}
              underline="never"
              onClick={close}
            >
              Our Work
            </Anchor>
            <Anchor
              href="/blog/"
              c="white"
              fw={700}
              underline="never"
              onClick={close}
            >
              Blog
            </Anchor>
            <Anchor
              href="/contact-us/"
              c="white"
              fw={700}
              underline="never"
              onClick={close}
            >
              Contact Us
            </Anchor>
          </Stack>
        </nav>
      )}
    </header>
  );
}
