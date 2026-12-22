import * as React from 'react'

import { cn } from '@/lib/utils'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { EyeOffIcon, Icon, ShieldAlertIcon, ShieldXIcon, type LucideIcon } from '@/components/ui/icon'
import {
  Popover,
  PopoverContent,
  PopoverDescription,
  PopoverTitle,
  PopoverTrigger,
} from '@/components/ui/popover'

// Guardrail Notice (code ahead of Figma, 2026-12; docs/component-status.md): one line in the thread that
// says what a safety check did, and why on request. Built on Alert (size xs, shape rule) + Popover +
// Button, nothing re-drawn:
// - `status` blocked (destructive, shield-x: nothing was sent or done) · redacted (warning, eye-off:
//   part of the content was hidden) · flagged (warning, shield-alert: it went through, with a caution).
// - `children`: the line itself (“I didn’t send this: it contained a card number.”).
// - `title` / `description` (+ `actions`): a “Why?” ghost xs Button opens a Popover naming the rule.
// - `action`: a next step beside it (Rephrase, Request review).
// role="status" (polite), not Alert's role="alert": the notice belongs to the conversation, it is not
// an interruption.

type GuardrailStatus = 'blocked' | 'redacted' | 'flagged'

const STATUS: Record<GuardrailStatus, { icon: LucideIcon; tone: 'destructive' | 'warning' }> = {
  blocked: { icon: ShieldXIcon, tone: 'destructive' },
  redacted: { icon: EyeOffIcon, tone: 'warning' },
  flagged: { icon: ShieldAlertIcon, tone: 'warning' },
}

function GuardrailNotice({
  status = 'blocked',
  title,
  description,
  actions,
  action,
  open,
  defaultOpen,
  onOpenChange,
  onOpenAutoFocus,
  className,
  children,
  ...props
}: Omit<React.ComponentProps<'div'>, 'title'> & {
  status?: GuardrailStatus
  /** “Why?” popover title, e.g. the rule: “Payment details stay out of chat”. */
  title?: React.ReactNode
  /** “Why?” popover text: what the check looks for and what the user can do. */
  description?: React.ReactNode
  /** “Why?” popover actions (xs Buttons), e.g. Learn more. */
  actions?: React.ReactNode
  /** A next step beside the line (an outline xs Button: Rephrase, Request review). */
  action?: React.ReactNode
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: (open: boolean) => void
  onOpenAutoFocus?: React.ComponentProps<typeof PopoverContent>['onOpenAutoFocus']
}) {
  const { icon, tone } = STATUS[status]
  const why = title || description || actions
  return (
    <Alert
      data-slot="guardrail-notice"
      data-status={status}
      role="status"
      tone={tone}
      size="xs"
      shape="rule"
      className={cn('w-fit max-w-full', className)}
      action={
        (why || action) && (
          <>
            {why && (
              <Popover open={open} defaultOpen={defaultOpen} onOpenChange={onOpenChange}>
                <PopoverTrigger asChild>
                  <Button variant="ghost" intent="neutral" size="xs" className="text-current">
                    Why?
                  </Button>
                </PopoverTrigger>
                <PopoverContent
                  align="end"
                  onOpenAutoFocus={onOpenAutoFocus}
                  className="w-80 max-w-160 gap-2.5 p-3"
                >
                  {title && <PopoverTitle className="type-text-sm-semibold">{title}</PopoverTitle>}
                  {description && (
                    <PopoverDescription className="type-text-xs-normal">{description}</PopoverDescription>
                  )}
                  {actions && <div className="flex flex-wrap gap-1">{actions}</div>}
                </PopoverContent>
              </Popover>
            )}
            {action}
          </>
        )
      }
      {...props}
    >
      <Icon icon={icon} />
      <AlertDescription>{children}</AlertDescription>
    </Alert>
  )
}

export { GuardrailNotice, type GuardrailStatus }
