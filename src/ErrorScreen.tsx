import { Component, type ReactNode } from 'react'
import { api } from './api'
import { readTheme, themeStyle } from './theme'

/** Shown instead of an empty window when the interface itself fails. */
export class ErrorBoundary extends Component<{ children: ReactNode }, { error: Error | null }> {
  state = { error: null as Error | null }
  static getDerivedStateFromError(error: unknown) { return { error: error instanceof Error ? error : new Error(String(error)) } }
  render() {
    if (!this.state.error) return this.props.children
    const theme = readTheme()
    return <div className={`app error-screen theme-${theme.mode}`} style={themeStyle(theme)}>
      <main className="dialog-card" role="alert">
        <h2>Pepperon GUI ran into a problem</h2>
        <p>The window could not be drawn. Your settings and profiles are saved, and a running mirror keeps running. Reload to try again.</p>
        <pre>{this.state.error.message}</pre>
        <div className="dialog-actions">
          {window.scrcpyStudio && <button type="button" className="secondary" onClick={() => { api.windowAction('close').catch(console.error) }}>Close the app</button>}
          <button type="button" className="primary" onClick={() => location.reload()}>Reload</button>
        </div>
      </main>
    </div>
  }
}
