// Types of `magik-design-system/audit` (tools/core/audit/index.mjs): audit a page that a
// Playwright test already opened. See docs/agents.md, "magik audit".

export type AuditTheme = 'dark-cool' | 'light-cool' | 'dark-warm' | 'light-warm';

export interface AuditExample {
  /** A CSS selector that finds the element. */
  selector: string;
  /** Where the value came from, when the page tells: an inline style, a class, a stylesheet. */
  source?: string;
  path?: string;
  theme?: string;
  [key: string]: unknown;
}

export interface AuditFinding {
  /** What was checked: `color`, `font-family`, `radius`, `box-shadow`, `class`, `root-class`… */
  rule: string;
  severity: 'error' | 'warning';
  /** The CSS property, for value findings. */
  property?: string;
  /** The rendered value that Magik itself never renders in this theme. */
  value?: string;
  message?: string;
  /** What to use instead. */
  fix?: string;
  /** How many elements render it. */
  count: number;
  themes: string[];
  /** The ids of the guideline rules it breaks (`npx magik rules`). */
  ruleIds: string[];
  examples: AuditExample[];
  [key: string]: unknown;
}

export interface AuditOptions {
  /** `dark-cool` by default. */
  theme?: AuditTheme;
  /** Reload after setting the theme, so the app starts in it (default true). */
  reload?: boolean;
  /** A selector that must appear, or milliseconds to wait, after the load. */
  wait?: string | number;
  /** The design-system package root (default: the installed package). */
  root?: string;
  maxExamples?: number;
  settleMs?: number;
}

export interface AuditResult {
  url: string;
  path: string;
  theme: string;
  viewport: string;
  /** Visible elements that were measured. */
  elements: number;
  /** Findings grouped by rule, property and value, worst first. */
  findings: AuditFinding[];
  occurrences: unknown[];
}

/** A Playwright `Page` (from `playwright` or `@playwright/test`). */
export interface AuditablePage {
  evaluate: (...args: any[]) => Promise<any>;
  reload: (...args: any[]) => Promise<any>;
  viewportSize: () => { width: number; height: number } | null;
  [key: string]: any;
}

/**
 * Audit the open page in one theme: set the theme, reload, wait until the page settles, then compare
 * every rendered colour, font, radius, shadow and `mg-*` class with what Magik's own pages render.
 */
export function auditPage(page: AuditablePage, options?: AuditOptions): Promise<AuditResult>;

export const THEMES: Record<AuditTheme, unknown>;
export const RULES: Record<string, unknown>;
