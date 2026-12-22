import { Tabs, Title } from '@mantine/core';
import { MantineRoot } from './MantineRoot';

type TabItem = { label: string; html: string };

export function ServiceTabs({
  title,
  tabs,
}: {
  title: string;
  tabs: TabItem[];
}) {
  return (
    <MantineRoot>
      <Title order={2} ta="center" mb="lg">
        {title}
      </Title>
      <Tabs defaultValue="0" color="orange">
        <Tabs.List justify="center">
          {tabs.map((tab, index) => (
            <Tabs.Tab key={tab.label} value={String(index)}>
              {tab.label}
            </Tabs.Tab>
          ))}
        </Tabs.List>
        {tabs.map((tab, index) => (
          <Tabs.Panel key={tab.label} value={String(index)} pt="md">
            <div
              className="service-panel"
              dangerouslySetInnerHTML={{ __html: tab.html }}
            />
          </Tabs.Panel>
        ))}
      </Tabs>
    </MantineRoot>
  );
}
