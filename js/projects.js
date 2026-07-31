// Demo portfolio content — placeholder copy until the real case studies land.
// Each entry describes one book on the shelf: its physical dimensions,
// cover palette + motif, and the case-study content for the detail panel.

export const PROJECTS = [
  {
    id: "lumen",
    title: "Lumen Design System",
    shortTitle: "Lumen",
    subtitle:
      "Building a shared visual language, token architecture, and component library that lets a small design team ship like a big one.",
    kicker: "OneSignal · 2022 — Ongoing",
    year: "2022–",
    role: "Staff Product Designer",
    team: "2 designers, 4 engineers",
    platform: "Web dashboard",
    timeline: "Ongoing",
    tags: ["Design systems", "Tokens", "Figma libraries", "Accessibility"],
    motif: "system",
    palette: {
      bg: "#26231d",
      accent: "#e8dcc0",
      accents: ["#c96f4a", "#d9a441", "#7d9b76", "#5f7fa8"],
      text: "#efe6d2",
    },
    dims: { height: 1.88, depth: 1.30, thickness: 0.44 },
    sections: [
      {
        heading: "Overview",
        body: [
          "OneSignal's dashboard grew fast — five product areas, dozens of contributors, and a UI that had drifted into a dozen shades of gray and three different button heights. Lumen is the design system I founded and still steward: a token-first foundation, a documented component library, and the adoption tooling that got it used rather than admired.",
        ],
      },
      {
        heading: "The problem",
        body: [
          "Every new feature paid a consistency tax. Designers rebuilt primitives, engineers re-implemented them, and accessibility fixes never propagated. The system had to earn adoption from teams that were already behind on roadmap — so it had to make the fast path and the right path the same path.",
        ],
      },
      {
        heading: "Approach",
        body: [
          "We started with semantic tokens (color, type, space, elevation) mapped to both Figma variables and CSS custom properties, so a change lands everywhere at once. Components shipped in tight, boring, well-documented batches — forms first, since 80% of the dashboard is configuration UI.",
          "Adoption was treated as a product problem: migration codemods, a lint rule that flags rogue hex values, and a monthly 'system health' scorecard per team.",
        ],
      },
      {
        heading: "Impact",
        body: [
          "Lumen now covers the large majority of new dashboard surface area, cut design-to-dev handoff time dramatically, and made WCAG AA the default rather than a retrofit.",
        ],
      },
    ],
    highlights: [
      { value: "92%", label: "of new UI built from system components" },
      { value: "3×", label: "faster design-to-dev handoff on new features" },
      { value: "AA", label: "WCAG contrast compliance by default" },
    ],
  },
  {
    id: "email-composer",
    title: "No-Code Email Composer",
    shortTitle: "Email Composer",
    subtitle:
      "A drag-and-drop email builder that lets marketers design on-brand, responsive email without touching HTML.",
    kicker: "OneSignal · 2023",
    year: "2023",
    role: "Staff Product Designer",
    team: "1 designer, 5 engineers, PM",
    platform: "Web dashboard",
    timeline: "6 months",
    tags: ["Editor UX", "Drag & drop", "Personalization", "Responsive email"],
    motif: "composer",
    palette: {
      bg: "#b4552f",
      accent: "#f4e9d8",
      accents: ["#f4e9d8", "#8c3c1f"],
      text: "#f8efe0",
    },
    dims: { height: 1.76, depth: 1.24, thickness: 0.36 },
    sections: [
      {
        heading: "Overview",
        body: [
          "Email was OneSignal's fastest-growing channel, but composing one meant pasting HTML or fighting a rigid template picker. I designed the block-based composer: draggable content blocks, brand kits, liquid personalization, and live responsive preview — built to feel closer to a document editor than a form.",
        ],
      },
      {
        heading: "The problem",
        body: [
          "Our users are lean growth teams, not email developers. The existing flow had a steep drop-off between 'create email' and 'send test' — people simply couldn't produce something they were proud to ship. Competitors' builders were powerful but bloated; we needed the 20% of controls that produce 95% of real-world email.",
        ],
      },
      {
        heading: "Approach",
        body: [
          "I mapped a few hundred real production emails to find the true block vocabulary — it came down to eleven blocks. The canvas edits inline (no side-panel round-trips for text), constraints keep spacing and column behavior responsive by construction, and a brand kit seeds every new email with the customer's logo, palette, and type.",
          "Personalization got first-class treatment: liquid tags render with sample data in the canvas, so `{{ first_name }}` never ships broken.",
        ],
      },
      {
        heading: "Impact",
        body: [
          "The composer became the default creation path within a quarter and measurably moved activation for the email product.",
        ],
      },
    ],
    highlights: [
      { value: "74%", label: "of new emails built with the composer in Q1 post-launch" },
      { value: "2.4×", label: "increase in email-channel activation rate" },
      { value: "11", label: "content blocks covering 95% of real email patterns" },
    ],
  },
  {
    id: "split-branching",
    title: "Journey Split Branching",
    shortTitle: "Split Branching",
    subtitle:
      "Bringing conditional logic to the Journeys canvas — audience branches and percentage splits without leaving the flow.",
    kicker: "OneSignal · 2024",
    year: "2024",
    role: "Staff Product Designer",
    team: "1 designer, 4 engineers, PM",
    platform: "Journeys canvas",
    timeline: "4 months",
    tags: ["Canvas UX", "Flow builder", "Experimentation", "Systems thinking"],
    motif: "branching",
    palette: {
      bg: "#1f3d2b",
      accent: "#e9ddba",
      accents: ["#e9ddba", "#8fae94"],
      text: "#f0e8cf",
    },
    dims: { height: 1.94, depth: 1.33, thickness: 0.46 },
    sections: [
      {
        heading: "Overview",
        body: [
          "Journeys started life as a strictly linear automation builder: one entry, one path, one exit. Split Branching introduced conditional logic to the canvas — branch by audience attributes, by event behavior, or by random percentage for experiments — and it had to land without breaking the approachability that made Journeys work in the first place.",
        ],
      },
      {
        heading: "The problem",
        body: [
          "Marketers were cloning entire journeys to serve audience variants, which meant duplicated maintenance and drift between copies. Power users asked for branching constantly; new users were the risk. Every flow tool we studied either buried logic in modals or turned the canvas into spaghetti.",
        ],
      },
      {
        heading: "Approach",
        body: [
          "The core design decision: branches are first-class canvas citizens with readable edge labels ('Purchased ≥ 1 · 34%'), not hidden conditions. A split node shows live audience distribution across its branches, so you can see where people actually flow before you publish.",
          "I prototyped four canvas layout strategies in code and tested with twelve customers; auto-layout with collapsible branches won decisively. Guardrails catch orphaned branches and unreachable paths at publish time, phrased as fixes rather than errors.",
        ],
      },
      {
        heading: "Impact",
        body: [
          "Branching shipped to all plans and quickly became a core reason teams graduated from one-off campaigns to Journeys.",
        ],
      },
    ],
    highlights: [
      { value: "38%", label: "of new journeys used a branch within 60 days" },
      { value: "−41%", label: "duplicated 'variant' journeys per account" },
      { value: "12", label: "customer prototype sessions before build" },
    ],
  },
  {
    id: "event-index",
    title: "Custom Event Index",
    shortTitle: "Event Index",
    subtitle:
      "A living catalog of every custom event and property a company sends — searchable, typed, and ready to power segments and triggers.",
    kicker: "OneSignal · 2024",
    year: "2024",
    role: "Staff Product Designer",
    team: "1 designer, 3 engineers, PM",
    platform: "Web dashboard · Data",
    timeline: "3 months",
    tags: ["Data UX", "Information architecture", "Search", "Developer experience"],
    motif: "index",
    palette: {
      bg: "#c9862b",
      accent: "#2c1f10",
      accents: ["#2c1f10", "#f2e3c4"],
      text: "#241a0d",
    },
    dims: { height: 1.80, depth: 1.26, thickness: 0.38 },
    sections: [
      {
        heading: "Overview",
        body: [
          "Custom events are the raw material for segmentation and journey triggers — but they lived nowhere. The Event Index gave them a home: a searchable, automatically-maintained catalog of every event a company sends, with inferred property types, usage counts, freshness, and inline documentation.",
        ],
      },
      {
        heading: "The problem",
        body: [
          "Marketers building a trigger had to ask an engineer 'what's the event called?' — then guess at property names and types. Typos created silent dead journeys. Support tickets about 'my trigger never fires' traced back to schema guesswork more than any other cause.",
        ],
      },
      {
        heading: "Approach",
        body: [
          "The index is generated from observed traffic, not manual registration — zero setup, always current. Each event page shows inferred property schemas with type confidence, last-seen timestamps, weekly volume sparklines, and a health state that flags events that stopped arriving.",
          "The critical move was embedding it: the same typed picker surfaces anywhere an event can be referenced — segment builder, journey triggers, analytics — so the catalog is the input method, not a separate destination.",
        ],
      },
      {
        heading: "Impact",
        body: [
          "Time-to-first-trigger for new accounts dropped sharply, and the 'trigger never fires' ticket class shrank to a trickle.",
        ],
      },
    ],
    highlights: [
      { value: "−58%", label: "schema-related support tickets" },
      { value: "6 min", label: "median time-to-first-trigger, down from 31" },
      { value: "0", label: "setup steps — the index builds itself from traffic" },
    ],
  },
  {
    id: "version-history",
    title: "Journey Version History",
    shortTitle: "Version History",
    subtitle:
      "Snapshots, visual diffs, and one-click restore for live automations — making it safe to change a journey that's running.",
    kicker: "OneSignal · 2025",
    year: "2025",
    role: "Staff Product Designer",
    team: "1 designer, 4 engineers, PM",
    platform: "Journeys canvas",
    timeline: "4 months",
    tags: ["Versioning", "Visual diffing", "Trust & safety", "Canvas UX"],
    motif: "strata",
    palette: {
      bg: "#2e3a63",
      accent: "#dfe3ee",
      accents: ["#dfe3ee", "#8fa0cc"],
      text: "#e7eaf4",
    },
    dims: { height: 1.98, depth: 1.35, thickness: 0.48 },
    sections: [
      {
        heading: "Overview",
        body: [
          "A live journey has real people mid-flight inside it. Version History made editing one safe: every publish creates a snapshot, any two versions can be visually diffed on the canvas, and any version can be restored — with clear rules about what happens to users currently in the flow.",
        ],
      },
      {
        heading: "The problem",
        body: [
          "Teams were afraid to touch running journeys. 'Who changed this and why did sends drop?' had no answer, so the workaround was to never edit — clone, redirect, and abandon. The hard design problem wasn't storage; it was diffing a node graph in a way a marketer can read at a glance.",
        ],
      },
      {
        heading: "Approach",
        body: [
          "The diff view overlays two versions on one canvas: added nodes glow green, removed nodes ghost out, modified nodes chip open to show exactly which settings changed. A plain-language changelog ('Wait shortened from 3 days to 1 day') runs alongside for scanning.",
          "Restore is a guided flow, not a button — it previews consequences for in-flight users (continue on old logic, migrate, or exit) before anything happens. Publishing gained an optional note field, which quietly became the team changelog.",
        ],
      },
      {
        heading: "Impact",
        body: [
          "Edit frequency on live journeys roughly doubled — the clearest possible signal that fear went away — while rollback time collapsed from a support escalation to a self-serve minute.",
        ],
      },
    ],
    highlights: [
      { value: "2.1×", label: "more edits to live journeys after launch" },
      { value: "< 1 min", label: "to self-serve rollback, from ~1 day via support" },
      { value: "68%", label: "of publishes include a version note" },
    ],
  },
];
