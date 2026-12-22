import * as React from 'react'

import { cn } from '@/lib/utils'
import { useIsMobile } from '@/hooks/use-mobile'
import { ChatShell } from '@/components/agent/chat-shell'
import { PulseDot } from '@/components/agent/pulse-dot'
import { IconTile } from '@/components/anvil/icon-tile'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { BotIcon, ChevronLeftIcon, Icon, type LucideIcon } from '@/components/ui/icon'
import { Item, ItemGroup } from '@/components/ui/item'
import { ResizableHandle, ResizablePanel, ResizablePanelGroup } from '@/components/ui/resizable'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'

// Agent Inbox (code ahead of Figma, 2026-12; docs/component-status.md): every agent thread, sorted by
// what it needs from you, beside the open thread. Built from existing parts, nothing re-drawn:
// - `AgentInbox`: the list pane (a heading, Tabs for the views needs-you · running · all with count
//   Badges, the rows) and the thread pane (a Chat Shell, `surface="side-panel"`) on Resizable, like
//   Split Canvas. Mobile: the list, or the open thread with a Back button (`thread` + `onBack`).
// - `AgentInboxItem`: a selectable row (Item `asChild` on a button, `aria-current` when open): the
//   agent's Icon Tile, the thread title and its last line, the time, and a status Badge: needs-you
//   (warning; `reason` names it: “Approval”, “Question”) · running (agent, Pulse Dot) · done (neutral) ·
//   failed (destructive). Needs-you rows also take an `action` (an xs Button) to answer in place.
// The views filter; the rows you pass are the ones for the current `view` (the inbox does not filter).

type AgentInboxView = 'needs-you' | 'running' | 'all'
type AgentThreadStatus = 'needs-you' | 'running' | 'done' | 'failed'

const VIEWS: { value: AgentInboxView; label: string }[] = [
  { value: 'needs-you', label: 'Needs you' },
  { value: 'running', label: 'Running' },
  { value: 'all', label: 'All' },
]

const STATUS: Record<
  AgentThreadStatus,
  { label: string; tone: 'warning' | 'agent' | 'neutral' | 'destructive' }
> = {
  'needs-you': { label: 'Needs you', tone: 'warning' },
  running: { label: 'Running', tone: 'agent' },
  done: { label: 'Done', tone: 'neutral' },
  failed: { label: 'Failed', tone: 'destructive' },
}

function AgentInbox({
  title = 'Inbox',
  view,
  defaultView = 'needs-you',
  onViewChange,
  counts,
  thread,
  onBack,
  listSize = 34,
  className,
  children,
  ...props
}: Omit<React.ComponentProps<'div'>, 'title'> & {
  /** The list pane's heading. */
  title?: React.ReactNode
  view?: AgentInboxView
  defaultView?: AgentInboxView
  onViewChange?: (view: AgentInboxView) => void
  /** The count Badge on each view's tab. */
  counts?: Partial<Record<AgentInboxView, number>>
  /** The open thread: ChatShellHeader + ChatShellThread (+ ChatShellComposer). */
  thread?: React.ReactNode
  /** Mobile: back from the open thread to the list. */
  onBack?: () => void
  /** The list pane's starting width, in % of the row (24–50). */
  listSize?: number
}) {
  const mobile = useIsMobile()
  const list = (
    <section aria-label="Agent threads" className="flex h-full min-h-0 flex-col">
      <h2 className="shrink-0 px-4 pt-4 pb-2 type-text-base-semibold">{title}</h2>
      <Tabs
        value={view}
        defaultValue={defaultView}
        onValueChange={(next) => onViewChange?.(next as AgentInboxView)}
        className="min-h-0 flex-1 gap-0"
      >
        <TabsList aria-label="Views" className="w-full shrink-0 px-4">
          {VIEWS.map(({ value, label }) => (
            <TabsTrigger key={value} value={value}>
              {label}
              {counts?.[value] !== undefined && (
                <Badge variant="subtle" tone={value === 'needs-you' ? 'warning' : 'neutral'} size="xs">
                  {counts[value]}
                </Badge>
              )}
            </TabsTrigger>
          ))}
        </TabsList>
        {VIEWS.map(({ value }) => (
          <TabsContent key={value} value={value} className="min-h-0 overflow-y-auto p-2">
            <ItemGroup className="gap-0.5">{children}</ItemGroup>
          </TabsContent>
        ))}
      </Tabs>
    </section>
  )
  const threadPane = thread && (
    <ChatShell surface="side-panel" className="min-h-0">
      {thread}
    </ChatShell>
  )

  return (
    <div
      data-slot="agent-inbox"
      data-shell="full-screen"
      className={cn('flex h-full min-h-0 w-full min-w-0 flex-col bg-background text-foreground', className)}
      {...props}
    >
      {mobile ? (
        thread ? (
          <div className="flex min-h-0 flex-1 flex-col">
            <div className="shrink-0 border-b px-2 py-1">
              <Button variant="ghost" intent="neutral" size="sm" onClick={onBack}>
                <Icon icon={ChevronLeftIcon} />
                {title}
              </Button>
            </div>
            {threadPane}
          </div>
        ) : (
          list
        )
      ) : (
        <ResizablePanelGroup orientation="horizontal" className="min-h-0 flex-1">
          <ResizablePanel defaultSize={String(listSize)} minSize="24" maxSize="50">
            {list}
          </ResizablePanel>
          <ResizableHandle aria-label="Resize the list and the thread" />
          <ResizablePanel minSize="50">{threadPane}</ResizablePanel>
        </ResizablePanelGroup>
      )}
    </div>
  )
}

function AgentInboxItem({
  status = 'running',
  reason,
  agent,
  icon = BotIcon,
  title,
  preview,
  time,
  selected,
  action,
  className,
  ...props
}: Omit<React.ComponentProps<'button'>, 'title'> & {
  status?: AgentThreadStatus
  /** needs-you: what it needs, in the Badge: “Approval”, “Question”. */
  reason?: string
  /** The agent's name, before the last line: “Research agent”. */
  agent?: React.ReactNode
  icon?: LucideIcon
  /** The thread: “Team-plan pricing research”. */
  title: React.ReactNode
  /** The last line: “Approve the refund of $129.00?” */
  preview?: React.ReactNode
  /** “2m”, “09:14”, “Mon”. */
  time?: React.ReactNode
  /** The open thread (aria-current). */
  selected?: boolean
  /** needs-you: answer in place, e.g. an outline xs Approve Button. */
  action?: React.ReactNode
}) {
  const badge = STATUS[status]
  return (
    <div role="listitem" data-slot="agent-inbox-item" data-status={status} className="flex flex-col">
      <Item
        asChild
        size="xs"
        selected={selected}
        className={cn(
          'w-full flex-nowrap items-start gap-3 rounded-lg p-2.5 text-start hover:bg-muted data-[selected=true]:hover:bg-info-subtle',
          className,
        )}
      >
        <button type="button" aria-current={selected || undefined} {...props}>
          <IconTile icon={icon} tone="agent" size="sm" shape="circle" />
          <span className="flex min-w-0 flex-1 flex-col gap-0.5">
            <span className="flex items-baseline gap-2">
              <span className="min-w-0 flex-1 truncate type-text-sm-medium text-foreground">{title}</span>
              {time && <span className="shrink-0 type-text-xs-normal text-muted-foreground">{time}</span>}
            </span>
            {(agent || preview) && (
              <span className="line-clamp-2 type-text-xs-normal text-muted-foreground">
                {agent && <span className="type-text-xs-medium text-foreground">{agent}: </span>}
                {preview}
              </span>
            )}
            <span className="mt-1 flex">
              <Badge variant="subtle" tone={badge.tone} size="xs" indicator={status !== 'running'}>
                {status === 'running' && <PulseDot className="-ms-0.5 size-2.5" />}
                {status === 'needs-you' && reason ? `${badge.label} · ${reason}` : badge.label}
              </Badge>
            </span>
          </span>
        </button>
      </Item>
      {action && status === 'needs-you' && <div className="flex gap-1 ps-13.5 pt-1 pb-2">{action}</div>}
    </div>
  )
}

export { AgentInbox, AgentInboxItem, type AgentInboxView, type AgentThreadStatus }
