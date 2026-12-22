import { Button } from '@mantine/core';

export function ChatButton({ href }: { href: string }) {
  return (
    <Button
      component="a"
      href={href}
      variant="outline"
      color="orange"
      radius="xl"
      style={{
        position: 'fixed',
        right: 40,
        bottom: 40,
        zIndex: 40,
        fontWeight: 800,
        height: 52,
        paddingInline: 40,
        background: 'transparent',
      }}
    >
      Chat to the Chief
    </Button>
  );
}
