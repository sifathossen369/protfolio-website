import type {
  ExperienceEntry,
  ProfileData,
  ProjectCategory,
  ProjectItem,
  SectionId,
  StackCategoryId,
  TechNode,
} from '../data/portfolioData';

export interface SectionRect {
  id: SectionId;
  top: number;
  height: number;
}

/**
 * Pure scroll-spy calculation that determines the currently active navigation section.
 */
export function computeActiveSection(
  sections: SectionRect[],
  scrollY: number,
  viewportHeight: number
): SectionId {
  if (sections.length === 0) return 'home';

  const anchorLine = scrollY + Math.max(120, viewportHeight * 0.34);
  let active: SectionId = sections[0].id;

  for (const section of sections) {
    if (anchorLine >= section.top) {
      active = section.id;
    }
  }

  return active;
}

/**
 * Filters projects by selected category while preserving editorial ordering.
 */
export function filterProjects(
  projects: ProjectItem[],
  category: ProjectCategory
): ProjectItem[] {
  if (category === 'All') return projects;
  return projects.filter((project) => project.category === category);
}

/**
 * Computes active and connected node IDs in the interactive tech stack constellation.
 */
export function getHighlightedNodeIds(
  nodes: TechNode[],
  selectedCategoryId: StackCategoryId,
  focusedNodeId: string | null
): { primaryIds: Set<string>; connectedIds: Set<string> } {
  const primaryIds = new Set<string>();
  const connectedIds = new Set<string>();

  if (focusedNodeId) {
    const focused = nodes.find((n) => n.id === focusedNodeId);
    if (focused) {
      primaryIds.add(focused.id);
      for (const conn of focused.connections) {
        connectedIds.add(conn);
      }
      return { primaryIds, connectedIds };
    }
  }

  for (const node of nodes) {
    if (node.categoryId === selectedCategoryId) {
      primaryIds.add(node.id);
    }
  }

  for (const node of nodes) {
    if (primaryIds.has(node.id)) {
      for (const conn of node.connections) {
        if (!primaryIds.has(conn)) {
          connectedIds.add(conn);
        }
      }
    }
  }

  return { primaryIds, connectedIds };
}

export interface ContactInquiryInput {
  name: string;
  email: string;
  scope: string;
  message: string;
}

export interface ValidationResult {
  valid: boolean;
  errors: Partial<Record<keyof ContactInquiryInput, string>>;
}

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/**
 * Validates contact inquiry fields strictly without silently substituting fallback values.
 */
export function validateContactInquiry(input: ContactInquiryInput): ValidationResult {
  const errors: Partial<Record<keyof ContactInquiryInput, string>> = {};

  const trimmedName = input.name.trim();
  const trimmedEmail = input.email.trim();
  const trimmedMessage = input.message.trim();

  if (trimmedName.length < 2) {
    errors.name = 'Please enter your name (at least 2 characters).';
  }

  if (!trimmedEmail || !EMAIL_PATTERN.test(trimmedEmail)) {
    errors.email = 'Please provide a valid email address.';
  }

  if (!input.scope.trim()) {
    errors.scope = 'Please select a collaboration scope.';
  }

  if (trimmedMessage.length < 12) {
    errors.message = 'Please share a brief project outline (at least 12 characters).';
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}

/**
 * Builds a clean, properly encoded mailto href for direct inquiry handoff.
 */
export function formatMailtoHref(recipientEmail: string, inquiry: ContactInquiryInput): string {
  const subject = `[Portfolio Inquiry] ${inquiry.scope} — ${inquiry.name.trim()}`;
  const body = [
    `Name: ${inquiry.name.trim()}`,
    `Email: ${inquiry.email.trim()}`,
    `Scope: ${inquiry.scope.trim()}`,
    '',
    inquiry.message.trim(),
  ].join('\n');

  return `mailto:${encodeURIComponent(recipientEmail)}?subject=${encodeURIComponent(
    subject
  )}&body=${encodeURIComponent(body)}`;
}

export interface ProjectDraftInput {
  title: string;
  category: Exclude<ProjectCategory, 'All'>;
  year: string;
  summary: string;
  problem: string;
  architectureNote?: string;
  stackText: string;
  featuresText: string;
  liveUrl: string;
  githubUrl: string;
}

export function isValidHttpUrl(value: string): boolean {
  try {
    const parsed = new URL(value.trim());
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

/**
 * Parses and validates an edited project draft before persisting.
 */
export function validateProjectDraft(draft: ProjectDraftInput): {
  valid: boolean;
  error: string | null;
  parsedStack: string[];
  parsedFeatures: string[];
} {
  if (draft.title.trim().length < 3) {
    return {
      valid: false,
      error: 'Project title must be at least 3 characters.',
      parsedStack: [],
      parsedFeatures: [],
    };
  }

  if (draft.problem.trim().length < 10) {
    return {
      valid: false,
      error: 'Problem description must be at least 10 characters.',
      parsedStack: [],
      parsedFeatures: [],
    };
  }

  const parsedStack = draft.stackText
    .split(',')
    .map((item) => item.trim())
    .filter(Boolean);

  if (parsedStack.length === 0) {
    return {
      valid: false,
      error: 'Provide at least one technology in the stack (comma-separated).',
      parsedStack: [],
      parsedFeatures: [],
    };
  }

  const parsedFeatures = draft.featuresText
    .split('\n')
    .map((item) => item.trim())
    .filter(Boolean);

  if (parsedFeatures.length === 0) {
    return {
      valid: false,
      error: 'Include at least one key feature (one per line).',
      parsedStack: [],
      parsedFeatures: [],
    };
  }

  if (!isValidHttpUrl(draft.liveUrl) || !isValidHttpUrl(draft.githubUrl)) {
    return {
      valid: false,
      error: 'Live demo and GitHub links must be valid http(s) URLs.',
      parsedStack: [],
      parsedFeatures: [],
    };
  }

  return {
    valid: true,
    error: null,
    parsedStack,
    parsedFeatures,
  };
}

export function validateExperienceDraft(
  draft: Pick<ExperienceEntry, 'period' | 'role' | 'organization' | 'summary'>
): { valid: boolean; error: string | null } {
  if (!draft.period.trim() || !draft.role.trim() || !draft.organization.trim()) {
    return {
      valid: false,
      error: 'Period, role title, and organization are all required.',
    };
  }
  if (draft.summary.trim().length < 10) {
    return {
      valid: false,
      error: 'Please enter a concise summary (at least 10 characters).',
    };
  }
  return { valid: true, error: null };
}

const MAX_PHOTO_BYTES = 10 * 1024 * 1024; // 10 MB

/**
 * Validates an uploaded profile image file before client-side compression.
 */
export function validatePhotoFile(file: {
  type: string;
  size: number;
}): { valid: boolean; error: string | null } {
  if (!file.type || !file.type.startsWith('image/')) {
    return {
      valid: false,
      error: 'Please choose an image file (JPG, PNG, or WebP).',
    };
  }
  if (file.size <= 0) {
    return {
      valid: false,
      error: 'The selected image file appears to be empty.',
    };
  }
  if (file.size > MAX_PHOTO_BYTES) {
    return {
      valid: false,
      error: 'Image must be 10 MB or smaller.',
    };
  }
  return { valid: true, error: null };
}

/**
 * Builds a clean, plain-text technical dossier / resume snapshot for instant download.
 */
export function buildTechnicalSummaryText(
  profile: ProfileData,
  projects: ProjectItem[],
  experience: ExperienceEntry[],
  skills: TechNode[]
): string {
  const lines = [
    `${profile.name}`,
    `${profile.role}`,
    `${profile.location} · ${profile.timezone}`,
    `Email: ${profile.email} | WhatsApp/Phone: ${profile.phone}`,
    `GitHub: ${profile.githubUrl}`,
    `LinkedIn: ${profile.linkedinUrl}`,
    '',
    'PROFILE SUMMARY',
    '---------------',
    profile.shortBio,
    '',
    'TECHNICAL TOOLKIT',
    '-----------------',
    skills.map((s) => `- ${s.name}: ${s.role}`).join('\n'),
    '',
    'EXPERIENCE & ACTIVE TRACK',
    '-------------------------',
    ...experience.map(
      (exp) =>
        `${exp.period} — ${exp.role} (${exp.organization})\n  ${exp.summary}\n${exp.highlights
          .map((h) => `  * ${h}`)
          .join('\n')}`
    ),
    '',
    'SELECTED ARCHITECTURE DEMOS',
    '---------------------------',
    ...projects.map(
      (proj) =>
        `${proj.index}. ${proj.title} [${proj.category} · ${proj.year}]\n  Stack: ${proj.stack.join(
          ', '
        )}\n  Summary: ${proj.summary}\n  Repo: ${proj.githubUrl}`
    ),
  ];
  return lines.join('\n');
}
