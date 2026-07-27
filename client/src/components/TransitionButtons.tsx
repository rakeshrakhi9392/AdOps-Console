import type { CampaignStatus } from '../types'
import { getTransitionActions } from '../utils/workflow'

interface TransitionButtonsProps {
  status: CampaignStatus
  onTransition: (toStatus: CampaignStatus) => void
  disabled?: boolean
}

/** Renders only the legal next-status actions for the current workflow status. */
function TransitionButtons({
  status,
  onTransition,
  disabled = false,
}: TransitionButtonsProps) {
  const actions = getTransitionActions(status)

  return (
    <div className="transition-actions">
      {actions.map((action) => (
        <button
          key={action.toStatus}
          type="button"
          className={`btn btn-block ${action.className ?? ''}`.trim()}
          disabled={disabled}
          onClick={() => onTransition(action.toStatus)}
        >
          {action.label}
        </button>
      ))}
    </div>
  )
}

export default TransitionButtons
