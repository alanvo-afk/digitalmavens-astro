import { execFileSync } from 'node:child_process';
import { readServerEnv } from './server-env';
import { assertContentPath } from './editor-content';

type Proposal = {
  path: string;
  before: string;
  after: string;
  summary: string;
};

export class EditorPullRequestError extends Error {
  status: number;

  constructor(message: string, status: number) {
    super(message);
    this.name = 'EditorPullRequestError';
    this.status = status;
  }
}

export function githubFailureDetail(status: number, body: string): string {
  try {
    const parsed = JSON.parse(body) as { message?: string };
    if (parsed.message?.trim()) return `${status} ${parsed.message.trim()}`;
  } catch {
    // GitHub sometimes returns plain text.
  }
  const text = body.trim().slice(0, 180);
  return text ? `${status} ${text}` : String(status);
}

function localGithubToken(): string | undefined {
  try {
    const token = execFileSync('gh', ['auth', 'token'], {
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'ignore'],
      windowsHide: true,
    }).trim();
    return token || undefined;
  } catch {
    return undefined;
  }
}

function githubToken(): string | undefined {
  return (
    readServerEnv('GITHUB_TOKEN') ??
    readServerEnv('GH_TOKEN') ??
    localGithubToken()
  );
}

async function github(
  path: string,
  init: RequestInit & { token: string },
): Promise<Response> {
  const { token, ...rest } = init;
  return fetch(`https://api.github.com${path}`, {
    ...rest,
    headers: {
      Accept: 'application/vnd.github+json',
      Authorization: `Bearer ${token}`,
      'X-GitHub-Api-Version': '2022-11-28',
      ...(rest.headers ?? {}),
    },
  });
}

async function fail(action: string, response: Response, status = 502) {
  const detail = githubFailureDetail(response.status, await response.text());
  throw new EditorPullRequestError(`${action} ${detail}`, status);
}

async function repositoryExists(
  token: string,
  repository: string,
): Promise<boolean> {
  const response = await github(`/repos/${repository}`, { token });
  return response.ok;
}

async function resolveRepository(token: string): Promise<string> {
  const configured = readServerEnv('GITHUB_REPOSITORY');
  const candidates: string[] = [];
  if (configured) candidates.push(configured);

  const userResponse = await github('/user', { token });
  if (userResponse.ok) {
    const user = (await userResponse.json()) as { login?: string };
    const name = configured?.split('/')[1] || 'digitalmavens-astro';
    if (user.login) candidates.push(`${user.login}/${name}`);
  }
  candidates.push('alanvo-afk/digitalmavens-astro');

  const tried: string[] = [];
  for (const repository of candidates) {
    if (tried.includes(repository)) continue;
    tried.push(repository);
    if (await repositoryExists(token, repository)) return repository;
  }

  throw new EditorPullRequestError(
    `Could not find a GitHub repository to open the pull request. Checked ${tried.join(', ')}.`,
    503,
  );
}

async function seedEmptyRepository(
  token: string,
  repository: string,
  filePath: string,
  before: string,
): Promise<string> {
  const seed = await github(`/repos/${repository}/contents/${filePath}`, {
    token,
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      message: 'content: add current file before editor proposal',
      content: Buffer.from(before, 'utf8').toString('base64'),
    }),
  });
  if (!seed.ok) {
    await fail(`Could not create the first commit on ${repository}.`, seed);
  }

  const repoResponse = await github(`/repos/${repository}`, { token });
  if (!repoResponse.ok) {
    await fail(
      `Could not read ${repository} after creating main.`,
      repoResponse,
    );
  }
  const repo = (await repoResponse.json()) as {
    default_branch?: string | null;
  };
  return repo.default_branch || 'main';
}

export async function openContentPullRequest(
  proposal: Proposal,
  email: string,
): Promise<{ url: string; branch: string }> {
  const token = githubToken();
  if (!token) {
    throw new EditorPullRequestError(
      'GitHub credentials are not configured, so a pull request cannot be opened yet. Set GITHUB_TOKEN, or sign in with the GitHub CLI.',
      503,
    );
  }

  const filePath = assertContentPath(proposal.path);
  const repository = await resolveRepository(token);
  const repoResponse = await github(`/repos/${repository}`, { token });
  if (!repoResponse.ok) {
    await fail(`Could not read ${repository}.`, repoResponse);
  }
  const repo = (await repoResponse.json()) as {
    default_branch?: string | null;
  };

  let base = repo.default_branch || 'main';
  let baseRef = await github(`/repos/${repository}/git/ref/heads/${base}`, {
    token,
  });
  if (!baseRef.ok) {
    const detail = githubFailureDetail(baseRef.status, await baseRef.text());
    if (baseRef.status === 409 || /empty/i.test(detail)) {
      base = await seedEmptyRepository(
        token,
        repository,
        filePath,
        proposal.before,
      );
      baseRef = await github(`/repos/${repository}/git/ref/heads/${base}`, {
        token,
      });
      if (!baseRef.ok) {
        await fail(
          `Could not read the ${base} branch from ${repository}.`,
          baseRef,
        );
      }
    } else {
      throw new EditorPullRequestError(
        `Could not read the ${base} branch from ${repository}. ${detail}`,
        502,
      );
    }
  }
  const main = (await baseRef.json()) as { object: { sha: string } };
  const branch = `editor/${Date.now()}`;

  const createRef = await github(`/repos/${repository}/git/refs`, {
    token,
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      ref: `refs/heads/${branch}`,
      sha: main.object.sha,
    }),
  });
  if (!createRef.ok) {
    await fail('Could not create the editor branch.', createRef);
  }

  const currentFile = await github(
    `/repos/${repository}/contents/${filePath}?ref=${base}`,
    { token },
  );
  const current = currentFile.ok
    ? ((await currentFile.json()) as { sha: string })
    : undefined;

  const update = await github(`/repos/${repository}/contents/${filePath}`, {
    token,
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      message: `content: ${proposal.summary}`,
      content: Buffer.from(proposal.after, 'utf8').toString('base64'),
      branch,
      sha: current?.sha,
    }),
  });
  if (!update.ok) {
    await fail('Could not commit the proposed content change.', update);
  }

  const pull = await github(`/repos/${repository}/pulls`, {
    token,
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      title: proposal.summary,
      head: branch,
      base,
      body: [
        `Proposed by ${email} through the staging editor chat.`,
        '',
        'This pull request changes content only. A person still needs to review and merge it.',
        'Layout, redirects, forms, tracking, and hosting stay out of scope.',
      ].join('\n'),
    }),
  });
  if (!pull.ok) {
    await fail('Could not open the pull request.', pull);
  }
  const created = (await pull.json()) as { html_url: string };
  return { url: created.html_url, branch };
}
