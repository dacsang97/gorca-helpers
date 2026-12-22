import { describe, expect, it } from 'vitest'
import { createTerminalDocumentScope } from '../document-scope'
import type { TerminalDocumentTerminal } from '../document-terminal-shape'
import { handleMsg } from './host-message-router'

function terminalWithDeferredViewport() {
  const active = { baseY: 189, viewportY: 44 }
  const modes = { synchronizedOutputMode: true }
  let scrollLimit = 89
  const renderListeners = new Set<() => void>()
  const terminal = {
    buffer: { active },
    modes,
    onRender(listener: () => void) {
      renderListeners.add(listener)
      return { dispose: () => renderListeners.delete(listener) }
    },
    scrollToBottom() {
      active.viewportY = scrollLimit
    }
  } as unknown as TerminalDocumentTerminal
  return {
    terminal,
    active,
    finishOutput() {
      modes.synchronizedOutputMode = false
      for (const listener of renderListeners) {
        listener()
      }
      scrollLimit = active.baseY
    }
  }
}

describe('mobile terminal Scroll to bottom', () => {
  it('reaches the new end after synchronized output publishes the larger viewport', async () => {
    const scope = createTerminalDocumentScope()
    const { terminal, active, finishOutput } = terminalWithDeferredViewport()
    scope.term = scope.committedTerm = terminal

    handleMsg(scope, { type: 'scroll-to-bottom' })
    handleMsg(scope, { type: 'scroll-to-bottom' })
    finishOutput()
    await Promise.resolve()
    expect(active.viewportY).toBe(active.baseY)

    active.viewportY = 32
    finishOutput()
    await Promise.resolve()
    expect(active.viewportY).toBe(32)
    handleMsg(scope, { type: 'scroll-to-bottom' })
    expect(active.viewportY).toBe(active.baseY)
  })

  it('does not move a reader after a deferred jump is superseded by a new generation', async () => {
    const scope = createTerminalDocumentScope()
    const { terminal, active, finishOutput } = terminalWithDeferredViewport()
    scope.term = scope.committedTerm = terminal

    handleMsg(scope, { type: 'scroll-to-bottom' })
    scope.terminalGeneration++
    finishOutput()
    await Promise.resolve()
    expect(active.viewportY).toBe(44)
  })
})
