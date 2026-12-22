import { readServerEnv } from './server-env';
import {
  applyProposedEdit,
  listContentFiles,
  readContentFile,
} from './editor-content';

export type EditorProposal = {
  path: string;
  before: string;
  after: string;
  summary: string;
};

type ChatMessage = {
  role: 'system' | 'user' | 'assistant' | 'tool';
  content: string;
  tool_call_id?: string;
  tool_calls?: {
    id: string;
    type: 'function';
    function: { name: string; arguments: string };
  }[];
};

const tools = [
  {
    type: 'function',
    function: {
      name: 'list_content',
      description: 'List editable Markdown files in src/content.',
      parameters: { type: 'object', properties: {} },
    },
  },
  {
    type: 'function',
    function: {
      name: 'read_content',
      description: 'Read one content file.',
      parameters: {
        type: 'object',
        properties: { path: { type: 'string' } },
        required: ['path'],
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'propose_content',
      description:
        'Propose a full-file replacement for one content Markdown file.',
      parameters: {
        type: 'object',
        properties: {
          path: { type: 'string' },
          after: { type: 'string' },
          summary: { type: 'string' },
        },
        required: ['path', 'after', 'summary'],
      },
    },
  },
];

const openRouterBaseUrl = 'https://openrouter.ai/api/v1';
const openRouterModel = 'openrouter/free';
const openRouterFallbacks = [
  'openrouter/free',
  'google/gemma-4-31b-it:free',
  'nvidia/nemotron-3.5-lightning:free',
  'z-ai/glm-5.3:free',
];
const openAiBaseUrl = 'https://api.openai.com/v1';
const openAiModel = 'gpt-4.1-mini';
const grokBaseUrl = 'https://api.grok.com/v1';
const grokModel = 'grok-4.7';

const grokTools = tools.map((tool) => ({
  type: 'function' as const,
  name: tool.function.name,
  description: tool.function.description,
  parameters: tool.function.parameters,
}));

type ModelPayload = {
  error?: {
    message?: string;
    code?: number | string;
    metadata?: { raw?: string; provider_name?: string };
  };
  choices?: { message: ChatMessage }[];
};

function modelCandidates(model: string, usingOpenRouter: boolean): string[] {
  if (!usingOpenRouter) return [model];
  return [
    model,
    ...openRouterFallbacks.filter((candidate) => candidate !== model),
  ];
}

function modelError(payload: ModelPayload, status: number): string {
  const detail = [
    payload.error?.message,
    payload.error?.metadata?.provider_name,
    payload.error?.metadata?.raw,
  ]
    .filter(Boolean)
    .join(' — ');
  return detail
    ? `The model request failed: ${detail}`
    : `The model request failed (${status}).`;
}

function canFallback(status: number): boolean {
  return status !== 401 && status !== 403;
}

function grokModelName(configured: string | undefined): string {
  if (!configured || configured.includes('/') || configured.endsWith(':free')) {
    return grokModel;
  }
  return configured;
}

export function editorModelConfig() {
  const xaiKey = readServerEnv('XAI_API_KEY');
  if (xaiKey) {
    const configuredBase = readServerEnv('EDITOR_MODEL_BASE_URL');
    const baseUrl = (
      configuredBase && !configuredBase.includes('openrouter.ai')
        ? configuredBase
        : grokBaseUrl
    ).replace(/\/+$/, '');
    return {
      apiKey: xaiKey,
      baseUrl,
      model: grokModelName(readServerEnv('EDITOR_MODEL')),
      usingOpenRouter: false,
      usingGrok: true,
    };
  }

  const openRouterKey =
    readServerEnv('EDITOR_MODEL_API_KEY') ??
    readServerEnv('OPENROUTER_API_KEY');
  const openAiKey = readServerEnv('OPENAI_API_KEY');
  const apiKey = openRouterKey ?? openAiKey;
  const usingOpenRouter = Boolean(openRouterKey) || !openAiKey;
  const baseUrl = (
    readServerEnv('EDITOR_MODEL_BASE_URL') ??
    (usingOpenRouter ? openRouterBaseUrl : openAiBaseUrl)
  ).replace(/\/+$/, '');

  return {
    apiKey,
    baseUrl,
    model:
      readServerEnv('EDITOR_MODEL') ??
      (usingOpenRouter ? openRouterModel : openAiModel),
    usingOpenRouter: baseUrl.includes('openrouter.ai'),
    usingGrok: baseUrl.includes('api.grok.com') || baseUrl.includes('api.x.ai'),
  };
}

async function runTool(
  name: string,
  rawArgs: string,
): Promise<{ result: string; proposal?: EditorProposal }> {
  const args = JSON.parse(rawArgs || '{}') as Record<string, string>;
  if (name === 'list_content') {
    const files = await listContentFiles();
    return { result: JSON.stringify(files) };
  }
  if (name === 'read_content') {
    return { result: await readContentFile(args.path) };
  }
  if (name === 'propose_content') {
    try {
      const before = await readContentFile(args.path);
      const edit = applyProposedEdit(before, args.after ?? '');
      return {
        result: 'Proposal recorded for human review.',
        proposal: {
          path: args.path,
          before: edit.before,
          after: edit.after,
          summary: args.summary,
        },
      };
    } catch (error) {
      return {
        result:
          error instanceof Error
            ? error.message
            : 'The proposed content change was invalid.',
      };
    }
  }
  throw new Error('That tool is not allowed.');
}

type GrokOutputItem = {
  type?: string;
  call_id?: string;
  name?: string;
  arguments?: string;
  content?: { type?: string; text?: string }[];
};

type GrokPayload = {
  error?: { message?: string };
  output?: GrokOutputItem[];
  output_text?: string;
};

function grokReply(payload: GrokPayload): string {
  if (payload.output_text?.trim()) return payload.output_text;
  return (payload.output ?? [])
    .filter((item) => item.type === 'message')
    .flatMap((item) => item.content ?? [])
    .filter((part) => part.type === 'output_text' && part.text)
    .map((part) => part.text)
    .join('\n');
}

async function runGrokEditorChat(
  message: string,
  apiKey: string,
  baseUrl: string,
  model: string,
): Promise<{
  reply: string;
  proposal?: EditorProposal;
  configured: boolean;
}> {
  const input: unknown[] = [
    {
      role: 'system',
      content:
        'You help Digital Mavens editors change website content. Use Australian English. You may only read src/content Markdown and propose a full-file replacement. Do not change layout, redirects, forms, DNS, hosting, or dependencies. Keep frontmatter valid. A person must approve the pull request.',
    },
    { role: 'user', content: message },
  ];
  let proposal: EditorProposal | undefined;

  for (let step = 0; step < 6; step += 1) {
    let response: Response;
    try {
      response = await fetch(`${baseUrl}/responses`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${apiKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          model,
          input,
          tools: grokTools,
          reasoning: { effort: 'low' },
          store: false,
          include: ['reasoning.encrypted_content'],
        }),
        signal: AbortSignal.timeout(90000),
      });
    } catch (error) {
      throw new Error('The model request timed out.', { cause: error });
    }

    const payload = (await response.json()) as GrokPayload;
    if (!response.ok) {
      throw new Error(
        payload.error?.message
          ? `The model request failed: ${payload.error.message}`
          : `The model request failed (${response.status}).`,
      );
    }

    const calls = (payload.output ?? []).filter(
      (item) => item.type === 'function_call' && item.call_id && item.name,
    );
    if (!calls.length) {
      return {
        configured: true,
        reply: grokReply(payload) || 'I could not draft a reply.',
        proposal,
      };
    }

    input.push(...(payload.output ?? []));
    for (const call of calls) {
      const toolResult = await runTool(call.name ?? '', call.arguments ?? '{}');
      if (toolResult.proposal) proposal = toolResult.proposal;
      input.push({
        type: 'function_call_output',
        call_id: call.call_id,
        output: toolResult.result,
      });
    }
  }

  return {
    configured: true,
    reply: 'I stopped after several tool calls. Please try a narrower request.',
    proposal,
  };
}

export async function runEditorChat(message: string): Promise<{
  reply: string;
  proposal?: EditorProposal;
  configured: boolean;
}> {
  const { apiKey, baseUrl, model, usingOpenRouter, usingGrok } =
    editorModelConfig();
  const candidates = modelCandidates(model, usingOpenRouter);
  if (!apiKey) {
    return {
      configured: false,
      reply:
        'The editor chat is ready, but the model API key is not configured yet. Add XAI_API_KEY, OPENROUTER_API_KEY, EDITOR_MODEL_API_KEY, or OPENAI_API_KEY in the staging environment.',
    };
  }
  if (usingGrok) {
    return runGrokEditorChat(message, apiKey, baseUrl, model);
  }

  const messages: ChatMessage[] = [
    {
      role: 'system',
      content:
        'You help Digital Mavens editors change website content. Use Australian English. You may only read src/content Markdown and propose a full-file replacement. Do not change layout, redirects, forms, DNS, hosting, or dependencies. Keep frontmatter valid. A person must approve the pull request.',
    },
    { role: 'user', content: message },
  ];

  let proposal: EditorProposal | undefined;

  for (let step = 0; step < 6; step += 1) {
    let payload: ModelPayload | undefined;
    let lastError = 'The model request failed.';

    for (const candidate of candidates) {
      try {
        const response = await fetch(`${baseUrl}/chat/completions`, {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${apiKey}`,
            'Content-Type': 'application/json',
            ...(usingOpenRouter
              ? {
                  'HTTP-Referer': 'https://digitalmavens.com.au',
                  'X-Title': 'Digital Mavens editor chat',
                }
              : {}),
          },
          body: JSON.stringify({
            model: candidate,
            messages,
            tools,
            tool_choice: 'auto',
          }),
          signal: AbortSignal.timeout(45000),
        });
        payload = (await response.json()) as ModelPayload;
        if (response.ok) break;
        lastError = modelError(payload, response.status);
        if (!usingOpenRouter || !canFallback(response.status)) {
          throw new Error(lastError);
        }
      } catch (error) {
        if (error instanceof Error && error.message.startsWith('The model')) {
          throw error;
        }
        lastError = 'The model request timed out.';
        if (!usingOpenRouter) {
          throw new Error(lastError, { cause: error });
        }
      }
      payload = undefined;
    }

    if (!payload) {
      throw new Error(lastError);
    }
    const assistant = payload.choices?.[0]?.message;
    if (!assistant) {
      throw new Error('The model returned an empty response.');
    }
    messages.push(assistant);
    if (!assistant.tool_calls?.length) {
      return {
        configured: true,
        reply: assistant.content || 'I could not draft a reply.',
        proposal,
      };
    }
    for (const call of assistant.tool_calls) {
      const toolResult = await runTool(
        call.function.name,
        call.function.arguments,
      );
      if (toolResult.proposal) proposal = toolResult.proposal;
      messages.push({
        role: 'tool',
        tool_call_id: call.id,
        content: toolResult.result,
      });
    }
  }

  return {
    configured: true,
    reply: 'I stopped after several tool calls. Please try a narrower request.',
    proposal,
  };
}
