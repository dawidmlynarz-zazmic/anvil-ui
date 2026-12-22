// Everything Anvil UI covers, grouped like the Storybook sidebar: Foundations, then the levels
// (Design System › Atoms, Molecules, Organisms; Agent Builder; docs/system-audit.md). Inside a level, areas group
// related components. Whether an item is available (and where it links) is read from Storybook's
// index at runtime, so this list only changes when the scope changes. `title` is the Storybook
// title the item has (or will have). Figma names that live elsewhere in code are aliases to it.

import type { AgentBuilderGroup, LevelTitle } from '../../.storybook/taxonomy'

export type CatalogItem = { name: string; title: string }
export type CatalogArea = {
  /** The level the area's components belong to. */
  section: 'Foundations' | LevelTitle
  id: string
  name: string
  description: string
  items: CatalogItem[]
}

const at =
  (path: string) =>
  (...names: string[]): CatalogItem[] =>
    names.map((name) => ({ name, title: `${path}/${name}` }))
const foundation = at('Foundations')
const atom = at('Design System/Atoms')
const molecule = at('Design System/Molecules')
const organism = at('Design System/Organisms')
/** Agent Builder items live one folder deeper, in their group. */
const builder =
  (group: AgentBuilderGroup) =>
  (...names: string[]): CatalogItem[] =>
    names.map((name) => ({ name, title: `Agent Builder/${group}/${name}` }))
/** A Figma name that is part of another component in code. */
const alias = (name: string, title: string): CatalogItem => ({ name, title })

export const catalog: CatalogArea[] = [
  {
    section: 'Foundations',
    id: 'foundations',
    name: 'Foundations',
    description: 'Tokens pulled from Figma: color, type, spacing, radius, elevation and motion.',
    items: foundation('Colors', 'Typography', 'Spacing', 'Radius', 'Elevation', 'Motion'),
  },
  // Atoms: one element, context-agnostic.
  {
    section: 'Atoms',
    id: 'atoms-controls',
    name: 'Controls',
    description: 'What people press, type into or switch.',
    items: atom(
      'Button',
      'Toggle',
      'Input',
      'Textarea',
      'Checkbox',
      'Radio Group',
      'Switch',
      'Slider',
      'Label',
      'Link',
      'Chip',
    ),
  },
  {
    section: 'Atoms',
    id: 'atoms-display',
    name: 'Display',
    description: 'Labels, status and structure.',
    items: atom(
      'Icon',
      'Badge',
      'Kbd',
      'Avatar',
      'Icon Tile',
      'Progress',
      'Spinner',
      'Skeleton',
      'Separator',
      'Scroll Area',
      'Value Stack',
      'Key Value Row',
      'Check Row',
      'Progress Steps',
      'Rating Display',
      'Legend Item',
    ),
  },
  {
    section: 'Atoms',
    id: 'atoms-agent',
    name: 'Agent atoms',
    description: 'The smallest agent parts: a bubble, a marker, status motion and a citation.',
    items: atom(
      'Message Bubble',
      'Marker',
      'Pulse Dot',
      'Text Shimmer',
      'Step Status Icon',
      'Voice Waveform',
      'Citation Chip',
    ),
  },
  // Molecules: a few atoms with one job.
  {
    section: 'Molecules',
    id: 'molecules-forms',
    name: 'Forms',
    description: 'Fields with the label, hint and error built in, and the controls that group inputs.',
    items: molecule(
      'Field',
      'Input Group',
      'Select',
      'Input OTP',
      'Toggle Group',
      'Button Group',
      'Calendar',
      'Date Picker',
      'Choice Card',
      'Stepper',
    ),
  },
  {
    section: 'Molecules',
    id: 'molecules-menus',
    name: 'Menus & popovers',
    description: 'Small layers anchored to a trigger.',
    items: molecule('Popover', 'Hover Card', 'Tooltip', 'Dropdown Menu', 'Context Menu'),
  },
  {
    section: 'Molecules',
    id: 'molecules-content',
    name: 'Content & feedback',
    description: 'Surfaces, rows, navigation and messages about what is happening.',
    items: [
      ...molecule(
        'Card',
        'Item',
        'Shell',
        'Alert',
        'Toast',
        'Empty State',
        'Tabs',
        'Accordion',
        'Breadcrumb',
        'Pagination',
        'Resizable',
        'Shortcut Hint',
        'Price',
        'Toolbar',
        'Task Card',
        'Timeline',
        'Code Block',
      ),
      alias('System Banner', 'Design System/Molecules/Alert'),
    ],
  },
  {
    section: 'Molecules',
    id: 'molecules-agent',
    name: 'Agent molecules',
    description: 'Reusable agent parts: message pieces, replies, scales, status strips and widget states.',
    items: [
      ...molecule(
        'Message',
        'Message Actions',
        'Message Edit',
        'Quick Reply',
        'Attachment',
        'Rating Scale',
        'Action Status',
        'Citation Source Item',
        'Tool Log Line',
        'Widget Skeleton',
        'Widget Error',
        'Content Block',
      ),
      alias('Prompt Attachment', 'Design System/Molecules/Attachment'),
      alias('Quick Reply Group', 'Design System/Molecules/Quick Reply'),
      alias('Follow-up Suggestions', 'Design System/Molecules/Quick Reply'),
      alias('Regenerate Menu', 'Design System/Molecules/Message Actions'),
    ],
  },
  // Organisms: complete, reusable sections.
  {
    section: 'Organisms',
    id: 'organisms-overlays',
    name: 'Overlays',
    description: 'Layers above the page. They share the shell header and footer.',
    items: organism('Dialog', 'Alert Dialog', 'Sheet', 'Drawer', 'Command', 'Combobox', 'Menubar'),
  },
  {
    section: 'Organisms',
    id: 'organisms-layout',
    name: 'Layout & data',
    description: 'Navigation, tables and carousels.',
    items: organism('Sidebar', 'Table', 'Carousel'),
  },
  {
    section: 'Organisms',
    id: 'organisms-conversation',
    name: 'Conversation',
    description: 'The thread and the answer’s content.',
    items: organism('Message Scroller'),
  },
  // Agent Builder: ready-to-use agent experiences. Each area is a sidebar folder
  // (`Agent Builder/<Group>/<Name>`, AGENT_BUILDER_GROUPS in .storybook/taxonomy.ts).
  {
    section: 'Agent Builder',
    id: 'builder-surfaces',
    name: 'Surfaces',
    description:
      'Where the agent lives: the chat shell in full screen, side panel, popover or mobile, and the split canvas.',
    items: [
      ...builder('Surfaces')('Agent Inbox', 'Chat Shell', 'Launcher', 'Split Canvas'),
      alias('Full Screen', 'Agent Builder/Surfaces/Chat Shell'),
      alias('Side Panel', 'Agent Builder/Surfaces/Chat Shell'),
      alias('Popover', 'Agent Builder/Surfaces/Chat Shell'),
    ],
  },
  {
    section: 'Agent Builder',
    id: 'builder-in-page',
    name: 'In-page assist',
    description:
      'The agent inside the host page: on a selection, in a palette, as a nudge or a guided overlay.',
    items: builder('In-page assist')(
      'Selection Toolbar',
      'Inline Suggestion',
      'Ghost Text',
      'Command Palette',
      'Announcement Bar',
      'Proactive Drawer',
      'Element Spotlight',
      'Co-browse Bar',
    ),
  },
  {
    section: 'Agent Builder',
    id: 'builder-shell',
    name: 'Shell',
    description: 'The chat around the thread: welcome, starters, model picker, sharing and projects.',
    items: builder('Shell')(
      'Welcome State',
      'Starter Prompt Card',
      'Model and Tools Picker',
      'Share Dialog',
      'Project Header',
      'Project Setup',
    ),
  },
  {
    section: 'Agent Builder',
    id: 'builder-input',
    name: 'Input',
    description: 'The composer, dropping files and answering the agent’s questions.',
    items: [
      ...builder('Input')('Prompt Input', 'Clarifying Question', 'Drop Overlay'),
      alias('Attachment Menu', 'Agent Builder/Input/Prompt Input'),
      alias('Response Controls', 'Agent Builder/Input/Prompt Input'),
    ],
  },
  {
    section: 'Agent Builder',
    id: 'builder-messages',
    name: 'Messages',
    description: 'A full turn in the thread.',
    items: builder('Messages')('Message Row'),
  },
  {
    section: 'Agent Builder',
    id: 'builder-status',
    name: 'Agent status',
    description: 'What the agent is doing: placeholders, reasoning and tool calls.',
    items: [
      ...builder('Agent status')(
        'Streaming Placeholder',
        'Task Tray',
        'Thinking Panel',
        'Tool Call Item',
        'Tool Call Accordion',
      ),
      alias('Typing Indicator', 'Agent Builder/Agent status/Streaming Placeholder'),
    ],
  },
  {
    section: 'Agent Builder',
    id: 'builder-sources',
    name: 'Sources',
    description: 'Previews, cards and the full list of sources behind an answer.',
    items: builder('Sources')('Citation Hovercard', 'Source Card', 'Citation Drawer'),
  },
  {
    section: 'Agent Builder',
    id: 'builder-memory',
    name: 'Memory',
    description: 'Thread instructions and what the agent remembers.',
    items: [
      ...builder('Memory')('Instructions Banner', 'Memory Notice', 'Memory Manager'),
      alias('Memory Chip', 'Agent Builder/Memory/Memory Notice'),
      alias('Memory In Use', 'Agent Builder/Memory/Memory Notice'),
    ],
  },
  {
    section: 'Agent Builder',
    id: 'builder-actions',
    name: 'Actions',
    description: 'Approvals and connected apps.',
    items: builder('Actions')('Approval Card', 'Connector Card'),
  },
  {
    section: 'Agent Builder',
    id: 'builder-widgets',
    name: 'Widgets & artifacts',
    description: 'Rich output inside the thread: files, data, media and artifacts.',
    items: [
      ...builder('Widgets & artifacts')(
        'File Output Card',
        'Widget Metric Card',
        'Widget Media',
        'Widget Table',
        'Image Generation Card',
        'Artifact Panel',
        'Artifact Chip',
        'Document Canvas',
        'Version History',
        'Sync Indicator',
      ),
      alias('Widget Audio', 'Agent Builder/Widgets & artifacts/Widget Media'),
      alias('Widget Metric Group', 'Agent Builder/Widgets & artifacts/Widget Metric Card'),
    ],
  },
  {
    section: 'Agent Builder',
    id: 'builder-feedback',
    name: 'Feedback',
    description: 'Asking the user how it went.',
    items: builder('Feedback')('Rating', 'Feedback Reason', 'NPS', 'Survey', 'Poll'),
  },
  {
    section: 'Agent Builder',
    id: 'builder-tasks',
    name: 'Tasks',
    description:
      'A long task from brief to summary: scope, plan, limits, progress, changes and parallel agents.',
    items: builder('Tasks')(
      'Task Brief',
      'Question Set',
      'Task Settings',
      'Run Limits',
      'Task Plan',
      'Change Review',
      'Progress Timeline',
      'Activity Feed',
      'Parallel Agents',
      'Task Summary',
    ),
  },
  {
    section: 'Agent Builder',
    id: 'builder-evidence',
    name: 'Evidence & decisions',
    description: 'Findings with their confidence, open questions, conflicts and comparisons.',
    items: builder('Evidence & decisions')(
      'Insight Card',
      'Open Items',
      'Conflict Resolver',
      'Criteria Matrix',
      'Deliverable Outline',
    ),
  },
  {
    section: 'Agent Builder',
    id: 'builder-catalog',
    name: 'Catalog & scheduling',
    description: 'Things to book or buy, where they are, and when they’re available.',
    items: builder('Catalog & scheduling')(
      'Offer Card',
      'Offer Carousel',
      'Item Detail',
      'Comparison Table',
      'Location List',
      'Map View',
      'Media Gallery',
      'Availability Calendar',
      'Slot List',
      'Quantity Selector',
    ),
  },
  {
    section: 'Agent Builder',
    id: 'builder-checkout',
    name: 'Checkout & orders',
    description: 'From basket to confirmation, and what happens after.',
    items: builder('Checkout & orders')(
      'Order Summary',
      'Extras',
      'Checkout Handoff',
      'Confirmation',
      'Status Tracker',
    ),
  },
  {
    section: 'Agent Builder',
    id: 'builder-trust',
    name: 'Trust & handoff',
    description: 'Safety checks, saved preferences, identity checks and handing over to a person.',
    items: builder('Trust & handoff')(
      'Guardrail Notice',
      'Preference Capture',
      'Identity Check',
      'Human Handoff',
      'Response Time',
    ),
  },
]
