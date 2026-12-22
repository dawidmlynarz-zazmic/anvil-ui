import type * as React from 'react'
import preview from '#.storybook/preview'
import { expect, fn, userEvent, waitFor, within } from 'storybook/test'

import { Button } from '@/components/ui/button'

import { TaskTray, TaskTrayItem } from './task-tray'

// Not drawn in Figma yet (code ahead of Figma, docs/component-status.md): the link opens the Agent
// Patterns › Task lifecycle section, where it belongs.
const FIGMA = 'https://www.figma.com/design/2170cRKZD9nhz325op4rL1/?node-id=10769-15938'

const open = (label = 'Open') => (
  <Button variant="ghost" intent="neutral" size="xs">
    {label}
  </Button>
)

const stop = (onClick?: () => void) => (
  <Button variant="ghost" intent="destructive" size="xs" onClick={onClick}>
    Stop
  </Button>
)

const meta = preview.meta({
  title: 'Agent Builder/Agent status/Task Tray',
  tags: ['agent-builder', 'agent-status'],
  component: TaskTray,
  subcomponents: { TaskTrayItem },
  parameters: {
    layout: 'padded',
    design: { type: 'figma', url: FIGMA },
    // Figma: not drawn yet; the pill, its counts and the task list are code-first.
    figmaProps: [],
    guide: {
      use: [
        'When the agent works on tasks in the background and the user keeps chatting or leaves the page: a long research job, a bulk run, a scheduled report.',
        'Put it in the shell header or beside the composer, so it is always one click away.',
        'Each task leads somewhere: Open (to its Progress Timeline or result), Stop while running, Retry when it failed.',
      ],
      avoid: [
        'Following one task step by step: use Progress Timeline in the thread.',
        'Several sub-agents of one task: use Parallel Agents.',
        'A one-off “done” message: use Sonner (Toast).',
      ],
      content: [
        'The pill counts are built in (“1 failed · 2 running · 1 done”); failed comes first because it needs the user.',
        'Task titles are the job, not the tool (“Research team-plan pricing”). Descriptions give the step and time while running, the result when done, the reason when failed.',
      ],
      a11y: [
        'The pill’s name starts with its visible text, then says what it opens (“2 running · 1 done, background tasks”).',
        'The popover is a dialog named by its title; the tasks are a list, and each status is in the text as well as the glyph colour.',
        'The Pulse Dot is decorative; the counts say that tasks are running.',
      ],
    },
    docs: {
      description: {
        component:
          'Background tasks one pill away (`@/components/agent/task-tray`). `running`, `done`, `failed` set the pill’s text and glyph; `children` are `TaskTrayItem`s (`status` running · done · failed, `title`, `description`, `progress`, `actions`) in a Popover. `open` is a live control.',
      },
      story: { inline: false, height: '420px' },
    },
  },
  args: {
    running: 2,
    done: 1,
    failed: 0,
    open: false,
    title: 'Background tasks',
    onStop: fn(),
  },
  argTypes: {
    running: { control: { type: 'number', min: 0 } },
    done: { control: { type: 'number', min: 0 } },
    failed: { control: { type: 'number', min: 0 } },
    open: { control: 'boolean' },
    defaultOpen: { control: 'boolean' },
    title: { control: 'text' },
    children: { control: false },
    onOpenChange: { control: false, table: { category: 'Events' } },
    onOpenAutoFocus: { control: false, table: { category: 'Events' } },
  },
  render: ({ onStop, ...args }: React.ComponentProps<typeof TaskTray> & { onStop?: () => void }) => (
    <div className="flex justify-end">
      <TaskTray {...args}>
        <TaskTrayItem
          title="Research team-plan pricing"
          description="Step 3 of 5 · 6m"
          progress={52}
          actions={
            <>
              {open()}
              {stop(onStop)}
            </>
          }
        />
        <TaskTrayItem
          title="Enrich the Northwind Labs lead list"
          description="148 of 400 rows · 2m"
          progress={37}
          actions={
            <>
              {open()}
              {stop()}
            </>
          }
        />
        <TaskTrayItem
          status="done"
          title="Weekly launch digest"
          description="Report ready · 09:00"
          actions={open('View')}
        />
      </TaskTray>
    </div>
  ),
})

/** Counts, title and open are in Controls. */
export const Default = meta.story()

Default.test('the pill opens the task list', async ({ canvas, canvasElement, args }) => {
  const pill = canvas.getByRole('button', { name: '2 running · 1 done, background tasks' })
  await userEvent.click(pill)
  const body = within(canvasElement.ownerDocument.body)
  const dialog = await body.findByRole('dialog', { name: 'Background tasks' })
  await expect(within(dialog).getAllByRole('listitem')).toHaveLength(3)
  await expect(within(dialog).getAllByRole('progressbar')).toHaveLength(2)
  await userEvent.click(within(dialog).getAllByRole('button', { name: 'Stop' })[0])
  await expect(args.onStop).toHaveBeenCalledOnce()
  await userEvent.keyboard('{Escape}')
  await waitFor(() => expect(body.queryByRole('dialog')).toBeNull())
  await expect(pill).toHaveFocus()
})

/** The pill’s three looks: running (Pulse Dot), a failure first (alert), all done (check). */
export const Pills = meta.story({
  render: () => (
    <div className="flex flex-wrap items-center gap-3">
      <TaskTray running={2} done={1} />
      <TaskTray running={1} failed={1} />
      <TaskTray done={3} />
    </div>
  ),
})

Pills.test('failed comes first in the text', async ({ canvas }) => {
  await expect(canvas.getByRole('button', { name: /^1 failed · 1 running/ })).toBeVisible()
  await expect(canvas.getByRole('button', { name: /^3 done/ })).toBeVisible()
})

/** Open, with a failed task that offers Retry. */
export const WithFailure = meta.story({
  args: { running: 1, done: 1, failed: 1, open: true },
  render: (args) => (
    <div className="flex justify-end">
      <TaskTray {...args} onOpenAutoFocus={(e) => e.preventDefault()}>
        <TaskTrayItem
          status="failed"
          title="Book the offsite venue"
          description="The venue’s booking page didn’t respond"
          actions={
            <Button variant="ghost" intent="neutral" size="xs">
              Retry
            </Button>
          }
        />
        <TaskTrayItem
          title="Research team-plan pricing"
          description="Step 4 of 5 · 9m"
          progress={78}
          actions={open()}
        />
        <TaskTrayItem
          status="done"
          title="Weekly launch digest"
          description="Report ready · 09:00"
          actions={open('View')}
        />
      </TaskTray>
    </div>
  ),
})
