import type { Facts } from './facts';
import type { PageKey, VariationCopy } from './types';

/** Title for a route. Tokens: {name}, {role}, {subject}. An unknown project slug uses the notFound title. */
export function makeTitleFor(copy: VariationCopy, facts: Facts): (page: PageKey, slug: string | null) => string {
  return (page, slug) => {
    const found = page === 'project' && slug !== null ? facts.cases.find((c) => c.slug === slug) : undefined;
    const route = page === 'project' && found === undefined ? copy.routes.notFound : copy.routes[page];
    return route.title
      .replace('{name}', facts.identity.fullName)
      .replace('{role}', facts.identity.roleHeadline)
      .replace('{subject}', found?.title ?? '');
  };
}
