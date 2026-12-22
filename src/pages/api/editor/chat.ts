import type { APIRoute } from 'astro';
import { runEditorChat } from '../../../lib/editor-agent';
import { audit, rateLimit, readEditorSession } from '../../../lib/editor-auth';

export const prerender = false;

export const POST: APIRoute = async ({ request }) => {
  const session = readEditorSession(request.headers.get('cookie'));
  if (!session) {
    return Response.json(
      { ok: false, message: 'Sign in to use the editor chat.' },
      { status: 401 },
    );
  }
  if (!rateLimit(`chat:${session.email}`)) {
    return Response.json(
      { ok: false, message: 'Too many editor requests. Try again later.' },
      { status: 429 },
    );
  }

  const body = (await request.json()) as { message?: string };
  const message = body.message?.trim() ?? '';
  if (!message) {
    return Response.json(
      { ok: false, message: 'Enter a content change request.' },
      { status: 400 },
    );
  }

  try {
    const result = await runEditorChat(message);
    audit({
      action: 'chat',
      email: session.email,
      proposal: result.proposal?.path,
    });
    return Response.json({ ok: true, ...result });
  } catch (error) {
    audit({
      action: 'chat-failed',
      email: session.email,
      message: error instanceof Error ? error.message : 'unknown',
    });
    return Response.json(
      {
        ok: false,
        message:
          error instanceof Error
            ? error.message
            : 'The editor chat could not complete that request.',
      },
      { status: 500 },
    );
  }
};
