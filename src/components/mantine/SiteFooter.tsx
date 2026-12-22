import { Anchor, SimpleGrid, Stack, Text, Title } from '@mantine/core';
import { MantineRoot } from './MantineRoot';

type FooterPost = { href: string; title: string };

type SiteFooterProps = {
  address: string;
  email: string;
  hours: string;
  companyLine: string;
  posts: FooterPost[];
  year: number;
};

export function SiteFooter({
  address,
  email,
  hours,
  companyLine,
  posts,
  year,
}: SiteFooterProps) {
  return (
    <MantineRoot>
      <footer style={{ background: '#1b364f', color: '#fff' }}>
        <SimpleGrid
          cols={{ base: 1, md: 2, lg: 4 }}
          spacing="xl"
          p={40}
          maw={1120}
          mx="auto"
        >
          <Stack gap="sm">
            <Title order={2} size="h4">
              Contact
            </Title>
            <Anchor href="/contact-us/" c="#ececec" underline="never">
              {address}
            </Anchor>
            <Anchor href={`mailto:${email}`} c="#ececec" underline="never">
              {email}
            </Anchor>
            <Text size="sm" c="#ececec">
              {hours}
            </Text>
          </Stack>
          <Stack gap="sm">
            <Title order={2} size="h4">
              Links
            </Title>
            <Anchor href="/legal/" c="#ececec" underline="never">
              Legal
            </Anchor>
          </Stack>
          <Stack gap="sm">
            <Title order={2} size="h4">
              Company
            </Title>
            <Text size="sm" c="#ececec">
              {companyLine}
            </Text>
          </Stack>
          <Stack gap="sm">
            <Title order={2} size="h4">
              Blog
            </Title>
            {posts.map((post) => (
              <Anchor
                key={post.href}
                href={post.href}
                c="#fe822a"
                underline="never"
              >
                {post.title}
              </Anchor>
            ))}
          </Stack>
        </SimpleGrid>
        <Text ta="center" pb="lg" size="sm" c="#ececec">
          Copyright © {year}
        </Text>
      </footer>
    </MantineRoot>
  );
}
