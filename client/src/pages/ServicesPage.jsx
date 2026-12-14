import { useEffect, useMemo, useState } from 'react'
import { ArrowRight, Clock, Search, Sparkles } from 'lucide-react'
import { Link } from 'react-router-dom'
import EmptyState from '../components/common/EmptyState.jsx'
import LoadingState from '../components/common/LoadingState.jsx'
import PageHeader from '../components/common/PageHeader.jsx'
import { useAuth } from '../context/AuthContext.jsx'
import { fetchServices } from '../services/slotEaseApi.js'
import { formatCurrency, formatDuration } from '../utils/formatters.js'

function ServicesPage() {
  const { user } = useAuth()
  const [services, setServices] = useState([])
  const [searchTerm, setSearchTerm] = useState('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true
    const loadServices = async () => {
      try {
        const list = await fetchServices()
        if (active) setServices(list)
      } catch (err) {
        if (active) setError(err.message || 'Unable to load services.')
      } finally {
        if (active) setLoading(false)
      }
    }
    loadServices()
    return () => {
      active = false
    }
  }, [])

  const filteredServices = useMemo(() => {
    const q = searchTerm.trim().toLowerCase()
    if (!q) return services
    return services.filter(
      (svc) =>
        svc.name.toLowerCase().includes(q) ||
        (svc.description || '').toLowerCase().includes(q),
    )
  }, [services, searchTerm])

  return (
    <div className="container py-4 py-md-5">
      <PageHeader
        eyebrow="Service Catalog"
        title="Available Services"
        subtitle="Explore transparent pricing and session durations, then reserve a slot."
        actions={
          <div className="input-group" style={{ minWidth: 260 }}>
            <span className="input-group-text bg-white">
              <Search size={16} className="text-secondary" aria-hidden="true" />
            </span>
            <input
              type="search"
              className="form-control"
              placeholder="Search services…"
              aria-label="Search services"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
        }
      />

      {error && (
        <div className="alert alert-danger" role="alert">
          {error}
        </div>
      )}

      {loading ? (
        <LoadingState message="Loading available services…" />
      ) : filteredServices.length === 0 ? (
        <EmptyState
          icon={Sparkles}
          title={searchTerm ? 'No matching services' : 'No active services yet'}
          description={
            searchTerm
              ? 'Try clearing your search filter to see all available services.'
              : 'Services will appear here as soon as the administrator publishes them.'
          }
          action={
            searchTerm && (
              <button
                type="button"
                className="btn se-btn-outline"
                onClick={() => setSearchTerm('')}
              >
                Clear search
              </button>
            )
          }
        />
      ) : (
        <div className="row g-4">
          {filteredServices.map((service) => (
            <div className="col-md-6 col-lg-4" key={service.id}>
              <article className="se-surface-card p-4 h-100 d-flex flex-column justify-content-between">
                <div>
                  <div className="d-flex justify-content-between align-items-start gap-2 mb-2">
                    <h2 className="h5 fw-bold se-heading mb-0">{service.name}</h2>
                    <span className="fs-5 fw-bold text-primary">
                      {formatCurrency(service.price)}
                    </span>
                  </div>
                  <p className="text-secondary mb-4">
                    {service.description || 'Personalized appointment session.'}
                  </p>
                </div>

                <div className="d-flex align-items-center justify-content-between pt-3 border-top">
                  <span className="small fw-medium text-secondary d-inline-flex align-items-center gap-1">
                    <Clock size={15} aria-hidden="true" />
                    {formatDuration(service.duration)}
                  </span>
                  {user?.role === 'admin' ? (
                    <Link to="/admin/services" className="btn btn-sm se-btn-outline">
                      Manage in Admin
                    </Link>
                  ) : (
                    <Link
                      to={`/book?serviceId=${service.id}`}
                      className="btn btn-sm se-btn-primary"
                    >
                      Book slot <ArrowRight size={15} aria-hidden="true" />
                    </Link>
                  )}
                </div>
              </article>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

export default ServicesPage
