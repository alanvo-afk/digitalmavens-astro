import { Chip, Group } from '@mantine/core';
import { useEffect, useState } from 'react';
import { MantineRoot } from './MantineRoot';

type Filter = { value: string; label: string };

export function BlogFilters({
  filters,
  initialValue = 'all',
}: {
  filters: Filter[];
  initialValue?: string;
}) {
  const [value, setValue] = useState(initialValue);

  function apply(next: string) {
    setValue(next);
    document
      .querySelectorAll<HTMLElement>('#blog-grid [data-categories]')
      .forEach((card) => {
        const categories = card.dataset.categories ?? '';
        card.hidden = next !== 'all' && !categories.split(' ').includes(next);
      });
  }

  useEffect(() => {
    apply(initialValue);
  }, [initialValue]);

  return (
    <MantineRoot>
      <Chip.Group
        multiple={false}
        value={value}
        onChange={(next) => apply(String(next))}
      >
        <Group justify="center" gap="sm">
          {filters.map((filter) => (
            <Chip
              key={filter.value}
              value={filter.value}
              variant="outline"
              color="orange"
            >
              {filter.label}
            </Chip>
          ))}
        </Group>
      </Chip.Group>
    </MantineRoot>
  );
}
