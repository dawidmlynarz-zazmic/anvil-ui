import * as React from 'react'
import preview from '#.storybook/preview'
import { expect, fn, userEvent, within } from 'storybook/test'

import { ShellFooter } from '@/components/anvil/shell'
import { IconTile } from '@/components/anvil/icon-tile'
import { Button } from '@/components/ui/button'
import {
  BotIcon,
  CalendarIcon,
  CheckIcon,
  CreditCardIcon,
  DatabaseIcon,
  Icon,
  NewspaperIcon,
  SearchIcon,
  type LucideIcon,
} from '@/components/ui/icon'

import { AgentInbox, AgentInboxItem, type AgentInboxView, type AgentThreadStatus } from './agent-inbox'
import { ApprovalCard, ApprovalCardField } from './approval-card'
import { ChatShellComposer, ChatShellHeader, ChatShellThread } from './chat-shell'
import { MessageRow } from './message-row'
import { PromptInput } from './prompt-input'

// Not drawn in Figma yet (code ahead of Figma, docs/component-status.md): the link opens the Agent
// Builder › Surfaces page, where it belongs.
const FIGMA = 'https://www.figma.com/design/2170cRKZD9nhz325op4rL1/?node-id=10738-11'

type Thread = {
  id: string
  status: AgentThreadStatus
  reason?: string
  agent: string
  icon: LucideIcon
  title: string
  preview: string
  time: string
}

const THREADS: Thread[] = [
  {
    id: 'refund',
    status: 'needs-you',
    reason: 'Approval',
    agent: 'Billing agent',
    icon: CreditCardIcon,
    title: 'Refund order 48213',
    preview: 'Approve a $129.00 refund to Maya Chen?',
    time: '2m',
  },
  {
    id: 'launch',
    status: 'needs-you',
    reason: 'Question',
    agent: 'Planning agent',
    icon: CalendarIcon,
    title: 'Q3 launch plan',
    preview: 'Which launch date should I plan for: September 15 or September 29?',
    time: '14m',
  },
  {
    id: 'pricing',
    status: 'running',
    agent: 'Research agent',
    icon: SearchIcon,
    title: 'Team-plan pricing research',
    preview: 'Comparing feature limits · step 3 of 5',
    time: '6m',
  },
  {
    id: 'leads',
    status: 'running',
    agent: 'Data agent',
    icon: DatabaseIcon,
    title: 'Enrich the Northwind Labs lead list',
    preview: '148 of 400 rows filled in',
    time: '2m',
  },
  {
    id: 'venue',
    status: 'failed',
    agent: 'Travel agent',
    icon: BotIcon,
    title: 'Book the offsite venue',
    preview: 'The venue’s booking page didn’t respond.',
    time: 'Mon',
  },
  {
    id: 'digest',
    status: 'done',
    agent: 'Digest agent',
    icon: NewspaperIcon,
    title: 'Weekly launch digest',
    preview: 'Your digest is ready: 3 decisions, 5 open items.',
    time: '09:00',
  },
]

const inView = (view: AgentInboxView) => (t: Thread) =>
  view === 'all' || (view === 'needs-you' ? t.status === 'needs-you' : t.status === 'running')

const COUNTS = {
  'needs-you': THREADS.filter(inView('needs-you')).length,
  running: THREADS.filter(inView('running')).length,
  all: THREADS.length,
}

function ThreadPane({ thread }: { thread: Thread }) {
  return (
    <>
      <ChatShellHeader
        media={<IconTile icon={thread.icon} tone="agent" size="sm" shape="circle" />}
        title={thread.title}
        subtitle={thread.agent}
      />
      <ChatShellThread>
        <MessageRow role="assistant" author={thread.agent} timestamp={thread.time}>
          {thread.preview}
        </MessageRow>
        {thread.id === 'refund' && (
          <ApprovalCard
            title="Refund order 48213"
            subtitle="Billing · issue_refund"
            note="The refund goes to Maya Chen straight away. It can’t be reversed."
            footer={
              <ShellFooter variant="card">
                <span className="flex-1" />
                <Button variant="outline" intent="destructive" size="sm">
                  Deny
                </Button>
                <Button intent="brand" size="sm">
                  <Icon icon={CheckIcon} />
                  Approve
                </Button>
              </ShellFooter>
            }
          >
            <ApprovalCardField label="Customer">Maya Chen · Northwind Labs</ApprovalCardField>
            <ApprovalCardField label="Amount">$129.00 to the original payment</ApprovalCardField>
          </ApprovalCard>
        )}
      </ChatShellThread>
      <ChatShellComposer>
        <PromptInput aria-label={`Message the ${thread.agent.toLowerCase()}`} size="compact" />
      </ChatShellComposer>
    </>
  )
}

/** In-place answers for the rows that need you. */
function answer(thread: Thread, onAnswer?: (id: string, value: string) => void) {
  if (thread.id === 'refund')
    return (
      <Button variant="outline" intent="neutral" size="xs" onClick={() => onAnswer?.(thread.id, 'approve')}>
        <Icon icon={CheckIcon} />
        Approve refund
      </Button>
    )
  if (thread.id === 'launch')
    return (
      <>
        <Button variant="outline" intent="neutral" size="xs" onClick={() => onAnswer?.(thread.id, '15')}>
          September 15
        </Button>
        <Button variant="outline" intent="neutral" size="xs" onClick={() => onAnswer?.(thread.id, '29')}>
          September 29
        </Button>
      </>
    )
  return undefined
}

function Example({
  defaultView = 'needs-you',
  defaultOpen = 'refund',
  onAnswer,
  ...props
}: Omit<React.ComponentProps<typeof AgentInbox>, 'onAnswer'> & {
  defaultOpen?: string
  onAnswer?: (id: string, value: string) => void
}) {
  const [view, setView] = React.useState<AgentInboxView>(defaultView)
  const [openId, setOpenId] = React.useState<string | undefined>(defaultOpen)
  const open = THREADS.find((t) => t.id === openId)
  return (
    <div className="h-160 max-h-[90vh] overflow-hidden rounded-xl border">
      <AgentInbox
        {...props}
        view={view}
        onViewChange={setView}
        counts={COUNTS}
        thread={open && <ThreadPane thread={open} />}
        onBack={() => setOpenId(undefined)}
      >
        {THREADS.filter(inView(view)).map((t) => (
          <AgentInboxItem
            key={t.id}
            status={t.status}
            reason={t.reason}
            agent={t.agent}
            icon={t.icon}
            title={t.title}
            preview={t.preview}
            time={t.time}
            selected={t.id === openId}
            onClick={() => setOpenId(t.id)}
            action={answer(t, onAnswer)}
          />
        ))}
      </AgentInbox>
    </div>
  )
}

const meta = preview.meta({
  title: 'Agent Builder/Surfaces/Agent Inbox',
  tags: ['agent-builder'],
  component: Example,
  subcomponents: { AgentInbox, AgentInboxItem },
  parameters: {
    layout: 'padded',
    design: { type: 'figma', url: FIGMA },
    // Figma: not drawn yet; the views, rows and split are code-first.
    figmaProps: [],
    guide: {
      use: [
        'When several agents work for the same person at once and some of them are waiting: approvals, questions, failures.',
        'Lead with Needs you: what is blocked on the user comes first, and each row says what it needs (Approval, Question).',
        'Let simple answers happen in the row (`action`: Approve, one of two dates); anything with details opens the thread.',
      ],
      avoid: [
        'One conversation with one assistant: use Chat Shell with the Sidebar’s conversation list.',
        'A glance at background work from anywhere in the app: use Task Tray.',
        'Following one task step by step: use Progress Timeline in its thread.',
      ],
      content: [
        'Row title: the job (“Refund order 48213”), not the agent. The last line is the agent’s own words, prefixed by its name.',
        'Badge reasons are one word: Approval, Question, Review. Times are short (“2m”, “09:00”, “Mon”).',
        'In-place answers say exactly what they do (“Approve refund”, “September 15”).',
      ],
      a11y: [
        'The list pane is a labelled section with a heading; the views are Tabs with counts; the rows are a list.',
        'The open row is `aria-current`; each row’s status is in its Badge text, never colour alone.',
        'In-place answer buttons sit outside the row button, so each is its own tab stop.',
        'The panes resize from the keyboard (Resizable handle); on mobile the thread replaces the list and Back returns.',
      ],
    },
    docs: {
      description: {
        component:
          'Every agent thread, sorted by what it needs from you (`@/components/agent/agent-inbox`): `AgentInbox` (`title`, `view` needs-you · running · all, `counts`, `thread`, `onBack`, `listSize`) and `AgentInboxItem` (`status` needs-you · running · done · failed, `reason`, `agent`, `icon`, `title`, `preview`, `time`, `selected`, `action`). Built on Tabs, Item, Badge, Pulse Dot, Icon Tile, Chat Shell and Resizable.',
      },
      story: { inline: false, height: '700px' },
    },
  },
  args: {
    title: 'Inbox',
    defaultView: 'needs-you',
    listSize: 34,
    onAnswer: fn(),
  },
  argTypes: {
    title: { control: 'text' },
    defaultView: { control: 'inline-radio', options: ['needs-you', 'running', 'all'] },
    listSize: { control: { type: 'range', min: 24, max: 50 } },
    onAnswer: { control: false, table: { category: 'Events' } },
  },
})

/** Needs you first; the refund thread is open. */
export const Default = meta.story()

Default.test('views filter, rows open threads, answers happen in place', async ({ canvas, args }) => {
  const list = within(canvas.getByRole('region', { name: 'Agent threads' }))
  await expect(list.getAllByRole('listitem')).toHaveLength(2)
  await expect(list.getByRole('button', { name: /Refund order 48213/ })).toHaveAttribute(
    'aria-current',
    'true',
  )
  await userEvent.click(list.getByRole('button', { name: 'September 29' }))
  await expect(args.onAnswer).toHaveBeenCalledWith('launch', '29')
  await userEvent.click(list.getByRole('button', { name: /Q3 launch plan/ }))
  await expect(canvas.getByRole('heading', { name: 'Q3 launch plan' })).toBeVisible()
  await userEvent.click(list.getByRole('tab', { name: /All/ }))
  await expect(list.getAllByRole('listitem')).toHaveLength(6)
})

/** All threads: running (Pulse Dot), failed and done rows. */
export const AllThreads = meta.story({ args: { defaultView: 'all' } })

/** Rows in every status, outside the inbox. */
export const Rows = meta.story({
  render: () => (
    <div role="list" className="flex max-w-96 flex-col gap-0.5">
      {THREADS.map((t) => (
        <AgentInboxItem
          key={t.id}
          status={t.status}
          reason={t.reason}
          agent={t.agent}
          icon={t.icon}
          title={t.title}
          preview={t.preview}
          time={t.time}
          selected={t.id === 'pricing'}
          action={answer(t)}
        />
      ))}
    </div>
  ),
})
