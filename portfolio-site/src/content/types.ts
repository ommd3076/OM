export type PageKey = 'home' | 'menu' | 'work' | 'projects' | 'project' | 'about' | 'roadmap' | 'notFound';

export interface RouteCopy {
  /** Document title. {name}, {role} and {subject} are replaced by makeTitleFor. */
  readonly title: string;
  readonly heading: string;
  readonly lines: readonly string[];
  readonly description: string;
}

export interface VariationCopy {
  readonly lang: 'en';
  readonly routes: Readonly<Record<PageKey, RouteCopy>>;
  readonly portal: { readonly heading: string; readonly ariaLabel: string };
  readonly switcher: { readonly navLabel: string };
  /** {label} in announce is replaced by the registry label. */
  readonly system: { readonly loadTimeout: string; readonly loadError: string; readonly announce: string };
}
