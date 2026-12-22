export type ServiceImage = {
  alt: string;
  src: string;
  href?: string;
};

export type ServiceLink = {
  label: string;
  href: string;
};

export type ServiceBlock =
  | { type: 'paragraph'; text: string }
  | { type: 'list'; items: string[] }
  | { type: 'image'; image: ServiceImage };

export type ServiceCard = {
  icon?: ServiceImage;
  title: string;
  body?: string;
};

export type ServiceTab = {
  label: string;
  blocks: ServiceBlock[];
};

export type ServiceSection =
  | {
      type: 'logos';
      label?: string;
      images: ServiceImage[];
      tone: 'navy' | 'deep';
    }
  | {
      type: 'cards';
      eyebrow?: string;
      title?: string;
      cards: ServiceCard[];
      tone: 'navy' | 'deep';
    }
  | {
      type: 'stats';
      items: { value: string; label: string }[];
    }
  | {
      type: 'tabs';
      title: string;
      tabs: ServiceTab[];
    }
  | {
      type: 'copy';
      eyebrow?: string;
      title?: string;
      blocks: ServiceBlock[];
      tone: 'navy' | 'deep';
    }
  | {
      type: 'showcase';
      eyebrow?: string;
      title: string;
      image?: ServiceImage;
      heading?: string;
      href?: string;
      body?: string;
      cta?: ServiceLink;
    }
  | {
      type: 'reviews';
      eyebrow?: string;
      title?: string;
      items: {
        logo?: ServiceImage;
        name: string;
        quote: string;
        rating: number;
      }[];
    }
  | {
      type: 'faq';
      eyebrow?: string;
      title?: string;
      items: { question: string; blocks: ServiceBlock[] }[];
    }
  | {
      type: 'cta';
      title: string;
      body?: string;
      button?: ServiceLink;
    };

export type ServicePageModel = {
  eyebrow: string;
  heading: string;
  paragraphs: string[];
  button?: ServiceLink;
  logos: ServiceImage[];
  image?: ServiceImage;
  sections: ServiceSection[];
};

type Token =
  | { kind: 'heading'; text: string }
  | { kind: 'text'; text: string }
  | { kind: 'images'; images: ServiceImage[] }
  | { kind: 'list'; items: string[] }
  | { kind: 'link'; link: ServiceLink };

const SECTION_MARKERS = new Set([
  'trusted by',
  'platforms we work with',
  'platform partners',
  'services',
  'where we can help',
  'showcase',
  'reviews',
  'our approach',
  'chat to the chief',
  'contact us',
  'faqs',
  'some of our work',
  'our digital strategy work',
  'our shopify work',
  'our ecommerce development work',
  'our web development work',
]);

export function parseServicePage(
  body: string,
  meta: { title: string; heading?: string },
): ServicePageModel {
  const tokens = tokenize(body);
  const hero = takeHero(tokens, meta);
  const sections = takeSections(tokens.slice(hero.consumed));
  return { ...hero.model, sections };
}

export function renderInline(text: string): string {
  const escaped = text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
  return escaped
    .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
    .replace(/\[([^\]]+)\]\(([^)]+)\)/g, '<a href="$2">$1</a>');
}

function tokenize(body: string): Token[] {
  const chunks = body
    .replace(/\r\n/g, '\n')
    .split(/\n{2,}/)
    .map((chunk) => chunk.trim())
    .filter(Boolean);

  const tokens: Token[] = [];
  for (const chunk of chunks) {
    const lines = chunk
      .split('\n')
      .map((line) => line.trim())
      .filter(Boolean);
    if (lines.length === 0) continue;

    if (lines.every((line) => /^[-*]\s+/.test(line))) {
      tokens.push({
        kind: 'list',
        items: lines.map((line) => line.replace(/^[-*]\s+/, '')),
      });
      continue;
    }

    const images = extractImages(chunk);
    const withoutImages = chunk
      .replace(/\[!\[[^\]]*]\([^)]+\)\]\([^)]+\)/g, '')
      .replace(/!\[[^\]]*]\([^)]+\)/g, '')
      .trim();
    if (images.length > 0 && withoutImages.length === 0) {
      tokens.push({ kind: 'images', images });
      continue;
    }

    const heading = chunk.match(/^#{1,3}\s+([\s\S]+)$/);
    if (heading) {
      tokens.push({ kind: 'heading', text: clean(heading[1]) });
      continue;
    }

    const link = chunk.match(/^\[([^\]]+)\]\(([^)]+)\)$/);
    if (link) {
      tokens.push({
        kind: 'link',
        link: { label: clean(link[1]), href: link[2] },
      });
      continue;
    }

    tokens.push({ kind: 'text', text: clean(chunk) });
  }
  return tokens;
}

function takeHero(
  tokens: Token[],
  meta: { title: string; heading?: string },
): { model: Omit<ServicePageModel, 'sections'>; consumed: number } {
  const paragraphs: string[] = [];
  const logos: ServiceImage[] = [];
  const headingParts: string[] = [];
  let eyebrow = meta.title;
  let button: ServiceLink | undefined;
  let image: ServiceImage | undefined;
  let consumed = 0;
  let sawTitle = false;

  for (let index = 0; index < tokens.length; index += 1) {
    const token = tokens[index];
    consumed = index + 1;

    if (token.kind === 'images') {
      const hero = token.images.find((item) => isHeroImage(item.src));
      const logoImages = token.images.filter((item) => !isHeroImage(item.src));
      if (logoImages.length > 0 && !hero) {
        logos.push(...logoImages);
        continue;
      }
      if (hero) {
        image = hero;
        if (paragraphs.length > 0) break;
        continue;
      }
    }

    if (token.kind === 'link') {
      button = token.link;
      continue;
    }

    if (token.kind !== 'text' && token.kind !== 'heading') {
      continue;
    }

    const text = token.text;
    if (sameText(text, meta.title) || sameText(text, meta.heading ?? '')) {
      sawTitle = true;
      continue;
    }

    if (isShortLabel(text) && !sawTitle && paragraphs.length === 0) {
      eyebrow = text;
      sawTitle = true;
      continue;
    }

    if (
      isShortLabel(text) &&
      paragraphs.length === 0 &&
      headingParts.join(' ').length < 80
    ) {
      headingParts.push(text);
      continue;
    }

    if (
      paragraphs.length > 0 &&
      (isSectionMarker(text) || token.kind === 'heading' || isShortLabel(text))
    ) {
      consumed = index;
      break;
    }

    paragraphs.push(text);
  }

  const joinedHeading = headingParts.join(' ');
  const heading =
    meta.heading &&
    (joinedHeading.length === 0 || sameText(meta.heading, joinedHeading))
      ? meta.heading
      : joinedHeading || meta.heading || meta.title;

  return {
    consumed,
    model: {
      eyebrow,
      heading,
      paragraphs,
      button,
      logos,
      image,
    },
  };
}

function takeSections(tokens: Token[]): ServiceSection[] {
  const sections: ServiceSection[] = [];
  let index = 0;
  let tone: 'navy' | 'deep' = 'deep';

  while (index < tokens.length) {
    const token = tokens[index];

    if (
      token.kind === 'images' &&
      token.images.every((image) => isLogo(image.src))
    ) {
      sections.push({
        type: 'logos',
        images: token.images,
        tone,
      });
      index += 1;
      continue;
    }

    const label = tokenText(token);
    if (label && isLogoLabel(label)) {
      const images = collectFollowingLogos(tokens, index + 1);
      if (images.images.length > 0) {
        sections.push({
          type: 'logos',
          label,
          images: images.images,
          tone: 'navy',
        });
        tone = 'deep';
        index = images.next;
        continue;
      }
    }

    if (label && /^faqs$/i.test(label)) {
      const faq = takeFaq(tokens, index);
      sections.push(faq.section);
      index = faq.next;
      tone = 'deep';
      continue;
    }

    if (label && /^reviews$/i.test(label)) {
      const reviews = takeReviews(tokens, index);
      sections.push(reviews.section);
      index = reviews.next;
      continue;
    }

    if (label && /^(showcase|some of our work)$/i.test(label)) {
      const showcase = takeShowcase(tokens, index);
      sections.push(showcase.section);
      index = showcase.next;
      tone = 'navy';
      continue;
    }

    if (label && /^(chat to the chief|contact us)$/i.test(label)) {
      const cta = takeCta(tokens, index);
      sections.push(cta.section);
      index = cta.next;
      continue;
    }

    if (label && /^platform partners$/i.test(label)) {
      const partners = takePartners(tokens, index);
      sections.push(...partners.sections);
      index = partners.next;
      tone = 'navy';
      continue;
    }

    const cards = takeCards(tokens, index);
    if (cards) {
      sections.push({ ...cards.section, tone });
      index = cards.next;
      tone = tone === 'deep' ? 'navy' : 'deep';
      continue;
    }

    const stats = takeStats(tokens, index);
    if (stats) {
      sections.push(stats.section);
      index = stats.next;
      continue;
    }

    const tabs = takeTabs(tokens, index);
    if (tabs) {
      sections.push(tabs.section);
      index = tabs.next;
      tone = 'deep';
      continue;
    }

    if (token.kind === 'link') {
      sections.push({
        type: 'cta',
        title: token.link.label,
        button: token.link,
      });
      index += 1;
      continue;
    }

    const copy = takeCopy(tokens, index, tone);
    sections.push(copy.section);
    index = copy.next;
    tone = tone === 'deep' ? 'navy' : 'deep';
  }

  return sections;
}

function takeCards(
  tokens: Token[],
  start: number,
): {
  section: Extract<ServiceSection, { type: 'cards' }>;
  next: number;
} | null {
  let index = start;
  let eyebrow: string | undefined;
  let title: string | undefined;
  const first = tokenText(tokens[index]);
  if (first && /^(services|where we can help)$/i.test(first)) {
    eyebrow = first;
    index += 1;
  }

  const maybeTitle = tokenText(tokens[index]);
  if (
    maybeTitle &&
    (tokens[index]?.kind === 'heading' || isShortLabel(maybeTitle)) &&
    looksLikeCardStart(tokens, index + 1)
  ) {
    title = maybeTitle;
    index += 1;
  } else if (!looksLikeCardStart(tokens, index)) {
    return null;
  }

  const cards: ServiceCard[] = [];
  while (index < tokens.length && looksLikeCardStart(tokens, index)) {
    let icon: ServiceImage | undefined;
    if (tokens[index]?.kind === 'images') {
      icon = (tokens[index] as Extract<Token, { kind: 'images' }>).images[0];
      index += 1;
    }
    const cardTitle = tokenText(tokens[index]);
    if (!cardTitle) break;
    index += 1;
    let body: string | undefined;
    const nextText = tokenText(tokens[index]);
    if (
      nextText &&
      tokens[index]?.kind === 'text' &&
      !isShortLabel(nextText) &&
      !looksLikeCardStart(tokens, index)
    ) {
      body = nextText;
      index += 1;
    }
    cards.push({ icon, title: stripBold(cardTitle), body });
  }

  if (cards.length < 2) return null;
  return {
    section: { type: 'cards', eyebrow, title, cards, tone: 'deep' },
    next: index,
  };
}

function takeStats(
  tokens: Token[],
  start: number,
): {
  section: Extract<ServiceSection, { type: 'stats' }>;
  next: number;
} | null {
  const items: { value: string; label: string }[] = [];
  let index = start;
  while (index + 1 < tokens.length) {
    const value = tokenText(tokens[index]);
    const label = tokenText(tokens[index + 1]);
    if (!value || !label || !isStatValue(value) || !isShortLabel(label)) break;
    items.push({ value, label });
    index += 2;
  }
  if (items.length < 2) return null;
  return { section: { type: 'stats', items }, next: index };
}

function takeTabs(
  tokens: Token[],
  start: number,
): { section: Extract<ServiceSection, { type: 'tabs' }>; next: number } | null {
  const title = tokenText(tokens[start]);
  if (!title || !(tokens[start]?.kind === 'heading' || isShortLabel(title))) {
    return null;
  }

  const labels: string[] = [];
  let index = start + 1;
  while (index < tokens.length) {
    const text = tokenText(tokens[index]);
    if (!text || !isShortLabel(text) || isSectionMarker(text)) break;
    labels.push(text);
    index += 1;
  }
  if (labels.length < 2) return null;

  const repeatAt = findLabel(tokens, labels[0], index);
  if (repeatAt === -1) return null;

  const tabs: ServiceTab[] = [];
  let cursor = repeatAt;
  for (let labelIndex = 0; labelIndex < labels.length; labelIndex += 1) {
    const label = labels[labelIndex];
    if (!sameLabel(tokenText(tokens[cursor]) ?? '', label)) break;
    cursor += 1;
    const blocks: ServiceBlock[] = [];
    while (cursor < tokens.length) {
      const text = tokenText(tokens[cursor]);
      if (text && labels.some((item) => sameLabel(item, text))) break;
      if (text && isSectionMarker(text)) break;
      if (tokens[cursor]?.kind === 'link' && labelIndex === labels.length - 1) {
        break;
      }
      blocks.push(...tokenToBlocks(tokens[cursor]));
      cursor += 1;
    }
    tabs.push({ label, blocks });
  }

  if (tabs.length < 2) return null;

  while (cursor < tokens.length) {
    const text = tokenText(tokens[cursor]);
    if (text && isSectionMarker(text)) break;
    if (tokens[cursor]?.kind === 'link') {
      cursor += 1;
      break;
    }
    cursor += 1;
  }

  return {
    section: { type: 'tabs', title, tabs },
    next: cursor,
  };
}

function takePartners(
  tokens: Token[],
  start: number,
): { sections: ServiceSection[]; next: number } {
  let index = start + 1;
  const blocks: ServiceBlock[] = [];
  let title: string | undefined;
  while (index < tokens.length) {
    const token = tokens[index];
    if (token.kind === 'images') break;
    const text = tokenText(token);
    if (text && isSectionMarker(text)) break;
    if (!title && text && (token.kind === 'heading' || isShortLabel(text))) {
      title = text;
    } else if (text) {
      blocks.push({ type: 'paragraph', text });
    }
    index += 1;
  }
  const images =
    tokens[index]?.kind === 'images'
      ? (tokens[index] as Extract<Token, { kind: 'images' }>).images
      : [];
  if (images.length > 0) index += 1;

  const sections: ServiceSection[] = [
    {
      type: 'copy',
      eyebrow: 'Platform Partners',
      title,
      blocks,
      tone: 'navy',
    },
  ];
  if (images.length > 0) {
    sections.push({ type: 'logos', images, tone: 'navy' });
  }
  return { sections, next: index };
}

function takeShowcase(
  tokens: Token[],
  start: number,
): { section: Extract<ServiceSection, { type: 'showcase' }>; next: number } {
  let index = start + 1;
  const eyebrow = tokenText(tokens[start]) ?? 'Showcase';
  let title = 'Our Work';
  let image: ServiceImage | undefined;
  let heading: string | undefined;
  let href: string | undefined;
  let body: string | undefined;
  let cta: ServiceLink | undefined;

  const maybeTitle = tokenText(tokens[index]);
  if (
    maybeTitle &&
    (tokens[index]?.kind === 'heading' || isShortLabel(maybeTitle))
  ) {
    title = maybeTitle;
    index += 1;
  }

  while (index < tokens.length) {
    const token = tokens[index];
    const text = tokenText(token);
    if (text && isSectionMarker(text) && !sameText(text, title)) break;
    if (token.kind === 'images' && !image) {
      image = token.images[0];
    } else if (token.kind === 'link') {
      if (/view more/i.test(token.link.label)) cta = token.link;
      else {
        heading = token.link.label;
        href = token.link.href;
      }
    } else if (
      text &&
      !heading &&
      (token.kind === 'heading' || isShortLabel(text))
    ) {
      heading = text;
    } else if (text && !body) {
      body = text;
    }
    index += 1;
    if (cta) break;
  }

  return {
    section: {
      type: 'showcase',
      eyebrow,
      title,
      image,
      heading,
      href,
      body,
      cta,
    },
    next: index,
  };
}

function takeReviews(
  tokens: Token[],
  start: number,
): { section: Extract<ServiceSection, { type: 'reviews' }>; next: number } {
  let index = start + 1;
  let title: string | undefined;
  const maybeTitle = tokenText(tokens[index]);
  if (maybeTitle && isShortLabel(maybeTitle)) {
    title = maybeTitle;
    index += 1;
  }

  const items: {
    logo?: ServiceImage;
    name: string;
    quote: string;
    rating: number;
  }[] = [];
  while (index < tokens.length) {
    const text = tokenText(tokens[index]);
    if (text && isSectionMarker(text)) break;
    let logo: ServiceImage | undefined;
    if (tokens[index]?.kind === 'images') {
      logo = (tokens[index] as Extract<Token, { kind: 'images' }>).images.find(
        (image) => !/star/i.test(image.src),
      );
      index += 1;
    }
    const name = tokenText(tokens[index]);
    if (!name || !isShortLabel(name)) break;
    index += 1;
    let rating = 5;
    if (tokens[index]?.kind === 'images') {
      const stars = (
        tokens[index] as Extract<Token, { kind: 'images' }>
      ).images.filter((image) => /star/i.test(image.src)).length;
      if (stars > 0) rating = stars;
      index += 1;
    }
    const quote = tokenText(tokens[index]);
    if (!quote) break;
    items.push({ logo, name, quote, rating });
    index += 1;
  }

  return {
    section: { type: 'reviews', eyebrow: 'Reviews', title, items },
    next: index,
  };
}

function takeFaq(
  tokens: Token[],
  start: number,
): { section: Extract<ServiceSection, { type: 'faq' }>; next: number } {
  let index = start + 1;
  let title: string | undefined;
  const maybeTitle = tokenText(tokens[index]);
  if (maybeTitle && !maybeTitle.endsWith('?')) {
    title = maybeTitle;
    index += 1;
  }

  const items: { question: string; blocks: ServiceBlock[] }[] = [];
  while (index < tokens.length) {
    const question = tokenText(tokens[index]);
    if (!question) break;
    if (isSectionMarker(question) && !question.endsWith('?')) break;
    if (!question.endsWith('?')) break;
    index += 1;
    const blocks: ServiceBlock[] = [];
    while (index < tokens.length) {
      const next = tokenText(tokens[index]);
      if (next?.endsWith('?')) break;
      if (next && isSectionMarker(next)) break;
      blocks.push(...tokenToBlocks(tokens[index]));
      index += 1;
    }
    items.push({ question, blocks });
  }

  return {
    section: { type: 'faq', eyebrow: 'FAQs', title, items },
    next: index,
  };
}

function takeCta(
  tokens: Token[],
  start: number,
): { section: Extract<ServiceSection, { type: 'cta' }>; next: number } {
  let index = start;
  const title = tokenText(tokens[index]) ?? 'Contact Us';
  index += 1;
  let body: string | undefined;
  let button: ServiceLink | undefined;
  while (index < tokens.length) {
    const token = tokens[index];
    if (token.kind === 'link') {
      button = token.link;
      index += 1;
      break;
    }
    const text = tokenText(token);
    if (text && isSectionMarker(text)) break;
    if (text && !body) body = text;
    index += 1;
  }
  return {
    section: { type: 'cta', title, body, button },
    next: index,
  };
}

function takeCopy(
  tokens: Token[],
  start: number,
  tone: 'navy' | 'deep',
): { section: Extract<ServiceSection, { type: 'copy' }>; next: number } {
  let index = start;
  let eyebrow: string | undefined;
  let title: string | undefined;
  const blocks: ServiceBlock[] = [];
  const first = tokenText(tokens[index]);
  if (first && isShortLabel(first)) {
    if (tokens[index]?.kind === 'heading') title = first;
    else eyebrow = first;
    index += 1;
  }
  const second = tokenText(tokens[index]);
  if (!title && second && tokens[index]?.kind === 'heading') {
    title = second;
    index += 1;
  }

  while (index < tokens.length) {
    const token = tokens[index];
    const text = tokenText(token);
    if (text && isSectionMarker(text)) break;
    if (looksLikeCardStart(tokens, index) || takeTabs(tokens, index)) break;
    if (index > start && text && isShortLabel(text) && blocks.length > 0) break;
    blocks.push(...tokenToBlocks(token));
    index += 1;
  }

  if (blocks.length === 0 && index === start) {
    blocks.push(...tokenToBlocks(tokens[start]));
    index = start + 1;
  }

  return {
    section: { type: 'copy', eyebrow, title, blocks, tone },
    next: index,
  };
}

function collectFollowingLogos(
  tokens: Token[],
  start: number,
): { images: ServiceImage[]; next: number } {
  const images: ServiceImage[] = [];
  let index = start;
  while (index < tokens.length && tokens[index]?.kind === 'images') {
    images.push(
      ...(tokens[index] as Extract<Token, { kind: 'images' }>).images.filter(
        (image) => !isHeroImage(image.src),
      ),
    );
    index += 1;
  }
  return { images, next: index };
}

function looksLikeCardStart(tokens: Token[], index: number): boolean {
  const token = tokens[index];
  if (!token) return false;
  if (
    token.kind === 'images' &&
    token.images.some((image) => isIcon(image.src))
  ) {
    return Boolean(tokenText(tokens[index + 1]));
  }
  const text = tokenText(token);
  const next = tokenText(tokens[index + 1]);
  return Boolean(
    text &&
    text.startsWith('**') &&
    next &&
    tokens[index + 1]?.kind === 'text' &&
    !next.startsWith('**'),
  );
}

function tokenToBlocks(token: Token | undefined): ServiceBlock[] {
  if (!token) return [];
  if (token.kind === 'text' || token.kind === 'heading') {
    return [{ type: 'paragraph', text: token.text }];
  }
  if (token.kind === 'list') return [{ type: 'list', items: token.items }];
  if (token.kind === 'images') {
    return token.images.map((image) => ({ type: 'image', image }));
  }
  if (token.kind === 'link') {
    return [
      {
        type: 'paragraph',
        text: `[${token.link.label}](${token.link.href})`,
      },
    ];
  }
  return [];
}

function tokenText(token: Token | undefined): string | undefined {
  if (!token) return undefined;
  if (token.kind === 'text' || token.kind === 'heading') return token.text;
  return undefined;
}

function findLabel(tokens: Token[], label: string, start: number): number {
  for (let index = start; index < tokens.length; index += 1) {
    const text = tokenText(tokens[index]);
    if (text && sameLabel(text, label)) return index;
    if (text && isSectionMarker(text)) return -1;
  }
  return -1;
}

function extractImages(chunk: string): ServiceImage[] {
  const images: ServiceImage[] = [];
  const pattern =
    /(?:\[!\[([^\]]*)]\(([^)]+)\)\]\(([^)]+)\))|(?:!\[([^\]]*)]\(([^)]+)\))/g;
  for (const match of chunk.matchAll(pattern)) {
    if (match[2]) {
      images.push({ alt: match[1] ?? '', src: match[2], href: match[3] });
    } else if (match[5]) {
      images.push({ alt: match[4] ?? '', src: match[5] });
    }
  }
  return images;
}

function isHeroImage(src: string): boolean {
  return !isLogo(src) && !isIcon(src) && !/star\.png/i.test(src);
}

function isLogo(src: string): boolean {
  if (/partner-header-logo/i.test(src)) return false;
  return /logo/i.test(src);
}

function isIcon(src: string): boolean {
  return /(?:^|\/)(?:dot|icon\d*|dm-icon|star)/i.test(src);
}

function isLogoLabel(text: string): boolean {
  return /^(trusted by|platforms we work with)$/i.test(text);
}

function isSectionMarker(text: string): boolean {
  return SECTION_MARKERS.has(text.toLowerCase());
}

function isShortLabel(text: string): boolean {
  const value = stripBold(text);
  return (
    value.length > 0 &&
    value.length <= 70 &&
    !/[.!?]$/.test(value) &&
    !value.includes('. ')
  );
}

function isStatValue(text: string): boolean {
  return /^(?:\d|84m\+|660k\+)/i.test(text);
}

function sameText(left: string, right: string): boolean {
  return normalise(left) === normalise(right);
}

function sameLabel(left: string, right: string): boolean {
  return labelKey(left) === labelKey(right);
}

function labelKey(text: string): string {
  return normalise(text)
    .replace(/&/g, 'and')
    .replace(/[^a-z0-9]+/g, '');
}

function stripBold(text: string): string {
  return text.replace(/^\*\*|\*\*$/g, '').trim();
}

function clean(text: string): string {
  return text
    .replace(/\u2028/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function normalise(text: string): string {
  return clean(text).toLowerCase();
}
