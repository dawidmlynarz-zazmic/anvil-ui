import * as React from 'react'
import preview from '#.storybook/preview'
import { expect, fn, userEvent } from 'storybook/test'

import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Textarea } from '@/components/ui/textarea'
import { ShellFooter } from '@/components/anvil/shell'
import { CheckIcon, ExternalLinkIcon, Icon, PencilIcon, RotateCcwIcon } from '@/components/ui/icon'

import { ApprovalCard, ApprovalCardField, type ApprovalStatus } from './approval-card'
import { ActionStatus } from './action-status'

const FIGMA = 'https://www.figma.com/design/2170cRKZD9nhz325op4rL1/?node-id=10728-2418'

const STATUSES = ['pending', 'approved', 'denied', 'executing', 'failed', 'expired'] as const

function Footer({
  status,
  onApprove,
  onDeny,
}: {
  status: ApprovalStatus
  onApprove?: () => void
  onDeny?: () => void
}) {
  switch (status) {
    case 'pending':
      return (
        <ShellFooter variant="card">
          <Button variant="ghost" intent="neutral" size="sm">
            <Icon icon={PencilIcon} />
            Edit
          </Button>
          <span className="flex-1" />
          <Button variant="outline" intent="destructive" size="sm" onClick={onDeny}>
            Deny
          </Button>
          <Button intent="brand" size="sm" onClick={onApprove}>
            <Icon icon={CheckIcon} />
            Approve
          </Button>
        </ShellFooter>
      )
    case 'approved':
      return (
        <ShellFooter variant="card" note="You approved this email · 10:42">
          <Button variant="ghost" intent="neutral" size="sm">
            <Icon icon={ExternalLinkIcon} />
            Open in Mail
          </Button>
        </ShellFooter>
      )
    case 'denied':
      return (
        <ShellFooter variant="card" note="You denied this email. Nothing was sent.">
          <Button variant="ghost" intent="neutral" size="sm">
            <Icon icon={PencilIcon} />
            Edit and retry
          </Button>
        </ShellFooter>
      )
    case 'executing':
      return (
        <ActionStatus
          status="executing"
          progress={40}
          action={
            <Button variant="ghost" intent="neutral" size="xs">
              Cancel
            </Button>
          }
        >
          Sending to 24 recipients…
        </ActionStatus>
      )
    case 'failed':
      return (
        <ActionStatus
          status="failed"
          action={
            <Button variant="outline" intent="neutral" size="xs">
              <Icon icon={RotateCcwIcon} />
              Retry
            </Button>
          }
        >
          Couldn’t send: Mail disconnected
        </ActionStatus>
      )
    case 'expired':
      return (
        <ActionStatus
          status="expired"
          action={
            <Button variant="ghost" intent="neutral" size="xs">
              Request again
            </Button>
          }
        >
          This request expired after 24 hours
        </ActionStatus>
      )
  }
}

type ExampleProps = React.ComponentProps<typeof ApprovalCard> & {
  status: ApprovalStatus
  onApprove?: () => void
  onDeny?: () => void
}

/** A card with three fields and the footer that fits its status. */
function Example({ onApprove, onDeny, ...props }: ExampleProps) {
  return (
    <ApprovalCard {...props} footer={<Footer status={props.status} onApprove={onApprove} onDeny={onDeny} />}>
      <ApprovalCardField label="To">Northwind Sync beta list (24)</ApprovalCardField>
      <ApprovalCardField label="Subject">Your Northwind Sync beta invite</ApprovalCardField>
      <ApprovalCardField label="Send">Today at 14:00 PT</ApprovalCardField>
    </ApprovalCard>
  )
}

const meta = preview.meta({
  title: 'Agent Builder/Actions/Approval Card',
  tags: ['agent-builder', 'actions'],
  component: Example,
  parameters: {
    layout: 'padded',
    design: { type: 'figma', url: FIGMA },
    figmaProps: [
      {
        property: 'state',
        values: 'pending · approved · denied · executing · failed · expired',
        code: '`status` prop',
      },
      { property: 'title', values: 'text', code: '`title` prop' },
      { property: 'action', values: 'text', code: '`subtitle` prop' },
    ],
    guide: {
      use: [
        'Before the agent does something with side effects the user can’t easily undo: sending, paying, deleting, booking, sharing.',
        'Show exactly what will happen in `ApprovalCardField` rows (recipient, amount, date) so the user approves the details, not the intent.',
        'Keep the card in the thread after the decision: the footer becomes the outcome (approved note, or the Action Status strip while it runs).',
      ],
      avoid: [
        'Read-only or reversible actions (searching, drafting, summarizing): let the agent act and offer Undo instead.',
        'Connecting an app: use Connector Card. Asking a question with options: use Clarifying Question.',
        'Blocking the whole page: this is an inline card, not a dialog; use Alert Dialog only for the user’s own destructive actions.',
      ],
      content: [
        'Title: the action as a verb phrase (“Send the beta invite email”). Subtitle: where and how (“Mail · send_email”).',
        '`note`: the consequence in one sentence, only when it matters (“It can’t be unsent.”).',
        'Buttons: Approve and Deny; Edit when the user can change the details first.',
        'Edit before run: once a value changed, the primary button says so (“Run with changes”), the badge says “Edited”, and each changed field shows what the agent proposed (“Was …”).',
      ],
      a11y: [
        'The card is an `article` named by its title; the status badge repeats the state in text.',
        'Action Status is `role="status"`, so executing, failed and expired are announced.',
        'Denied and expired details use `--muted-foreground` instead of opacity to keep 4.5:1 contrast.',
        'Editable fields: `htmlFor` makes the row label a real Label for its control; point the control’s `aria-describedby` at `<id>-original` so “Was …” is read with it.',
      ],
    },
    docs: {
      description: {
        component:
          'Confirmation before an action with side effects (`@/components/agent/approval-card`). `status` pending · approved · denied · executing · failed · expired sets the tile, badge and detail tone; `title`, `subtitle` (the action), `badge` (overrides the status label), `note` (pending warning). Details are `ApprovalCardField` rows; `footer` is `ShellFooter` (variant card) (actions) or `ActionStatus` (the shared lifecycle strip with `progress` and `action`).',
      },
    },
  },
  args: {
    status: 'pending' as const,
    title: 'Send the beta invite email',
    subtitle: 'Mail · send_email',
    note: 'This sends a real email to 24 people. It can’t be unsent.',
    onApprove: fn(),
    onDeny: fn(),
  },
  argTypes: {
    status: { control: 'select', options: STATUSES },
    title: { control: 'text' },
    subtitle: { control: 'text' },
    badge: { control: 'text' },
    note: { control: 'text' },
    footer: { control: false },
    onApprove: { control: false, table: { category: 'Events' } },
    onDeny: { control: false, table: { category: 'Events' } },
  },
  render: ({ onApprove, onDeny, ...args }) => (
    <ApprovalCard
      {...args}
      footer={<Footer status={args.status ?? 'pending'} onApprove={onApprove} onDeny={onDeny} />}
    >
      <ApprovalCardField label="To">Northwind Sync beta list (24)</ApprovalCardField>
      <ApprovalCardField label="Subject">Your Northwind Sync beta invite</ApprovalCardField>
      <ApprovalCardField label="Send">Today at 14:00 PT</ApprovalCardField>
    </ApprovalCard>
  ),
})

/** Status, title and note are in Controls. */
export const Default = meta.story()

Default.test('approve and deny call back', async ({ args, canvas }) => {
  await expect(canvas.getByRole('article')).toBeVisible()
  await userEvent.click(canvas.getByRole('button', { name: 'Approve' }))
  await expect(args.onApprove).toHaveBeenCalledOnce()
  await userEvent.click(canvas.getByRole('button', { name: 'Deny' }))
  await expect(args.onDeny).toHaveBeenCalledOnce()
})

/** Figma states: pending, approved, denied, executing, failed, expired. */
export const Statuses = meta.story({
  render: (args) => (
    <div className="grid gap-6 lg:grid-cols-2">
      {STATUSES.map((status) => (
        <Example key={status} {...args} status={status} />
      ))}
    </div>
  ),
})

Statuses.test('the lifecycle strip is a live status', async ({ canvasElement }) => {
  await expect(canvasElement.querySelectorAll('[data-slot=action-status][role=status]')).toHaveLength(3)
})

const LONG =
  'A long title that wraps onto several lines to check spacing, alignment and wrapping in a narrow column'
const UNBROKEN = 'https://example.com/a/very/long/path/without/any/spaces/that/must/wrap/inside/the/column'

/** Stress test: long text and an unbroken URL in a narrow column wrap or truncate, never overflow. */
export const LongContent = meta.story({
  args: { title: LONG, subtitle: UNBROKEN, note: LONG, badge: 'Needs your approval before anything is sent' },
  decorators: [(Story) => <div className="w-80">{Story()}</div>],
})

LongContent.test('stays in its column and keeps text readable', async ({ canvasElement }) => {
  const root = canvasElement.querySelector<HTMLElement>('[data-slot=approval-card]')!
  const column = root.parentElement!.getBoundingClientRect()
  for (const el of [root, ...root.querySelectorAll<HTMLElement>('*')]) {
    await expect(el.getBoundingClientRect().right).toBeLessThanOrEqual(column.right + 1)
    // A text block squeezed by its neighbours wraps one character per line.
    if (el.childElementCount === 0 && (el.textContent ?? '').length > 20) {
      await expect(el.getBoundingClientRect().width).toBeGreaterThanOrEqual(64)
    }
  }
})

const METHODS = { original: 'Original payment', credit: 'Store credit' } as const
type Method = keyof typeof METHODS
type Refund = { amount: string; method: Method; note: string }
const PROPOSED: Refund = {
  amount: '129.00',
  method: 'original',
  note: 'Lamp arrived damaged; inside the 30-day window.',
}

function EditBeforeRunExample({
  onApprove,
  onDeny,
}: {
  onApprove?: (values: Refund, changed: (keyof Refund)[]) => void
  onDeny?: () => void
}) {
  const [values, setValues] = React.useState(PROPOSED)
  const changed = (Object.keys(PROPOSED) as (keyof Refund)[]).filter((k) => values[k] !== PROPOSED[k])
  const edited = changed.length > 0
  const was = (key: keyof Refund, shown: React.ReactNode) => (changed.includes(key) ? shown : undefined)
  const describedBy = (id: string, key: keyof Refund) =>
    changed.includes(key) ? `${id}-original` : undefined
  return (
    <ApprovalCard
      title="Refund order 48213"
      subtitle="Billing · issue_refund"
      badge={edited ? 'Edited · needs your approval' : undefined}
      note="The refund goes to Maya Chen straight away. It can’t be reversed."
      footer={
        <ShellFooter variant="card">
          {edited && (
            <Button variant="ghost" intent="neutral" size="sm" onClick={() => setValues(PROPOSED)}>
              <Icon icon={RotateCcwIcon} />
              Reset
            </Button>
          )}
          <span className="flex-1" />
          <Button variant="outline" intent="destructive" size="sm" onClick={onDeny}>
            Deny
          </Button>
          <Button intent="brand" size="sm" onClick={() => onApprove?.(values, changed)}>
            <Icon icon={CheckIcon} />
            {edited ? 'Run with changes' : 'Approve'}
          </Button>
        </ShellFooter>
      }
    >
      <ApprovalCardField label="Customer">Maya Chen · Northwind Labs</ApprovalCardField>
      <ApprovalCardField
        label="Amount"
        htmlFor="refund-amount"
        original={was('amount', `$${PROPOSED.amount}`)}
      >
        <Input
          id="refund-amount"
          size="sm"
          inputMode="decimal"
          value={values.amount}
          aria-describedby={describedBy('refund-amount', 'amount')}
          onChange={(e) => setValues({ ...values, amount: e.target.value })}
        />
      </ApprovalCardField>
      <ApprovalCardField
        label="Method"
        htmlFor="refund-method"
        original={was('method', METHODS[PROPOSED.method])}
      >
        <Select value={values.method} onValueChange={(method: Method) => setValues({ ...values, method })}>
          <SelectTrigger
            id="refund-method"
            size="sm"
            aria-describedby={describedBy('refund-method', 'method')}
          >
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {(Object.keys(METHODS) as Method[]).map((key) => (
              <SelectItem key={key} value={key}>
                {METHODS[key]}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </ApprovalCardField>
      <ApprovalCardField label="Note" htmlFor="refund-note" original={was('note', `“${PROPOSED.note}”`)}>
        <Textarea
          id="refund-note"
          value={values.note}
          aria-describedby={describedBy('refund-note', 'note')}
          onChange={(e) => setValues({ ...values, note: e.target.value })}
        />
      </ApprovalCardField>
    </ApprovalCard>
  )
}

/**
 * Edit before run: the user corrects the agent’s arguments, then approves. Changed fields show what the
 * agent proposed, and Approve becomes “Run with changes”.
 */
export const EditBeforeRun = meta.story({
  render: ({ onApprove, onDeny }) => (
    <EditBeforeRunExample
      onApprove={onApprove as (values: Refund, changed: (keyof Refund)[]) => void}
      onDeny={onDeny}
    />
  ),
})

EditBeforeRun.test('an edited value is approved with what changed', async ({ args, canvas }) => {
  const amount = canvas.getByRole('textbox', { name: 'Amount' })
  await expect(canvas.queryByText(/^Was /)).toBeNull()
  await userEvent.clear(amount)
  await userEvent.type(amount, '64.50')
  await expect(amount).toHaveAccessibleDescription('Was $129.00')
  await expect(canvas.getByText('Edited · needs your approval')).toBeVisible()
  await userEvent.click(canvas.getByRole('button', { name: 'Run with changes' }))
  await expect(args.onApprove).toHaveBeenCalledWith(expect.objectContaining({ amount: '64.50' }), ['amount'])
})

EditBeforeRun.test('reset restores the proposal', async ({ canvas }) => {
  const amount = canvas.getByRole('textbox', { name: 'Amount' })
  await userEvent.type(amount, '0')
  await userEvent.click(canvas.getByRole('button', { name: 'Reset' }))
  await expect(amount).toHaveValue('129.00')
  await expect(canvas.getByRole('button', { name: 'Approve' })).toBeVisible()
})
