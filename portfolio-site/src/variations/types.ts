import type { ComponentType, ReactNode } from 'react';
import type { PageKey, VariationCopy } from '../content/types';

export type { PageKey } from '../content/types';
export type ColorScheme = 'light' | 'dark';

export interface VariationModule {
  readonly pages: Readonly<Record<PageKey, ComponentType>>;
  readonly Shell: ComponentType<{ readonly children: ReactNode }>;
  readonly copy: VariationCopy;
  readonly titleFor: (page: PageKey, slug: string | null) => string;
}

export interface VariationEntry {
  readonly order: number;
  readonly label: string;
  readonly panelLine: string;
  readonly themeColor: string;
  readonly colorScheme: ColorScheme;
  readonly pill: ComponentType;
  readonly load: () => Promise<VariationModule>;
}
