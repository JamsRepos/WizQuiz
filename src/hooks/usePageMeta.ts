import { useEffect } from 'react';

const DEFAULT_TITLE = 'WizQuiz - Wizarding World Quizzes';
const DEFAULT_DESCRIPTION =
  'Discover your house, wand, patronus and more with WizQuiz.';
const DEFAULT_URL = 'https://wizquiz.link/';

export interface PageMetaOptions {
  title: string;
  description?: string;
  url?: string;
}

function setMeta(
  property: string,
  content: string,
  isProperty: boolean
): void {
  const attr = isProperty ? 'property' : 'name';
  let el = document.querySelector(`meta[${attr}="${property}"]`);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attr, property);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

/**
 * Sets document.title and og/twitter meta for the current page.
 * Use on Home and QuizPage so the tab title and link previews stay correct when navigating.
 */
export function usePageMeta({ title, description, url }: PageMetaOptions): void {
  useEffect(() => {
    document.title = title;

    const desc = description ?? DEFAULT_DESCRIPTION;
    const canonicalUrl =
      url ??
      (typeof window !== 'undefined'
        ? window.location.origin + window.location.pathname
        : DEFAULT_URL);

    setMeta('description', desc, false);
    setMeta('og:title', title, true);
    setMeta('og:description', desc, true);
    setMeta('og:url', canonicalUrl, true);
    setMeta('twitter:title', title, false);
    setMeta('twitter:description', desc, false);
  }, [title, description, url]);
}

export const PAGE_META_DEFAULTS = {
  title: DEFAULT_TITLE,
  description: DEFAULT_DESCRIPTION,
  url: DEFAULT_URL,
} as const;
