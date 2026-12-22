import * as React from 'react'

import { cn } from '@/lib/utils'
import { TaskCard } from '@/components/agent/task-card'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Badge } from '@/components/ui/badge'
import { Label } from '@/components/ui/label'
import {
  Icon,
  ShieldAlertIcon,
  ShieldCheckIcon,
  ShieldXIcon,
  TriangleAlertIcon,
  type LucideIcon,
} from '@/components/ui/icon'

// Figma Agent Builder › Core Kit › approval card (10728:2418): confirmation before an action with
// side effects. --card, border, radius xl, shadow-sm, max 640px. Header (16px, divider): 32px
// radius-lg tile + title text/sm/semibold + subtitle text/xs muted + a Badge (subtle, xs,
// indicator). Details (16px, 10px
// gap): ApprovalCardField rows (96px label column) and an optional warning `note` (Alert, size xs). Then either
// ShellFooter variant card (--muted bar, `note`) or ActionStatus (Figma action status:
// executing --agent-subtle with pulse + progress · failed --danger-subtle · expired --muted).
// Figma `state` → `status` (domain status, never an interaction state). Denied and expired dim
// the details with --muted-foreground instead of Figma's 55% opacity (contrast).
// Edit before run (code ahead of Figma, 2026-12): a field with `htmlFor` takes a bare control (Input,
// Select, Textarea, size sm) and its label becomes a Label; `original` shows what the agent proposed
// ("Was …") once the user changed it, so they approve the edited call knowingly.

type ApprovalStatus = 'pending' | 'approved' | 'denied' | 'executing' | 'failed' | 'expired'

const TILE: Record<ApprovalStatus, { icon: LucideIcon; tone: 'warning' | 'success' | 'destructive' }> = {
  pending: { icon: ShieldAlertIcon, tone: 'warning' },
  approved: { icon: ShieldCheckIcon, tone: 'success' },
  denied: { icon: ShieldXIcon, tone: 'destructive' },
  executing: { icon: ShieldAlertIcon, tone: 'warning' },
  failed: { icon: ShieldAlertIcon, tone: 'warning' },
  expired: { icon: ShieldAlertIcon, tone: 'warning' },
}

const BADGE: Record<
  ApprovalStatus,
  { label: string; tone: 'neutral' | 'success' | 'warning' | 'destructive' }
> = {
  pending: { label: 'Needs your approval', tone: 'warning' },
  approved: { label: 'Approved', tone: 'success' },
  denied: { label: 'Denied', tone: 'destructive' },
  executing: { label: 'Needs your approval', tone: 'warning' },
  failed: { label: 'Failed', tone: 'destructive' },
  expired: { label: 'Expired', tone: 'neutral' },
}

function ApprovalCard({
  status = 'pending',
  title,
  subtitle,
  badge,
  note,
  footer,
  className,
  children,
  ...props
}: Omit<React.ComponentProps<'article'>, 'title'> & {
  status?: ApprovalStatus
  title: React.ReactNode
  /** The action, e.g. "Action: Gmail · send message". */
  subtitle?: React.ReactNode
  /** Overrides the status label, e.g. "Approved · sent 14:22". */
  badge?: React.ReactNode
  /** Warning shown above the actions while pending, e.g. "This can't be undone once sent." */
  note?: React.ReactNode
  /** ShellFooter variant="card" (pending · approved · denied) or ActionStatus (executing · failed · expired). */
  footer?: React.ReactNode
}) {
  const tile = TILE[status]
  const tag = BADGE[status]
  return (
    <TaskCard
      data-slot="approval-card"
      data-status={status}
      icon={tile.icon}
      tone={tile.tone}
      title={title}
      subtitle={subtitle}
      badge={
        <Badge data-slot="approval-card-badge" variant="subtle" tone={tag.tone} size="xs" indicator>
          {badge ?? tag.label}
        </Badge>
      }
      footer={footer}
      className={cn('group/approval', className)}
      {...props}
    >
      {(children || (note && status === 'pending')) && (
        <div className="flex flex-col gap-2.5 p-4">
          {children}
          {note && status === 'pending' && (
            <Alert data-slot="approval-card-note" role="note" tone="warning" size="xs">
              <Icon icon={TriangleAlertIcon} />
              <AlertDescription>{note}</AlertDescription>
            </Alert>
          )}
        </div>
      )}
    </TaskCard>
  )
}

/**
 * One detail row: a 96px label and its value (Figma part / key value row, aligned). With `htmlFor` the
 * value is a bare control the user can correct before approving, and `original` shows the agent's
 * proposal under it once it changed.
 */
function ApprovalCardField({
  label,
  htmlFor,
  original,
  className,
  children,
  ...props
}: React.ComponentProps<'div'> & {
  label: React.ReactNode
  /** The id of the control in `children`: the row becomes an editable field. */
  htmlFor?: string
  /** The value the agent proposed; shown as “Was …” under an edited control. */
  original?: React.ReactNode
}) {
  const labelClass = 'w-24 shrink-0 type-text-sm-normal text-muted-foreground'
  return (
    <div
      data-slot="approval-card-field"
      data-edited={original != null ? '' : undefined}
      className={cn('flex items-start gap-3', className)}
      {...props}
    >
      {htmlFor ? (
        <Label htmlFor={htmlFor} className={cn(labelClass, 'pt-1.5')}>
          {label}
        </Label>
      ) : (
        <span className={labelClass}>{label}</span>
      )}
      <div className="flex min-w-0 flex-1 flex-col gap-1 type-text-sm-normal text-foreground group-data-[status=denied]/approval:text-muted-foreground group-data-[status=expired]/approval:text-muted-foreground">
        {children}
        {original != null && (
          <span
            data-slot="approval-card-field-original"
            id={htmlFor ? `${htmlFor}-original` : undefined}
            className="type-text-xs-normal text-muted-foreground"
          >
            Was {original}
          </span>
        )}
      </div>
    </div>
  )
}

export { ApprovalCard, ApprovalCardField, type ApprovalStatus }
