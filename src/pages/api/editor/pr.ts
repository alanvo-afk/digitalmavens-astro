import type { APIRoute } from 'astro';
import {
  applyProposedEdit,
  assertContentPath,
  readContentFile,
} from '../../../lib/editor-content';
import {
  EditorPullRequestError,
  openContentPullRequest,
} from '../../../lib/editor-github';
import { audit, rateLimit, readEditorSession } from '../../../lib/editor-auth';

export const prerender = false;

export const POST: APIRoute = async ({ request }) => {
  const session = readEditorSession(request.headers.get('cookie'));
  if (!session) {
    return Response.json(
      { ok: false, message: 'Sign in to open a content pull request.' },
      { status: 401 },
    );
  }
  if (!rateLimit(`pr:${session.email}`, 8)) {
    return Response.json(
      {
        ok: false,
        message: 'Too many pull request attempts. Try again later.',
      },
      { status: 429 },
    );
  }

  const body = (await request.json()) as {
    path?: string;
    after?: string;
    summary?: string;
  };

  try {
    const path = assertContentPath(body.path ?? '');
    const current = await readContentFile(path);
    const after = applyProposedEdit(current, body.after ?? '').after;
    if (after === current) {
      return Response.json(
        { ok: false, message: 'The proposed content is missing or unchanged.' },
        { status: 400 },
      );
    }
    const summary = body.summary?.trim() || `Update ${path}`;
    const pull = await openContentPullRequest(
      { path, before: current, after, summary },
      session.email,
    );
    audit({
      action: 'pull-request',
      email: session.email,
      path,
      url: pull.url,
    });
    return Response.json({ ok: true, ...pull });
  } catch (error) {
    audit({
      action: 'pull-request-failed',
      email: session.email,
      message: error instanceof Error ? error.message : 'unknown',
    });
    const status = error instanceof EditorPullRequestError ? error.status : 500;
    return Response.json(
      {
        ok: false,
        message:
          error instanceof Error
            ? error.message
            : 'The pull request could not be opened.',
      },
      { status },
    );
  }
};
