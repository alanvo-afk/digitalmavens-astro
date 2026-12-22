import {
  Button,
  Paper,
  Stack,
  Text,
  Textarea,
  TextInput,
  Title,
} from '@mantine/core';
import { useState, type SubmitEvent } from 'react';
import { MantineRoot } from './MantineRoot';

export function ContactForm({
  turnstileSiteKey,
}: {
  turnstileSiteKey?: string;
}) {
  const [status, setStatus] = useState('');

  async function onSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    setStatus('Sending…');
    const response = await fetch(form.action, {
      method: 'POST',
      body: new FormData(form),
      headers: { Accept: 'application/json' },
    });
    const payload = (await response.json()) as {
      ok?: boolean;
      message?: string;
    };
    setStatus(
      payload.message ??
        (response.ok
          ? 'Thanks, we will be in touch.'
          : 'Something went wrong.'),
    );
    if (response.ok && payload.ok) {
      form.reset();
    }
  }

  return (
    <MantineRoot>
      <Paper
        id="chat-to-the-chief"
        component="form"
        method="post"
        action="/api/contact/"
        onSubmit={onSubmit}
        p="lg"
        radius="md"
        style={{ background: '#1b364f' }}
      >
        <Stack gap="md">
          <Title order={2}>Chat to the Chief</Title>
          <Text c="#d5dde6">
            We would love to hear from you! Fill out the form and our chief will
            get in touch with you. See the <a href="/legal/">privacy policy</a>.
          </Text>
          <TextInput label="Name" name="name" required autoComplete="name" />
          <TextInput
            label="Email"
            name="email"
            type="email"
            required
            autoComplete="email"
          />
          <TextInput
            label="Company"
            name="company"
            autoComplete="organization"
          />
          <Textarea
            label="How can we help?"
            name="message"
            required
            minRows={5}
          />
          {turnstileSiteKey ? (
            <div className="cf-turnstile" data-sitekey={turnstileSiteKey} />
          ) : (
            <Text size="sm" c="#d5dde6">
              Turnstile is not configured in this environment. The form still
              posts to the local enquiry stub.
            </Text>
          )}
          <Button
            type="submit"
            variant="white"
            color="orange"
            w="fit-content"
            styles={{
              root: { background: '#fff', color: '#1b364f', fontWeight: 900 },
            }}
          >
            Send enquiry
          </Button>
          <Text size="sm" role="status" aria-live="polite">
            {status}
          </Text>
        </Stack>
      </Paper>
    </MantineRoot>
  );
}
