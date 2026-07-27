import { Link } from 'react-router-dom'
import type { CampaignRequest } from '../types'
import StatusBadge from './StatusBadge'

interface CampaignRequestItemProps {
  campaignRequest: CampaignRequest
}

function CampaignRequestItem({ campaignRequest }: CampaignRequestItemProps) {
  const created = campaignRequest.createdAt
    ? new Date(campaignRequest.createdAt).toLocaleString('en-US')
    : '—'

  return (
    <div className="ticket">
      <div>{created}</div>
      <div>{campaignRequest.customerName}</div>
      <div>{campaignRequest.adType}</div>
      <StatusBadge status={campaignRequest.status} />
      <Link
        to={`/campaign-requests/${campaignRequest._id}`}
        className="btn btn-reverse btn-sm"
      >
        View
      </Link>
    </div>
  )
}

export default CampaignRequestItem
