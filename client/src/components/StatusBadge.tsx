import type { CampaignStatus } from '../types'
import { STATUS_LABELS } from '../utils/workflow'

interface StatusBadgeProps {
  status: CampaignStatus
}

/** Colored label for a campaign workflow status. */
function StatusBadge({ status }: StatusBadgeProps) {
  return (
    <span className={`status status-${status}`} data-testid="status-badge">
      {STATUS_LABELS[status]}
    </span>
  )
}

export default StatusBadge
