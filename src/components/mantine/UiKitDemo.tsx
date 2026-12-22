import {
  Accordion,
  Alert,
  Badge,
  Button,
  Card,
  Chip,
  Code,
  Group,
  Paper,
  SimpleGrid,
  Stack,
  Table,
  Tabs,
  Text,
  Textarea,
  TextInput,
  Title,
} from '@mantine/core';
import type { ReactNode } from 'react';
import { BlogCarousel } from './BlogCarousel';
import { ContactForm } from './ContactForm';
import { CtaLink } from './CtaLink';
import { LogoCarousel } from './LogoCarousel';
import { MantineRoot } from './MantineRoot';
import { ReviewCarousel } from './ReviewCarousel';
import { ServiceFaq } from './ServiceFaq';
import { ServiceTabs } from './ServiceTabs';

const catalogue = [
  {
    name: 'CtaLink',
    path: 'src/components/mantine/CtaLink.tsx',
    use: 'White, outline, and filled pill links for page CTAs.',
  },
  {
    name: 'SiteHeader',
    path: 'src/components/mantine/SiteHeader.tsx',
    use: 'Sticky navy header, services menu, search, and mobile burger.',
  },
  {
    name: 'SearchDialog',
    path: 'src/components/mantine/SearchDialog.tsx',
    use: 'Site search modal backed by /search-index.json.',
  },
  {
    name: 'ChatButton',
    path: 'src/components/mantine/ChatButton.tsx',
    use: 'Fixed Chat to the Chief button on every page.',
  },
  {
    name: 'ConsentBar',
    path: 'src/components/mantine/ConsentBar.tsx',
    use: 'Cookie consent using the dm-consent localStorage key.',
  },
  {
    name: 'SiteFooter',
    path: 'src/components/mantine/SiteFooter.tsx',
    use: 'Four-column footer with contact, legal, company, and latest posts.',
  },
  {
    name: 'ContactForm',
    path: 'src/components/mantine/ContactForm.tsx',
    use: 'Contact enquiry form posting to /api/contact/.',
  },
  {
    name: 'BlogFilters',
    path: 'src/components/mantine/BlogFilters.tsx',
    use: 'Category chips that filter #blog-grid cards.',
  },
  {
    name: 'ServiceTabs',
    path: 'src/components/mantine/ServiceTabs.tsx',
    use: 'Service-page tab panels rendered from parsed HTML.',
  },
  {
    name: 'ServiceFaq',
    path: 'src/components/mantine/ServiceFaq.tsx',
    use: 'Service-page FAQ accordion.',
  },
  {
    name: 'MantineRoot',
    path: 'src/components/mantine/MantineRoot.tsx',
    use: 'Theme provider wrapper required for each Astro React island.',
  },
  {
    name: 'ContentCarousel',
    path: 'src/components/mantine/ContentCarousel.tsx',
    use: 'Shared Mantine/Embla carousel with accessible controls.',
  },
  {
    name: 'BlogCarousel',
    path: 'src/components/mantine/BlogCarousel.tsx',
    use: 'Homepage latest-blog card carousel, also used for related posts and projects.',
  },
  {
    name: 'GalleryCarousel',
    path: 'src/components/mantine/GalleryCarousel.tsx',
    use: 'Project gallery carousel when more than one migrated image exists.',
  },
  {
    name: 'LogoCarousel',
    path: 'src/components/mantine/LogoCarousel.tsx',
    use: 'Client logo carousel with loop and autoplay.',
  },
  {
    name: 'ReviewCarousel',
    path: 'src/components/mantine/ReviewCarousel.tsx',
    use: 'Service-page client review carousel.',
  },
] as const;

function Section({
  id,
  title,
  children,
}: {
  id: string;
  title: string;
  children: ReactNode;
}) {
  return (
    <Paper id={id} p="lg" radius="md" style={{ background: '#1b364f' }}>
      <Title order={2} mb="md">
        {title}
      </Title>
      {children}
    </Paper>
  );
}

export function UiKitDemo() {
  return (
    <MantineRoot>
      <Stack gap="lg">
        <Section id="catalogue" title="Reusable components">
          <Text mb="md" c="#d5dde6">
            Use these named components for later page work. Each React island
            must be wrapped in MantineRoot.
          </Text>
          <Table striped highlightOnHover>
            <Table.Thead>
              <Table.Tr>
                <Table.Th>Component</Table.Th>
                <Table.Th>File</Table.Th>
                <Table.Th>Use</Table.Th>
              </Table.Tr>
            </Table.Thead>
            <Table.Tbody>
              {catalogue.map((item) => (
                <Table.Tr key={item.name}>
                  <Table.Td>
                    <Text fw={700}>{item.name}</Text>
                  </Table.Td>
                  <Table.Td>
                    <Code>{item.path}</Code>
                  </Table.Td>
                  <Table.Td>{item.use}</Table.Td>
                </Table.Tr>
              ))}
            </Table.Tbody>
          </Table>
        </Section>

        <Section id="buttons" title="Buttons">
          <Text mb="md" c="#d5dde6">
            CtaLink and Mantine Button
          </Text>
          <Group>
            <Button
              variant="white"
              color="orange"
              styles={{ root: { background: '#fff', color: '#1b364f' } }}
            >
              White button
            </Button>
            <Button variant="outline" color="gray">
              Outline button
            </Button>
            <Button color="orange">Accent button</Button>
            <CtaLink href="/contact-us/">Contact Us</CtaLink>
          </Group>
        </Section>

        <Section id="inputs" title="Inputs">
          <Text mb="md" c="#d5dde6">
            TextInput and Textarea, as used on ContactForm
          </Text>
          <Stack maw={480}>
            <TextInput label="Name" placeholder="Kingston Lee-Young" />
            <TextInput
              label="Email"
              type="email"
              placeholder="hello@example.com"
            />
            <Textarea label="How can we help?" minRows={4} />
          </Stack>
        </Section>

        <Section id="chips" title="Filter chips">
          <Text mb="md" c="#d5dde6">
            BlogFilters
          </Text>
          <Chip.Group defaultValue="all">
            <Group>
              <Chip value="all">All</Chip>
              <Chip value="shopify">Shopify</Chip>
              <Chip value="ai">AI</Chip>
            </Group>
          </Chip.Group>
        </Section>

        <Section id="carousels" title="Carousels">
          <Text mb="md" c="#d5dde6">
            BlogCarousel, LogoCarousel, and ReviewCarousel. Use these wherever
            the live site slides cards, logos, or testimonials.
          </Text>
          <Stack gap="xl">
            <BlogCarousel
              items={[
                {
                  href: '/blog/',
                  heading: 'Shopify Payments payout timing',
                  description:
                    'Card carousel for homepage insights and related posts.',
                },
                {
                  href: '/blog/',
                  heading: 'AI and ecommerce',
                  description:
                    'Desktop shows three cards, with arrows and page dots.',
                },
                {
                  href: '/blog/',
                  heading: 'Site speed and Core Web Vitals',
                  description: 'Keep every slide in the prerendered HTML.',
                },
                {
                  href: '/blog/',
                  heading: 'Digital Mavens in 2025',
                  description:
                    'Reuse this carousel instead of a one-off slider.',
                },
              ]}
            />
            <LogoCarousel
              label="Demo client logos"
              logos={[
                {
                  src: '/wp-content/uploads/2025/02/Nerada-Logo-min.png',
                  alt: 'Nerada',
                },
                {
                  src: '/wp-content/uploads/2025/02/TRU-Logo-min.png',
                  alt: 'Toys R Us',
                },
                {
                  src: '/wp-content/uploads/2025/02/Purina-Logo-min.png',
                  alt: 'Purina',
                },
                {
                  src: '/wp-content/uploads/2025/02/Dermalogica-Logo-min.png',
                  alt: 'Dermalogica',
                },
                {
                  src: '/wp-content/uploads/2025/02/ADF-Logo-min.png',
                  alt: 'ADF',
                },
              ]}
            />
            <ReviewCarousel
              items={[
                {
                  name: 'Tobacco Market',
                  quote:
                    'Wonderful team, easy to work with. Good value for money.',
                  rating: 5,
                },
                {
                  name: 'Stegbar',
                  quote:
                    'Great experience working with Digital Mavens on a fast migration.',
                  rating: 5,
                },
                {
                  name: 'Regency Screens',
                  quote:
                    'The team rebuilt our legacy website onto Shopify quickly.',
                  rating: 5,
                },
              ]}
            />
          </Stack>
        </Section>

        <Section id="cards" title="Cards">
          <SimpleGrid cols={{ base: 1, md: 3 }}>
            {['Digital Strategy', 'Shopify Solutions', 'AI Implementation'].map(
              (title) => (
                <Card
                  key={title}
                  padding="lg"
                  radius="md"
                  style={{ background: '#131f2d' }}
                >
                  <Badge color="orange" mb="sm">
                    Service
                  </Badge>
                  <Title order={3}>{title}</Title>
                  <Text mt="sm" c="#d5dde6">
                    Reusable card for service, blog, and case-study listings.
                  </Text>
                </Card>
              ),
            )}
          </SimpleGrid>
        </Section>

        <Section id="tabs" title="Tabs">
          <Text mb="md" c="#d5dde6">
            ServiceTabs
          </Text>
          <ServiceTabs
            title="Our Shopify Services"
            tabs={[
              {
                label: 'Expert Guidance',
                html: '<p>Strategy and advisory support.</p>',
              },
              {
                label: 'Build',
                html: '<p>Theme setup, custom features, and launch.</p>',
              },
            ]}
          />
        </Section>

        <Section id="faq" title="FAQ accordion">
          <Text mb="md" c="#d5dde6">
            ServiceFaq
          </Text>
          <ServiceFaq
            items={[
              {
                question: 'How long does a Shopify build take?',
                html: '<p>Most builds take 2 to 3 months, depending on scope.</p>',
              },
              {
                question: 'Do you work with B2B stores?',
                html: '<p>Yes. Digital Mavens delivers Shopify B2B and wholesale stores.</p>',
              },
            ]}
          />
          <Accordion mt="md">
            <Accordion.Item value="mantine">
              <Accordion.Control>Native Mantine accordion</Accordion.Control>
              <Accordion.Panel>
                Use this for simpler FAQ content.
              </Accordion.Panel>
            </Accordion.Item>
          </Accordion>
        </Section>

        <Section id="form" title="Contact form">
          <Text mb="md" c="#d5dde6">
            ContactForm. Submitting this demo form posts to /api/contact/.
          </Text>
          <ContactForm />
        </Section>

        <Section id="feedback" title="Feedback">
          <Alert color="orange" title="Status message">
            Use alerts for form success, errors, and editor notices.
          </Alert>
        </Section>

        <Section id="tabs-native" title="Native Mantine tabs">
          <Tabs defaultValue="overview">
            <Tabs.List>
              <Tabs.Tab value="overview">Overview</Tabs.Tab>
              <Tabs.Tab value="delivery">Delivery</Tabs.Tab>
            </Tabs.List>
            <Tabs.Panel value="overview" pt="md">
              Shared tab pattern for service pages.
            </Tabs.Panel>
            <Tabs.Panel value="delivery" pt="md">
              Keep one panel visible at a time.
            </Tabs.Panel>
          </Tabs>
        </Section>

        <Section id="chrome" title="Site chrome">
          <Text c="#d5dde6">
            SiteHeader, SearchDialog, ConsentBar, SiteFooter, and ChatButton are
            rebuilt with Mantine and used on every page. Open search from the
            header, or use Chat to the Chief in the corner.
          </Text>
        </Section>
      </Stack>
    </MantineRoot>
  );
}
