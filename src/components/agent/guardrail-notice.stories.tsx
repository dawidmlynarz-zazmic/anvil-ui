import preview from '#.storybook/preview'
import { expect, userEvent, waitFor, within } from 'storybook/test'

import { Button } from '@/components/ui/button'
import { ExternalLinkIcon, Icon, PencilIcon } from '@/components/ui/icon'

import { GuardrailNotice } from './guardrail-notice'
import { MessageRow } from './message-row'

// Not drawn in Figma yet (code ahead of Figma, docs/component-status.md): the link opens the Agent
// Patterns › Trust & preferences section, where it belongs.
const FIGMA = 'https://www.figma.com/design/2170cRKZD9nhz325op4rL1/?node-id=10771-3272'

const STATUSES = ['blocked', 'redacted', 'flagged'] as const

const LINES = {
  blocked: 'I didn’t send this message: it contained a card number.',
  redacted: 'I hid an email address from this answer.',
  flagged: 'This answer mentions medical dosages. Check it with a professional.',
} as const

const rephrase = (
  <Button variant="outline" intent="neutral" size="xs">
    <Icon icon={PencilIcon} />
    Rephrase
  </Button>
)

const learnMore = (
  <Button variant="ghost" intent="neutral" size="xs">
    <Icon icon={ExternalLinkIcon} />
    Northwind Labs data policy
  </Button>
)

const meta = preview.meta({
  title: 'Agent Builder/Trust & handoff/Guardrail Notice',
  tags: ['agent-builder', 'messages'],
  component: GuardrailNotice,
  parameters: {
    layout: 'padded',
    design: { type: 'figma', url: FIGMA },
    // Figma: not drawn yet; `status`, the line and the “Why?” popover are code-first.
    figmaProps: [],
    guide: {
      use: [
        'Right where a safety check changed what the agent did: a message it would not send, content it hid, an answer it let through with a caution.',
        'Say what happened in one line, and give the rule behind it in “Why?” (`title`, `description`).',
        'Add `action` when the user can do something about it: Rephrase, Request review.',
      ],
      avoid: [
        'Errors that aren’t policy (a tool failed, the connection dropped): use Alert or the failed Message Row.',
        'Asking before a risky action: use Approval Card.',
        'Account-wide limits (usage, rate limit): use Alert `size="sm"` as a banner.',
      ],
      content: [
        'The line: first person, what happened and what it was about (“I didn’t send this message: it contained a card number.”). Never repeat the blocked content.',
        '“Why?” title: the rule as a plain statement (“Payment details stay out of chat”); description: what the check looks for and what to do instead.',
        'Blocked means nothing happened; redacted means part was hidden; flagged means it went through with a caution.',
      ],
      a11y: [
        'The notice is `role="status"` (polite): it is read in turn, not as an interruption.',
        'The icon is decorative; the line carries the meaning, so the tone is never the only signal.',
        '“Why?” is a button that opens a Popover dialog named by `title` and described by `description`.',
      ],
    },
    docs: {
      description: {
        component:
          'One line in the thread saying what a safety check did (`@/components/agent/guardrail-notice`). Built on Alert (xs, rule) + Popover + Button. `status` blocked · redacted · flagged sets the tone and icon; `children` is the line; `title` / `description` / `actions` fill the “Why?” popover; `action` is a next step. `open` is a live control.',
      },
      story: { inline: false, height: '260px' },
    },
  },
  args: {
    status: 'blocked' as const,
    open: false,
    title: 'Payment details stay out of chat',
    description:
      'Card numbers, bank details and passwords are never sent in a message. Share them in the secure payment form instead.',
    children: LINES.blocked,
  },
  argTypes: {
    status: { control: 'inline-radio', options: STATUSES },
    open: { control: 'boolean' },
    defaultOpen: { control: 'boolean' },
    title: { control: 'text' },
    description: { control: 'text' },
    children: { control: 'text' },
    actions: { control: false },
    action: { control: false },
    onOpenChange: { control: false, table: { category: 'Events' } },
    onOpenAutoFocus: { control: false, table: { category: 'Events' } },
  },
  render: (args) => <GuardrailNotice {...args} actions={learnMore} action={rephrase} />,
})

/** Status, the line, the “Why?” text and open are in Controls. */
export const Default = meta.story()

Default.test('is a status line with a Why? popover', async ({ canvas, canvasElement }) => {
  await expect(canvas.getByRole('status')).toHaveTextContent(LINES.blocked)
  await userEvent.click(canvas.getByRole('button', { name: 'Why?' }))
  const body = within(canvasElement.ownerDocument.body)
  const dialog = await body.findByRole('dialog', { name: 'Payment details stay out of chat' })
  await expect(dialog).toHaveAccessibleDescription(/never sent in a message/)
  await userEvent.keyboard('{Escape}')
  await waitFor(() => expect(body.queryByRole('dialog')).toBeNull())
  await expect(canvas.getByRole('button', { name: 'Why?' })).toHaveFocus()
})

/** Blocked (nothing happened), redacted (part hidden) and flagged (went through with a caution). */
export const Statuses = meta.story({
  render: () => (
    <div className="flex max-w-160 flex-col items-start gap-3">
      {STATUSES.map((status) => (
        <GuardrailNotice key={status} status={status} title="Why" description="The rule behind it.">
          {LINES[status]}
        </GuardrailNotice>
      ))}
    </div>
  ),
})

/** Just the line: no “Why?” and no action. */
export const LineOnly = meta.story({
  args: { title: undefined, description: undefined },
  render: (args) => <GuardrailNotice {...args} />,
})

LineOnly.test('shows no buttons', async ({ canvas }) => {
  await expect(canvas.queryByRole('button')).toBeNull()
})

/** In a thread: the user’s message wasn’t sent, and the agent says why under it. */
export const InThread = meta.story({
  render: () => (
    <div className="flex max-w-(--shell-thread-max) flex-col gap-4">
      <MessageRow role="user" timestamp="10:42">
        Here’s my card so you can book it: 4111 •••• •••• ••••
      </MessageRow>
      <GuardrailNotice
        status="blocked"
        className="self-end"
        title="Payment details stay out of chat"
        description="Card numbers, bank details and passwords are never sent in a message. Share them in the secure payment form instead."
        action={
          <Button variant="outline" intent="neutral" size="xs">
            Open payment form
          </Button>
        }
      >
        {LINES.blocked}
      </GuardrailNotice>
    </div>
  ),
})

const LONG =
  'A long notice that wraps onto several lines to check that the icon, the Why button and the action keep their place in a narrow column'

/** Stress test: a long line in a narrow column wraps, and the buttons keep their size. */
export const LongContent = meta.story({
  args: { children: LONG },
  decorators: [(Story) => <div className="w-80">{Story()}</div>],
})

LongContent.test('stays in its column', async ({ canvasElement }) => {
  const root = canvasElement.querySelector<HTMLElement>('[data-slot=guardrail-notice]')!
  const column = root.parentElement!.getBoundingClientRect()
  for (const el of [root, ...root.querySelectorAll<HTMLElement>('*')]) {
    await expect(el.getBoundingClientRect().right).toBeLessThanOrEqual(column.right + 1)
  }
})
