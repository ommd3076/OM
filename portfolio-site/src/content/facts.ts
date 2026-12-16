import type { CaseStudyArticle, PortfolioData, SiteIdentity } from '../data/portfolio';

export type Identity = Pick<SiteIdentity, 'fullName' | 'roleHeadline' | 'education' | 'email' | 'githubUrl' | 'linkedinUrl'>;
export type CaseRef = Pick<CaseStudyArticle, 'slug' | 'title' | 'entryNumber'>;

export interface Facts {
  readonly identity: Identity;
  readonly cases: readonly CaseRef[];
}

export function factsFrom(data: Pick<PortfolioData, 'identity' | 'caseStudies'>): Facts {
  return { identity: data.identity, cases: data.caseStudies };
}
