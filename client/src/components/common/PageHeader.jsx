function PageHeader({ eyebrow, title, subtitle, actions }) {
  return (
    <div className="d-flex flex-column flex-md-row align-items-md-center justify-content-between gap-3 mb-4">
      <div>
        {eyebrow && (
          <p className="text-uppercase small fw-semibold se-eyebrow mb-1">
            {eyebrow}
          </p>
        )}
        <h1 className="h2 fw-bold se-heading mb-1">{title}</h1>
        {subtitle && <p className="text-secondary mb-0">{subtitle}</p>}
      </div>
      {actions && <div className="d-flex flex-wrap gap-2">{actions}</div>}
    </div>
  )
}

export default PageHeader
