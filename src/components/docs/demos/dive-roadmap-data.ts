export type DiveStatus = {
  id: string;
  name: string;
  color: string;
};

export const DIVE_STATUSES: DiveStatus[] = [
  { id: "planned", name: "Planned", color: "#71717A" },
  { id: "in-progress", name: "In Progress", color: "#F59E0B" },
  { id: "done", name: "Done", color: "#10B981" },
];

export const DIVE_USERS = [
  { id: "u1", name: "Lin", image: "/brand/dive-helmet-dark.png" },
  { id: "u2", name: "Chen", image: "/brand/dive-helmet-dark.png" },
  { id: "u3", name: "Sato", image: "/brand/dive-helmet-dark.png" },
  { id: "u4", name: "Mora", image: "/brand/dive-helmet-dark.png" },
] as const;

export const DIVE_GROUPS = [
  { id: "primitives", name: "UI Primitives" },
  { id: "ai-blocks", name: "AI Blocks" },
  { id: "registry", name: "Registry CLI" },
  { id: "docs", name: "Documentation" },
] as const;

export const DIVE_PRODUCTS = [
  { id: "dive-ui", name: "Dive UI" },
  { id: "dive-mcp", name: "Dive MCP" },
] as const;

export const DIVE_RELEASES = [
  { id: "v2.1", name: "v2.1" },
  { id: "v2.2", name: "v2.2" },
  { id: "v2.3", name: "v2.3" },
] as const;

const now = new Date();
const day = (offsetDays: number) =>
  new Date(now.getFullYear(), now.getMonth(), now.getDate() + offsetDays);

export const DIVE_FEATURES = [
  {
    id: "f1",
    name: "Base UI Dialog & Sheet composition",
    startAt: day(-28),
    endAt: day(-10),
    status: DIVE_STATUSES[2],
    owner: DIVE_USERS[0],
    group: DIVE_GROUPS[0],
    product: DIVE_PRODUCTS[0],
    release: DIVE_RELEASES[0],
  },
  {
    id: "f2",
    name: "Nested thinking-effort model menu",
    startAt: day(-18),
    endAt: day(-3),
    status: DIVE_STATUSES[2],
    owner: DIVE_USERS[1],
    group: DIVE_GROUPS[1],
    product: DIVE_PRODUCTS[0],
    release: DIVE_RELEASES[0],
  },
  {
    id: "f3",
    name: "MCP Form & JSON config dialog",
    startAt: day(-12),
    endAt: day(2),
    status: DIVE_STATUSES[2],
    owner: DIVE_USERS[2],
    group: DIVE_GROUPS[1],
    product: DIVE_PRODUCTS[1],
    release: DIVE_RELEASES[1],
  },
  {
    id: "f4",
    name: "Reviewable diff undo & collapsible hunks",
    startAt: day(-8),
    endAt: day(6),
    status: DIVE_STATUSES[1],
    owner: DIVE_USERS[0],
    group: DIVE_GROUPS[1],
    product: DIVE_PRODUCTS[0],
    release: DIVE_RELEASES[1],
  },
  {
    id: "f5",
    name: "Floating capsule toolbar variants",
    startAt: day(-5),
    endAt: day(9),
    status: DIVE_STATUSES[1],
    owner: DIVE_USERS[3],
    group: DIVE_GROUPS[0],
    product: DIVE_PRODUCTS[0],
    release: DIVE_RELEASES[1],
  },
  {
    id: "f6",
    name: "Scrollspy dark-mode active indicator",
    startAt: day(-3),
    endAt: day(11),
    status: DIVE_STATUSES[1],
    owner: DIVE_USERS[1],
    group: DIVE_GROUPS[0],
    product: DIVE_PRODUCTS[0],
    release: DIVE_RELEASES[1],
  },
  {
    id: "f7",
    name: "Bilingual zh/en component descriptions",
    startAt: day(1),
    endAt: day(16),
    status: DIVE_STATUSES[0],
    owner: DIVE_USERS[2],
    group: DIVE_GROUPS[3],
    product: DIVE_PRODUCTS[0],
    release: DIVE_RELEASES[2],
  },
  {
    id: "f8",
    name: "Registry JSON schema & MCP server sync",
    startAt: day(4),
    endAt: day(22),
    status: DIVE_STATUSES[0],
    owner: DIVE_USERS[3],
    group: DIVE_GROUPS[2],
    product: DIVE_PRODUCTS[1],
    release: DIVE_RELEASES[2],
  },
];

export const DIVE_MARKERS = [
  { id: "m1", date: day(-14), label: "v2.1 Freeze", className: "bg-foreground/10 text-foreground" },
  { id: "m2", date: day(7), label: "v2.2 Beta", className: "bg-foreground/10 text-foreground" },
  { id: "m3", date: day(20), label: "v2.3 Launch", className: "bg-foreground/10 text-foreground" },
];
