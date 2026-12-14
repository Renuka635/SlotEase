function EmptyState({ icon: Icon, title, description, action }) {
  return (
    <div className="se-surface-card p-5 text-center">
      {Icon && (
        <div className="se-empty-icon mx-auto mb-3">
          <Icon size={24} aria-hidden="true" />
        </div>
      )}
      <h2 className="h5 fw-semibold se-heading mb-2">{title}</h2>
      <p className="text-secondary mb-0 mx-auto" style={{ maxWidth: 420 }}>
        {description}
      </p>
      {action && <div className="mt-4">{action}</div>}
    </div>
  )
}

export default EmptyState
