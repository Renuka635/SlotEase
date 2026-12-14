const STATUS_MAP = {
  confirmed: { label: 'Confirmed', className: 'se-badge-confirmed' },
  completed: { label: 'Completed', className: 'se-badge-completed' },
  cancelled: { label: 'Cancelled', className: 'se-badge-cancelled' },
  active: { label: 'Active', className: 'se-badge-confirmed' },
  inactive: { label: 'Inactive', className: 'se-badge-cancelled' },
}

function StatusBadge({ status }) {
  const config = STATUS_MAP[status] || {
    label: status || 'Unknown',
    className: 'bg-secondary-subtle text-secondary',
  }

  return (
    <span className={`se-status-badge ${config.className}`}>
      {config.label}
    </span>
  )
}

export default StatusBadge
