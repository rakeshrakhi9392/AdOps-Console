import { FaBullhorn, FaListAlt } from 'react-icons/fa'
import { Link } from 'react-router-dom'

function Home() {
  return (
    <>
      <section className="heading">
        <h1>AdOps Console</h1>
        <p>Submit and manage ad campaign requests.</p>
      </section>

      <Link to="/new-campaign-request" className="btn btn-reverse btn-block">
        <FaBullhorn /> New Campaign Request
      </Link>

      <Link to="/campaign-requests" className="btn btn-block">
        <FaListAlt /> View Campaign Requests
      </Link>
    </>
  )
}

export default Home
