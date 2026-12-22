import * as React from 'react'
import { cva, type VariantProps } from 'class-variance-authority'

import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { cn } from '@/lib/utils'

// Figma: Forms page → `search` (1623:6796) is an Input Group: icon addon + input + optional Kbd
// shortcut addon. `size` sm · default · lg (32 / 40 / 48, padding 8 / 12 / 16). The group draws the
// field (Input's tokens: --overlay-16 stroke; hover --overlay-24 + inset shadow; focus 1.5px
// --border-action + focus ring; invalid 1.5px --danger), the control inside is borderless.
// Figma's search has some hand-set colors on hidden layers (CLAUDE.md → known gaps); ignored.
// `variant` composer (Figma Agent Builder › prompt input 10663:2292, used by Prompt Input): the
// multi-row field around a textarea and its toolbar. --input stroke, radius xl, no hover; 1.5px
// --border-action while anything inside has focus (focus-within: the buttons too). `size` default
// stacks its parts (12px padding, 8px gap); sm is one row that wraps a full-width part (an
// attachment tray) above it (6px padding, 6px gap in the row). Addons have no padding of their own.

const inputGroupVariants = cva(
  [
    'group/input-group relative flex w-full min-w-0 items-center gap-2 bg-background outline-none',
    'inset-ring transition-[color,box-shadow] duration-(--duration-fast) ease-out has-[>textarea]:h-auto',

    // Variants based on alignment (shadcn).
    'has-[>[data-align=block-start]]:h-auto has-[>[data-align=block-start]]:flex-col has-[>[data-align=block-start]]:items-stretch has-[>[data-align=block-start]]:[&>input]:pb-3',
    'has-[>[data-align=block-end]]:h-auto has-[>[data-align=block-end]]:flex-col has-[>[data-align=block-end]]:items-stretch has-[>[data-align=block-end]]:[&>input]:pt-3',

    // Error state.
    'has-[[data-slot][aria-invalid=true]]:inset-ring-(length:--stroke-focus) has-[[data-slot][aria-invalid=true]]:inset-ring-danger',

    // Disabled (Figma draws Input's disabled look).
    'data-[disabled=true]:bg-background-disabled data-[disabled=true]:inset-ring-overlay-8 data-[disabled=true]:hover:inset-shadow-none',
  ],
  {
    variants: {
      variant: {
        default: [
          'rounded-md inset-ring-overlay-16 hover:inset-ring-overlay-24 hover:inset-shadow-xs',
          // Focus state.
          'has-[[data-slot=input-group-control]:focus-visible]:inset-ring-(length:--stroke-focus) has-[[data-slot=input-group-control]:focus-visible]:inset-ring-border-action has-[[data-slot=input-group-control]:focus-visible]:focus-ring',
        ],
        composer: [
          'h-auto rounded-xl text-foreground inset-ring-input',
          'focus-within:inset-ring-(length:--stroke-focus) focus-within:inset-ring-border-action',
        ],
      },
      size: {
        sm: 'h-8 px-2',
        default: 'h-10 px-3',
        lg: 'h-12 px-4',
      },
    },
    compoundVariants: [
      { variant: 'composer', size: 'sm', class: 'h-auto flex-wrap items-end gap-x-1.5 gap-y-2 p-1.5' },
      { variant: 'composer', size: 'default', class: 'h-auto flex-col items-stretch p-3' },
      { variant: 'composer', size: 'lg', class: 'h-auto flex-col items-stretch p-4' },
    ],
    defaultVariants: { variant: 'default', size: 'default' },
  },
)

function InputGroup({
  className,
  variant = 'default',
  size = 'default',
  ...props
}: React.ComponentProps<'div'> & VariantProps<typeof inputGroupVariants>) {
  return (
    <div
      data-slot="input-group"
      data-variant={variant}
      data-size={size}
      role="group"
      className={cn(inputGroupVariants({ variant, size }), className)}
      {...props}
    />
  )
}

const inputGroupAddonVariants = cva(
  "flex h-auto cursor-text items-center justify-center gap-2 type-text-sm-medium text-foreground-subtle select-none group-data-[disabled=true]/input-group:opacity-50 group-data-[variant=composer]/input-group:m-0 group-data-[variant=composer]/input-group:p-0 [&>svg:not([class*='size-'])]:size-4",
  {
    variants: {
      align: {
        'inline-start': 'order-first',
        // Figma: 16px between the search content and the shortcut.
        'inline-end': 'order-last ms-2',
        'block-start':
          'order-first w-full justify-start pt-3 group-has-[>input]/input-group:pt-2.5 [.border-b]:pb-3',
        'block-end':
          'order-last w-full justify-start pb-3 group-has-[>input]/input-group:pb-2.5 [.border-t]:pt-3',
      },
    },
    defaultVariants: {
      align: 'inline-start',
    },
  },
)

function InputGroupAddon({
  className,
  align = 'inline-start',
  ...props
}: React.ComponentProps<'div'> & VariantProps<typeof inputGroupAddonVariants>) {
  return (
    // eslint-disable-next-line jsx-a11y/click-events-have-key-events, jsx-a11y/no-noninteractive-element-interactions -- a pointer convenience (click the padding to focus the input); the input and buttons are keyboard operable
    <div
      role="group"
      data-slot="input-group-addon"
      data-align={align}
      className={cn(inputGroupAddonVariants({ align }), className)}
      onClick={(e) => {
        if ((e.target as HTMLElement).closest('button')) {
          return
        }
        // The control, input or textarea (shadcn queries `input` only).
        e.currentTarget.parentElement?.querySelector<HTMLElement>('[data-slot=input-group-control]')?.focus()
      }}
      {...props}
    />
  )
}

// Button's own `size` is not passed (shadcn), so each size sets its radius here; `shape` pill ·
// circle comes after it and wins (Prompt Input's compact buttons are circles).
const inputGroupButtonVariants = cva('flex items-center gap-2 shadow-none', {
  variants: {
    size: {
      xs: "h-6 gap-1 rounded-sm px-2 has-[>svg]:px-2 [&>svg:not([class*='size-'])]:size-3",
      sm: 'h-8 gap-1.5 rounded-md px-2.5 has-[>svg]:px-2.5',
      'icon-xs': 'size-6 rounded-sm p-0 has-[>svg]:p-0',
      'icon-sm': 'size-8 rounded-md p-0 has-[>svg]:p-0',
    },
    shape: {
      default: '',
      pill: 'rounded-full',
      circle: 'rounded-full',
    },
  },
  defaultVariants: {
    size: 'xs',
    shape: 'default',
  },
})

function InputGroupButton({
  className,
  type = 'button',
  variant = 'ghost',
  intent = 'neutral',
  size = 'xs',
  shape = 'default',
  ...props
}: Omit<React.ComponentProps<typeof Button>, 'size'> & VariantProps<typeof inputGroupButtonVariants>) {
  return (
    <Button
      type={type}
      data-size={size}
      variant={variant}
      intent={intent}
      shape={shape}
      className={cn(inputGroupButtonVariants({ size, shape }), className)}
      {...props}
    />
  )
}

function InputGroupText({ className, ...props }: React.ComponentProps<'span'>) {
  return (
    <span
      className={cn(
        "flex items-center gap-2 type-text-sm-normal text-foreground-subtle [&_svg]:pointer-events-none [&_svg:not([class*='size-'])]:size-4",
        className,
      )}
      {...props}
    />
  )
}

// The control is borderless; the group draws the field and its states.
const controlReset =
  'flex-1 rounded-none bg-transparent px-0 inset-ring-0 inset-shadow-none shadow-none hover:inset-ring-0 focus-visible:inset-ring-0 focus-visible:ring-0 focus-visible:ring-offset-0 aria-invalid:inset-ring-0 disabled:bg-transparent disabled:inset-ring-0'

function InputGroupInput({ className, ...props }: Omit<React.ComponentProps<'input'>, 'size'>) {
  return (
    <Input
      data-slot="input-group-control"
      className={cn(controlReset, 'h-full placeholder:text-foreground-subtle', className)}
      {...props}
    />
  )
}

function InputGroupTextarea({ className, ...props }: React.ComponentProps<'textarea'>) {
  return (
    <Textarea
      data-slot="input-group-control"
      className={cn(controlReset, 'resize-none py-3', className)}
      {...props}
    />
  )
}

export { InputGroup, InputGroupAddon, InputGroupButton, InputGroupText, InputGroupInput, InputGroupTextarea }
