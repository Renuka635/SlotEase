function LoadingState({ message = 'Loading…' }) {
  return (
    <div className="se-surface-card p-5 text-center" role="status">
      <div className="spinner-border se-spinner mb-3" aria-hidden="true" />
      <p className="text-secondary mb-0">{message}</p>
    </div>
  )
}

export default LoadingState
