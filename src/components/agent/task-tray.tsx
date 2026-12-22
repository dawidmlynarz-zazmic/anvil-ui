import * as React from 'react'

import { cn } from '@/lib/utils'
import { PulseDot } from '@/components/agent/pulse-dot'
import { Button } from '@/components/ui/button'
import { CircleAlertIcon, CircleCheckIcon, Icon, type LucideIcon } from '@/components/ui/icon'
import {
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemGroup,
  ItemMedia,
  ItemTitle,
} from '@/components/ui/item'
import { Popover, PopoverContent, PopoverTitle, PopoverTrigger } from '@/components/ui/popover'
import { Progress } from '@/components/ui/progress'

// Task Tray (code ahead of Figma, 2026-12; docs/component-status.md): agents working in the background,
// one pill away. Built on Popover + Button + Pulse Dot + Item + Progress, nothing re-drawn:
// - The trigger: an outline sm pill Button. Its glyph says the most urgent state (failed → --danger
//   alert · running → Pulse Dot · all done → --success check) and its text the counts
//   (“2 running · 1 done”).
// - The popover (elevation/raised, 360px): the title, then one TaskTrayItem per task: an Item (sm) with
//   the status glyph, title, `description` (step or result), a 4px agent Progress while running, and
//   `actions` (ghost xs Buttons: Open, Stop, Retry).
// The trigger's name starts with its visible text (WCAG 2.5.3), then says what it opens.

type TaskTrayStatus = 'running' | 'done' | 'failed'

const GLYPH: Record<Exclude<TaskTrayStatus, 'running'>, { icon: LucideIcon; className: string }> = {
  done: { icon: CircleCheckIcon, className: 'text-success' },
  failed: { icon: CircleAlertIcon, className: 'text-danger' },
}

function StatusGlyph({ status }: { status: TaskTrayStatus }) {
  if (status === 'running') return <PulseDot />
  const glyph = GLYPH[status]
  return <Icon icon={glyph.icon} className={glyph.className} />
}

function TaskTray({
  running = 0,
  done = 0,
  failed = 0,
  title = 'Background tasks',
  open,
  defaultOpen,
  onOpenChange,
  onOpenAutoFocus,
  className,
  children,
  ...props
}: Omit<React.ComponentProps<typeof Button>, 'title'> & {
  /** How many tasks are running, done and failed: the trigger’s text and glyph. */
  running?: number
  done?: number
  failed?: number
  /** The popover title. */
  title?: React.ReactNode
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: (open: boolean) => void
  onOpenAutoFocus?: React.ComponentProps<typeof PopoverContent>['onOpenAutoFocus']
}) {
  const counts = [
    failed > 0 && `${failed} failed`,
    running > 0 && `${running} running`,
    done > 0 && `${done} done`,
  ].filter(Boolean) as string[]
  const label = counts.join(' · ') || 'No tasks'
  const status: TaskTrayStatus = failed > 0 ? 'failed' : running > 0 ? 'running' : 'done'
  return (
    <Popover open={open} defaultOpen={defaultOpen} onOpenChange={onOpenChange}>
      <PopoverTrigger asChild>
        <Button
          data-slot="task-tray"
          data-status={status}
          variant="outline"
          intent="neutral"
          size="sm"
          shape="pill"
          aria-label={`${label}, background tasks`}
          className={cn(className)}
          {...props}
        >
          {(running > 0 || done > 0 || failed > 0) && <StatusGlyph status={status} />}
          {label}
        </Button>
      </PopoverTrigger>
      <PopoverContent
        data-slot="task-tray-content"
        align="end"
        onOpenAutoFocus={onOpenAutoFocus}
        className="w-90 max-w-[calc(100vw-2rem)] gap-2 p-2"
      >
        <PopoverTitle className="px-2 pt-1 type-text-sm-semibold">{title}</PopoverTitle>
        <ItemGroup className="gap-1">{children}</ItemGroup>
      </PopoverContent>
    </Popover>
  )
}

/** One background task: status glyph, title, the step or result, a bar while running, and actions. */
function TaskTrayItem({
  status = 'running',
  title,
  description,
  progress,
  actions,
  className,
  ...props
}: Omit<React.ComponentProps<typeof Item>, 'title'> & {
  status?: TaskTrayStatus
  title: React.ReactNode
  /** The current step or the result: “Step 3 of 5 · 4m”, “Report ready”. */
  description?: React.ReactNode
  /** 0–100, shown while running. */
  progress?: number
  /** Ghost xs Buttons: Open, Stop, Retry. */
  actions?: React.ReactNode
}) {
  return (
    <Item
      data-slot="task-tray-item"
      data-status={status}
      size="sm"
      role="listitem"
      className={cn('items-start', className)}
      {...props}
    >
      <ItemMedia className="mt-0.5 size-4 [&_svg]:size-4">
        <StatusGlyph status={status} />
      </ItemMedia>
      <ItemContent className="gap-1">
        <ItemTitle>{title}</ItemTitle>
        {description && <ItemDescription>{description}</ItemDescription>}
        {status === 'running' && progress !== undefined && (
          <Progress aria-label="Progress" value={progress} size="sm" tone="agent" className="mt-1" />
        )}
      </ItemContent>
      {actions && <ItemActions className="gap-1">{actions}</ItemActions>}
    </Item>
  )
}

export { TaskTray, TaskTrayItem, type TaskTrayStatus }
