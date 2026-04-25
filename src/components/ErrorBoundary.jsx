import { Component } from 'react'

export default class ErrorBoundary extends Component {
  state = { error: null }

  static getDerivedStateFromError(error) {
    return { error }
  }

  render() {
    if (this.state.error) {
      return (
        <div className="min-h-screen bg-emerald-950 flex flex-col items-center justify-center p-8 text-center">
          <div className="text-5xl mb-4">🌙</div>
          <h1 className="font-arabic text-3xl text-white mb-2">محاسبة</h1>
          <p className="text-emerald-300 mb-6">Something went wrong loading the app.</p>
          <pre className="text-xs text-emerald-500 bg-emerald-900/50 rounded-xl p-4 max-w-sm w-full text-left overflow-auto mb-6">
            {this.state.error.message}
          </pre>
          <button
            onClick={() => window.location.reload()}
            className="bg-emerald-700 text-white px-6 py-3 rounded-2xl font-medium"
          >
            Try again
          </button>
        </div>
      )
    }
    return this.props.children
  }
}
