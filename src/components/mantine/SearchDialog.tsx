import { Anchor, Modal, Stack, Text, TextInput } from '@mantine/core';
import { useEffect, useMemo, useState } from 'react';

type SearchItem = { title: string; href: string; description: string };

export function SearchDialog({
  opened,
  onClose,
}: {
  opened: boolean;
  onClose: () => void;
}) {
  const [query, setQuery] = useState('');
  const [items, setItems] = useState<SearchItem[]>([]);

  useEffect(() => {
    if (!opened || items.length) return;
    void fetch('/search-index.json')
      .then((response) => response.json())
      .then((payload: unknown) => {
        if (Array.isArray(payload)) setItems(payload as SearchItem[]);
      });
  }, [opened, items.length]);

  const matches = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return [];
    return items
      .filter((item) =>
        `${item.title} ${item.description}`.toLowerCase().includes(q),
      )
      .slice(0, 12);
  }, [items, query]);

  return (
    <Modal
      opened={opened}
      onClose={onClose}
      title="Search"
      size="lg"
      closeButtonProps={{ 'aria-label': 'Close search' }}
      overlayProps={{ backgroundOpacity: 0.85 }}
    >
      <TextInput
        label="Search the site"
        placeholder="Search here..."
        value={query}
        onChange={(event) => setQuery(event.currentTarget.value)}
        data-autofocus
      />
      <Stack mt="md" gap="sm">
        {matches.map((item) => (
          <div key={item.href}>
            <Anchor href={item.href} c="white" fw={700} underline="never">
              {item.title}
            </Anchor>
            <Text size="sm" c="#d5dde6">
              {item.description}
            </Text>
          </div>
        ))}
      </Stack>
    </Modal>
  );
}
