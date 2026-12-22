import {
  Alert,
  Button,
  PasswordInput,
  Stack,
  Text,
  Textarea,
  TextInput,
  Title,
} from '@mantine/core';
import { useState } from 'react';
import { MantineRoot } from './MantineRoot';

type Proposal = {
  path: string;
  before: string;
  after: string;
  summary: string;
};

export function EditorChat() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [signedIn, setSignedIn] = useState(false);
  const [message, setMessage] = useState('');
  const [reply, setReply] = useState('');
  const [proposal, setProposal] = useState<Proposal>();
  const [pullUrl, setPullUrl] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function login() {
    setBusy(true);
    setError('');
    const form = new FormData();
    form.set('email', email);
    form.set('password', password);
    const response = await fetch('/api/editor/login/', {
      method: 'POST',
      body: form,
    });
    const payload = (await response.json()) as {
      ok?: boolean;
      message?: string;
    };
    setBusy(false);
    if (!response.ok || !payload.ok) {
      setError(payload.message ?? 'Sign-in failed.');
      return;
    }
    setSignedIn(true);
  }

  async function send() {
    setBusy(true);
    setError('');
    setPullUrl('');
    const response = await fetch('/api/editor/chat/', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ message }),
    });
    const payload = (await response.json()) as {
      ok?: boolean;
      message?: string;
      reply?: string;
      proposal?: Proposal;
    };
    setBusy(false);
    if (!response.ok || !payload.ok) {
      setError(payload.message ?? 'The editor chat could not reply.');
      return;
    }
    setReply(payload.reply ?? '');
    setProposal(payload.proposal);
  }

  async function openPullRequest() {
    if (!proposal) return;
    setBusy(true);
    setError('');
    const response = await fetch('/api/editor/pr/', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(proposal),
    });
    const payload = (await response.json()) as {
      ok?: boolean;
      message?: string;
      url?: string;
    };
    setBusy(false);
    if (!response.ok || !payload.ok) {
      setError(payload.message ?? 'The pull request could not be opened.');
      return;
    }
    setPullUrl(payload.url ?? '');
  }

  return (
    <MantineRoot>
      <Stack gap="md">
        <Title order={1}>Editor chat</Title>
        <Text c="#d5dde6">
          Ask for a content change in plain language. The assistant can propose
          Markdown and SEO edits, then open a pull request for human approval.
        </Text>
        {error && (
          <Alert color="orange" title="Editor chat">
            {error}
          </Alert>
        )}
        {!signedIn ? (
          <Stack gap="sm" maw={420}>
            <TextInput
              label="Email"
              type="email"
              value={email}
              onChange={(event) => setEmail(event.currentTarget.value)}
              required
            />
            <PasswordInput
              label="Password"
              value={password}
              onChange={(event) => setPassword(event.currentTarget.value)}
              required
            />
            <Button onClick={login} loading={busy} w="fit-content">
              Sign in
            </Button>
          </Stack>
        ) : (
          <Stack gap="sm">
            <Textarea
              label="Requested change"
              minRows={4}
              value={message}
              onChange={(event) => setMessage(event.currentTarget.value)}
            />
            <Button onClick={send} loading={busy} w="fit-content">
              Propose change
            </Button>
            {reply && <Text>{reply}</Text>}
            {proposal && (
              <Stack gap="xs">
                <Text fw={700}>{proposal.summary}</Text>
                <Text size="sm">{proposal.path}</Text>
                <Textarea
                  label="Proposed file"
                  minRows={10}
                  value={proposal.after}
                  readOnly
                />
                <Button
                  onClick={openPullRequest}
                  loading={busy}
                  w="fit-content"
                >
                  Open pull request
                </Button>
                {error && (
                  <Alert color="orange" title="Pull request">
                    {error}
                  </Alert>
                )}
              </Stack>
            )}
            {pullUrl && (
              <Text>
                Pull request:{' '}
                <a href={pullUrl} className="text-accent">
                  {pullUrl}
                </a>
              </Text>
            )}
          </Stack>
        )}
      </Stack>
    </MantineRoot>
  );
}
