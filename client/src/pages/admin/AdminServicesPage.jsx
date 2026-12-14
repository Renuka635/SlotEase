import { useEffect, useState } from 'react'
import { Edit2, Plus, Power, Sparkles, Trash2 } from 'lucide-react'
import EmptyState from '../../components/common/EmptyState.jsx'
import LoadingState from '../../components/common/LoadingState.jsx'
import PageHeader from '../../components/common/PageHeader.jsx'
import StatusBadge from '../../components/common/StatusBadge.jsx'
import {
  createService,
  deleteService,
  fetchServices,
  updateService,
} from '../../services/slotEaseApi.js'
import { formatCurrency, formatDuration } from '../../utils/formatters.js'

const EMPTY_FORM = {
  name: '',
  description: '',
  duration: '30',
  price: '0',
  isActive: true,
}

function AdminServicesPage() {
  const [services, setServices] = useState([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [editingId, setEditingId] = useState('')
  const [form, setForm] = useState(EMPTY_FORM)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [feedback, setFeedback] = useState('')

  useEffect(() => {
    let active = true
    const load = async () => {
      try {
        const list = await fetchServices({ includeInactive: true })
        if (active) setServices(list)
      } catch (err) {
        if (active) setError(err.message || 'Unable to load services.')
      } finally {
        if (active) setLoading(false)
      }
    }
    load()
    return () => {
      active = false
    }
  }, [])

  const openCreateForm = () => {
    setEditingId('')
    setForm(EMPTY_FORM)
    setShowForm(true)
    setError('')
    setFeedback('')
  }

  const openEditForm = (service) => {
    setEditingId(service.id)
    setForm({
      name: service.name,
      description: service.description || '',
      duration: String(service.duration),
      price: String(service.price),
      isActive: service.isActive,
    })
    setShowForm(true)
    setError('')
    setFeedback('')
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    setError('')
    setFeedback('')

    const name = form.name.trim()
    const duration = Number(form.duration)
    const price = Number(form.price)

    if (name.length < 2) {
      setError('Service name must be at least 2 characters long.')
      return
    }
    if (!Number.isInteger(duration) || duration < 5 || duration > 480) {
      setError('Duration must be a whole number between 5 and 480 minutes.')
      return
    }
    if (Number.isNaN(price) || price < 0) {
      setError('Price must be 0 or greater.')
      return
    }

    setSaving(true)
    try {
      const payload = {
        name,
        description: form.description.trim(),
        duration,
        price,
        isActive: form.isActive,
      }

      if (editingId) {
        const res = await updateService(editingId, payload)
        setServices((prev) => prev.map((s) => (s.id === editingId ? res.service : s)))
        setFeedback(res.message || 'Service updated.')
      } else {
        const res = await createService(payload)
        setServices((prev) => [res.service, ...prev])
        setFeedback(res.message || 'Service created.')
      }

      setShowForm(false)
      setEditingId('')
      setForm(EMPTY_FORM)
    } catch (err) {
      setError(err.message || 'Unable to save service.')
    } finally {
      setSaving(false)
    }
  }

  const handleToggleActive = async (service) => {
    setError('')
    setFeedback('')
    try {
      const res = await updateService(service.id, { isActive: !service.isActive })
      setServices((prev) => prev.map((s) => (s.id === service.id ? res.service : s)))
      setFeedback(
        `${res.service.name} is now ${res.service.isActive ? 'active' : 'inactive'}.`,
      )
    } catch (err) {
      setError(err.message || 'Unable to update service status.')
    }
  }

  const handleDelete = async (service) => {
    setError('')
    setFeedback('')
    try {
      const res = await deleteService(service.id)
      setServices((prev) => prev.filter((s) => s.id !== service.id))
      setFeedback(res.message || 'Service deleted.')
    } catch (err) {
      setError(err.message || 'Unable to delete service.')
    }
  }

  return (
    <div className="container py-4 py-md-5">
      <PageHeader
        eyebrow="Catalog Management"
        title="Manage Services"
        subtitle="Create services, update pricing and duration, or toggle availability."
        actions={
          <button type="button" className="btn se-btn-primary" onClick={openCreateForm}>
            <Plus size={18} aria-hidden="true" /> Add Service
          </button>
        }
      />

      {error && (
        <div className="alert alert-danger" role="alert">
          {error}
        </div>
      )}
      {feedback && (
        <div className="alert alert-success" role="status">
          {feedback}
        </div>
      )}

      {showForm && (
        <form className="se-surface-card p-4 mb-4" onSubmit={handleSubmit}>
          <div className="d-flex justify-content-between align-items-center mb-3">
            <h2 className="h5 fw-bold se-heading mb-0">
              {editingId ? 'Edit Service' : 'New Service'}
            </h2>
            <button
              type="button"
              className="btn-close"
              aria-label="Close service form"
              onClick={() => setShowForm(false)}
            />
          </div>

          <div className="row g-3">
            <div className="col-md-6">
              <label htmlFor="svc-name" className="form-label fw-medium">
                Service Name
              </label>
              <input
                id="svc-name"
                type="text"
                className="form-control"
                value={form.name}
                onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                placeholder="e.g., Initial Consultation"
                required
              />
            </div>

            <div className="col-md-3">
              <label htmlFor="svc-duration" className="form-label fw-medium">
                Duration (minutes)
              </label>
              <input
                id="svc-duration"
                type="number"
                min={5}
                max={480}
                step={5}
                className="form-control"
                value={form.duration}
                onChange={(e) => setForm((f) => ({ ...f, duration: e.target.value }))}
                required
              />
            </div>

            <div className="col-md-3">
              <label htmlFor="svc-price" className="form-label fw-medium">
                Price ($)
              </label>
              <input
                id="svc-price"
                type="number"
                min={0}
                step="0.01"
                className="form-control"
                value={form.price}
                onChange={(e) => setForm((f) => ({ ...f, price: e.target.value }))}
                required
              />
            </div>

            <div className="col-12">
              <label htmlFor="svc-description" className="form-label fw-medium">
                Description
              </label>
              <textarea
                id="svc-description"
                className="form-control"
                rows={2}
                maxLength={500}
                value={form.description}
                onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
                placeholder="Briefly describe what this appointment includes…"
              />
            </div>

            <div className="col-12">
              <div className="form-check form-switch">
                <input
                  id="svc-active"
                  type="checkbox"
                  className="form-check-input"
                  checked={form.isActive}
                  onChange={(e) => setForm((f) => ({ ...f, isActive: e.target.checked }))}
                />
                <label htmlFor="svc-active" className="form-check-label">
                  Active (visible for customer booking)
                </label>
              </div>
            </div>

            <div className="col-12 d-flex justify-content-end gap-2">
              <button
                type="button"
                className="btn se-btn-outline"
                onClick={() => setShowForm(false)}
              >
                Cancel
              </button>
              <button type="submit" className="btn se-btn-primary" disabled={saving}>
                {saving ? 'Saving…' : editingId ? 'Update Service' : 'Create Service'}
              </button>
            </div>
          </div>
        </form>
      )}

      {loading ? (
        <LoadingState message="Loading services…" />
      ) : services.length === 0 ? (
        <EmptyState
          icon={Sparkles}
          title="No services created yet"
          description="Add your first service so customers can start booking appointments."
          action={
            <button type="button" className="btn se-btn-primary" onClick={openCreateForm}>
              <Plus size={18} aria-hidden="true" /> Create First Service
            </button>
          }
        />
      ) : (
        <div className="se-surface-card overflow-hidden">
          <div className="table-responsive">
            <table className="table align-middle mb-0">
              <thead className="table-light">
                <tr className="small text-secondary">
                  <th className="ps-4">Service</th>
                  <th>Duration</th>
                  <th>Price</th>
                  <th>Status</th>
                  <th className="text-end pe-4">Actions</th>
                </tr>
              </thead>
              <tbody>
                {services.map((service) => (
                  <tr key={service.id}>
                    <td className="ps-4">
                      <div className="fw-semibold se-heading">{service.name}</div>
                      {service.description && (
                        <div className="small text-secondary">{service.description}</div>
                      )}
                    </td>
                    <td>{formatDuration(service.duration)}</td>
                    <td className="fw-semibold">{formatCurrency(service.price)}</td>
                    <td>
                      <StatusBadge status={service.isActive ? 'active' : 'inactive'} />
                    </td>
                    <td className="text-end pe-4">
                      <div className="d-inline-flex gap-2">
                        <button
                          type="button"
                          className="btn btn-sm se-btn-outline"
                          onClick={() => openEditForm(service)}
                          title="Edit service"
                        >
                          <Edit2 size={14} aria-hidden="true" />
                        </button>
                        <button
                          type="button"
                          className={`btn btn-sm ${
                            service.isActive ? 'btn-outline-warning' : 'btn-outline-success'
                          }`}
                          onClick={() => handleToggleActive(service)}
                          title={service.isActive ? 'Deactivate service' : 'Activate service'}
                        >
                          <Power size={14} aria-hidden="true" />
                        </button>
                        <button
                          type="button"
                          className="btn btn-sm btn-outline-danger"
                          onClick={() => handleDelete(service)}
                          title="Delete service"
                        >
                          <Trash2 size={14} aria-hidden="true" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  )
}

export default AdminServicesPage
