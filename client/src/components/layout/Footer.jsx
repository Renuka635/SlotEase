import { Link } from 'react-router-dom'

function Footer() {
  return (
    <footer className="border-top bg-white py-4 mt-auto">
      <div className="container d-flex flex-column flex-sm-row align-items-center justify-content-between gap-2 text-secondary small">
        <span>
          &copy; {new Date().getFullYear()} <strong>SlotEase</strong> — Book smarter. Manage appointments effortlessly.
        </span>
        <div className="d-flex gap-3">
          <Link to="/services" className="text-secondary text-decoration-none">
            Services
          </Link>
          <Link to="/book" className="text-secondary text-decoration-none">
            Book Appointment
          </Link>
        </div>
      </div>
    </footer>
  )
}

export default Footer
