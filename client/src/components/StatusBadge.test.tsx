import { render, screen } from '@testing-library/react'
import StatusBadge from './StatusBadge'
import type { CampaignStatus } from '../types'
import { STATUS_LABELS } from '../utils/workflow'

const statuses: CampaignStatus[] = [
  'draft',
  'review',
  'approved',
  'live',
  'issue_reported',
]

describe('StatusBadge', () => {
  it.each(statuses)('renders label and color class for status "%s"', (status) => {
    render(<StatusBadge status={status} />)

    const badge = screen.getByTestId('status-badge')
    expect(badge).toHaveTextContent(STATUS_LABELS[status])
    expect(badge).toHaveClass('status', `status-${status}`)
  })
})
