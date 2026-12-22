import * as React from 'react'

import { cn } from '@/lib/utils'
import { VoiceWaveform } from '@/components/agent/voice-waveform'
import { AttachmentGroup } from '@/components/ui/attachment'
import { Button } from '@/components/ui/button'
import { DropdownMenu, DropdownMenuContent, DropdownMenuTrigger } from '@/components/ui/dropdown-menu'
import { ArrowUpIcon, Icon, MicIcon, PaperclipIcon, RotateCcwIcon } from '@/components/ui/icon'
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupText,
  InputGroupTextarea,
} from '@/components/ui/input-group'

// Figma Agent Builder › Core Kit › prompt input (10663:2292): the composer, a <form> around an
// Input Group `variant="composer"` (--background, --input stroke, 1.5px --border-action while
// focused or streaming, radius xl, 12px padding, 8px gap; compact = `size="sm"`, one row, 6px).
// Composed, nothing re-drawn: InputGroupTextarea is the prompt, InputGroupAddon holds the toolbar
// (block-end) or, in compact, the leading action (inline-start) and the actions (inline-end),
// InputGroupText the token count, InputGroupButton the attach, voice, send and Stop buttons; the
// response pill sits above the group, outside the field. `size` default: attachment tray, a
// growing textarea (text/sm like Input and Textarea, --foreground-subtle placeholder) and a
// toolbar (leading action + tools | token count text/xs, voice, send) · compact: one row that grows to 4 lines (leading | textarea | voice, send). Figma
// state → props: empty / typing = the value (send is disabled while empty) · file-attached =
// `attachments` · voice-active = `listening` (the waveform replaces the text, voice pressed) ·
// streaming-disabled = `status` streaming (textarea off, "Waiting for response", send becomes
// Stop). Enter sends, Shift+Enter adds a line. Figma show attach button = `attachMenu` (a ghost
// icon button that opens a Dropdown Menu of the items you pass: upload, photos, camera, drive and
// recent submenus, a note; Figma attachment menu, 280px, radius xl) or `onAttach` (the button
// alone); leading action (instance swap) = `leading`, any control in that place. Show tools / voice
// / token count = `tools`, `onVoice`, `tokenCount`. The attach menu is composed here from Input
// Group Button + Dropdown Menu, not a component of its own (audit follow-up). `response`
// stopped · incomplete shows Figma's response controls above the composer as a status line + Buttons in a --popover pill
// (Regenerate ghost + Continue outline · Continue generating primary); while streaming the send
// button is already Stop, so no pill. The status line is a polite live region.
// Icon buttons (attach, voice, send / Stop) are circles only in compact; default uses the default
// shape. In compact the one-line textarea is as tall as the 32px buttons, so its text is centred,
// and the text (or the waveform) starts 6px after the attach button. `attachments` sit in an
// Attachment Group: one row that scrolls sideways, in both sizes.

type PromptInputProps = Omit<React.ComponentProps<'form'>, 'onSubmit' | 'onChange'> & {
  size?: 'default' | 'compact'
  value?: string
  defaultValue?: string
  onValueChange?: (value: string) => void
  /** Sends the prompt; the field clears when uncontrolled. */
  onSubmit?: (value: string) => void
  placeholder?: string
  /** streaming: input disabled, send becomes Stop. */
  status?: 'idle' | 'streaming'
  onStop?: () => void
  /** The attachment tray (Figma file-attached), e.g. an AttachmentGroup. */
  attachments?: React.ReactNode
  /**
   * Figma show attach button: Dropdown Menu items (DropdownMenuItem, DropdownMenuSub,
   * DropdownMenuSeparator…) opened by the attach button.
   */
  attachMenu?: React.ReactNode
  /** Props for the attach menu's Dropdown Menu root (open, onOpenChange, modal). */
  attachMenuProps?: Omit<React.ComponentProps<typeof DropdownMenu>, 'children'>
  /** The attach button without a menu (e.g. opens the file picker). */
  onAttach?: () => void
  /** Figma leading action (instance swap): replaces the attach button with any control. */
  leading?: React.ReactNode
  /** Tools menu trigger, after the leading action (default size). */
  tools?: React.ReactNode
  tokenCount?: React.ReactNode
  /** Shows the voice button. */
  onVoice?: () => void
  /** Figma voice-active: the waveform replaces the text. */
  listening?: boolean
  /** Lets an empty prompt send (e.g. attachments only). */
  canSendEmpty?: boolean
  /** Figma response controls after a response stops: stopped (Regenerate, Continue) · incomplete. */
  response?: 'stopped' | 'incomplete'
  /** Overrides the status line ("Stopped", "Reached the length limit"). */
  responseMessage?: React.ReactNode
  onRegenerate?: () => void
  onContinue?: () => void
}

function PromptInput({
  size = 'default',
  value: valueProp,
  defaultValue = '',
  onValueChange,
  onSubmit,
  placeholder = 'Ask anything, or / for commands',
  status = 'idle',
  onStop,
  attachments,
  attachMenu,
  attachMenuProps,
  onAttach,
  leading: leadingProp,
  tools,
  tokenCount,
  onVoice,
  listening = false,
  canSendEmpty = false,
  response,
  responseMessage,
  onRegenerate,
  onContinue,
  className,
  ...props
}: PromptInputProps) {
  const [inner, setInner] = React.useState(defaultValue)
  const value = valueProp ?? inner
  const setValue = (next: string) => {
    if (valueProp === undefined) setInner(next)
    onValueChange?.(next)
  }
  const streaming = status === 'streaming'
  const compact = size === 'compact'
  const canSend = !streaming && (canSendEmpty || value.trim().length > 0)

  const attachButton = (
    <InputGroupButton
      size="icon-sm"
      shape={compact ? 'circle' : 'default'}
      aria-label="Attach files"
      disabled={streaming}
      onClick={attachMenu ? undefined : onAttach}
    >
      <Icon icon={PaperclipIcon} />
    </InputGroupButton>
  )
  const leading =
    leadingProp ??
    (attachMenu ? (
      <DropdownMenu {...attachMenuProps}>
        <DropdownMenuTrigger asChild>{attachButton}</DropdownMenuTrigger>
        <DropdownMenuContent
          data-slot="prompt-input-attach-menu"
          align="start"
          className="w-70 rounded-xl p-1.5"
        >
          {attachMenu}
        </DropdownMenuContent>
      </DropdownMenu>
    ) : (
      onAttach && attachButton
    ))

  const submit = () => {
    if (!canSend) return
    onSubmit?.(value.trim())
    if (valueProp === undefined) setInner('')
  }

  const field = listening ? (
    <div className={cn('flex min-h-7 flex-1 items-center py-1', compact && 'min-h-8')}>
      <VoiceWaveform label="Listening" />
    </div>
  ) : (
    <InputGroupTextarea
      aria-label="Prompt"
      rows={1}
      value={value}
      disabled={streaming}
      placeholder={streaming ? 'Waiting for response' : placeholder}
      onChange={(event) => setValue(event.target.value)}
      onKeyDown={(event) => {
        if (event.key === 'Enter' && !event.shiftKey && !event.nativeEvent.isComposing) {
          event.preventDefault()
          submit()
        }
      }}
      // Figma: a 20px line with 4px above and below, 240px at most (default) · 32px, centred
      // between the 32px buttons, up to 4 lines (compact); --foreground-subtle placeholder.
      className={cn(
        'min-h-5 py-1 placeholder:text-foreground-subtle disabled:placeholder:text-foreground-disabled',
        compact ? 'max-h-26 py-1.5' : 'max-h-60 px-1',
      )}
    />
  )

  const actions = (
    <>
      {!compact && tokenCount && (
        <InputGroupText className="type-text-xs-normal text-muted-foreground">{tokenCount}</InputGroupText>
      )}
      {onVoice && (
        <InputGroupButton
          variant={listening ? 'default' : 'outline'}
          intent={listening ? 'destructive' : 'neutral'}
          size="icon-sm"
          shape={compact ? 'circle' : 'default'}
          aria-label="Voice input"
          aria-pressed={listening}
          disabled={streaming}
          onClick={onVoice}
        >
          <Icon icon={MicIcon} />
        </InputGroupButton>
      )}
      {streaming ? (
        <InputGroupButton
          variant="outline"
          size="icon-sm"
          shape={compact ? 'circle' : 'default'}
          aria-label="Stop"
          onClick={onStop}
        >
          <span className="size-3 rounded-2xs bg-agent" />
        </InputGroupButton>
      ) : (
        <InputGroupButton
          type="submit"
          variant="default"
          intent="brand"
          size="icon-sm"
          shape={compact ? 'circle' : 'default'}
          aria-label="Send"
          disabled={!canSend && !listening}
        >
          <Icon icon={ArrowUpIcon} />
        </InputGroupButton>
      )}
    </>
  )

  return (
    <form
      data-slot="prompt-input"
      data-size={size}
      data-status={status}
      onSubmit={(event) => {
        event.preventDefault()
        submit()
      }}
      className={cn('relative w-full max-w-(--shell-thread-max)', className)}
      {...props}
    >
      {response && (
        <div
          role="group"
          aria-label="Response controls"
          data-slot="prompt-input-response"
          data-response={response}
          className="absolute bottom-full left-1/2 mb-3 inline-flex -translate-x-1/2 items-center gap-1 rounded-full border bg-popover p-1 ps-3 whitespace-nowrap text-popover-foreground"
        >
          <span aria-live="polite" className="type-text-xs-medium text-muted-foreground">
            {responseMessage ?? (response === 'stopped' ? 'Stopped' : 'Reached the length limit')}
          </span>
          {response === 'stopped' ? (
            <>
              <Button
                type="button"
                variant="ghost"
                intent="neutral"
                size="sm"
                shape="pill"
                onClick={onRegenerate}
              >
                <Icon icon={RotateCcwIcon} />
                Regenerate
              </Button>
              <Button
                type="button"
                variant="outline"
                intent="neutral"
                size="sm"
                shape="pill"
                onClick={onContinue}
              >
                Continue
              </Button>
            </>
          ) : (
            <Button type="button" size="sm" shape="pill" onClick={onContinue}>
              Continue generating
            </Button>
          )}
        </div>
      )}
      <InputGroup
        variant="composer"
        size={compact ? 'sm' : 'default'}
        className={cn(streaming && 'inset-ring-(length:--stroke-focus) inset-ring-border-action')}
      >
        {attachments && (
          <AttachmentGroup
            data-slot="prompt-input-attachments"
            // First in both layouts: in compact, a line of its own above the row (its basis adds
            // back the bleed). Bleeds into the
            // composer's padding; its inline padding (and edge fade, the same width) matches the
            // space above the cards: 16px in default (lined up with the text), 10px in compact.
            // The fade only covers cards scrolled under it.
            className={cn(
              'order-first -mx-3 scroll-px-4 px-4 [--scroll-fade:--spacing(4)]',
              compact &&
                '-mx-1.5 basis-[calc(100%+--spacing(3))] scroll-px-2.5 px-2.5 [--scroll-fade:--spacing(2.5)]',
            )}
          >
            {attachments}
          </AttachmentGroup>
        )}
        {compact ? (
          <>
            <InputGroupAddon align="inline-start">{leading}</InputGroupAddon>
            {field}
            <InputGroupAddon align="inline-end">{actions}</InputGroupAddon>
          </>
        ) : (
          <>
            {field}
            <InputGroupAddon align="block-end" className="justify-between">
              <div className="flex items-center gap-1">
                {leading}
                {tools}
              </div>
              <div className="flex shrink-0 items-center gap-2">{actions}</div>
            </InputGroupAddon>
          </>
        )}
      </InputGroup>
    </form>
  )
}

export { PromptInput, type PromptInputProps }
