/* Shared vocabulary for the site's content modules. Integer enum per the
   root CLAUDE.md: `as const` object + dual type extraction + a paired
   static metadata array for display. Never TS's `enum` keyword, never
   string values. */

export const ProjectStatus = {
    LIVE: 0,
    ARCHIVED: 1,
    BUILDING: 2,
} as const;
export type ProjectStatus = (typeof ProjectStatus)[keyof typeof ProjectStatus];

export type ProjectStatusItem = {
    value: ProjectStatus;
    label: string;
};

export const PROJECT_STATUS_ITEMS: readonly ProjectStatusItem[] = [
    { value: ProjectStatus.LIVE, label: 'up' },
    { value: ProjectStatus.ARCHIVED, label: 'switched off' },
    { value: ProjectStatus.BUILDING, label: 'building' },
] as const;

export const statusLabel = (status: ProjectStatus): string =>
    PROJECT_STATUS_ITEMS.find((item) => item.value === status)?.label ?? '';
