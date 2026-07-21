// Single source of truth for "what permission questions can be asked." New
// permissions land as new variants — the exhaustive switch in can() will
// fail to compile until the new case is handled.
export type Action = { type: 'users.read' } | { type: 'users.write' };
