import { Button, Group, Paper, Text, Title } from '@mantine/core';
import { useEffect, useState } from 'react';

const storageKey = 'dm-consent';

export function ConsentBar() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    setVisible(!localStorage.getItem(storageKey));
  }, []);

  if (!visible) return null;

  function save(value: 'accepted' | 'declined') {
    localStorage.setItem(storageKey, value);
    setVisible(false);
  }

  return (
    <Paper
      role="dialog"
      aria-labelledby="consent-title"
      aria-describedby="consent-copy"
      p="md"
      radius={0}
      style={{
        position: 'fixed',
        insetInline: 0,
        bottom: 0,
        zIndex: 40,
        background: '#1b364f',
        borderTop: '1px solid #2b4660',
      }}
    >
      <Group
        justify="space-between"
        align="center"
        wrap="wrap"
        maw={1120}
        mx="auto"
      >
        <div>
          <Title id="consent-title" order={2} size="h5">
            Cookies and analytics
          </Title>
          <Text id="consent-copy" size="sm" c="#d5dde6">
            We use Google Tag Manager, GA4, Clarity, LinkedIn Insight, and
            Google Ads only after you consent. See the{' '}
            <a href="/legal/">privacy policy</a>.
          </Text>
        </div>
        <Group gap="xs">
          <Button
            variant="outline"
            color="gray"
            onClick={() => save('declined')}
          >
            Decline
          </Button>
          <Button
            variant="white"
            color="orange"
            onClick={() => save('accepted')}
            styles={{ root: { background: '#fff', color: '#1b364f' } }}
          >
            Accept
          </Button>
        </Group>
      </Group>
    </Paper>
  );
}
