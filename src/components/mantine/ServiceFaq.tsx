import { Accordion } from '@mantine/core';
import { MantineRoot } from './MantineRoot';

type FaqItem = { question: string; html: string };

export function ServiceFaq({ items }: { items: FaqItem[] }) {
  return (
    <MantineRoot>
      <Accordion variant="separated" radius="md">
        {items.map((item) => (
          <Accordion.Item key={item.question} value={item.question}>
            <Accordion.Control>{item.question}</Accordion.Control>
            <Accordion.Panel>
              <div
                className="service-panel"
                dangerouslySetInnerHTML={{ __html: item.html }}
              />
            </Accordion.Panel>
          </Accordion.Item>
        ))}
      </Accordion>
    </MantineRoot>
  );
}
