import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import TransitionButtons from './TransitionButtons'
import type { CampaignStatus } from '../types'
import { getTransitionActions } from '../utils/workflow'

const statuses: CampaignStatus[] = [
  'draft',
  'review',
  'approved',
  'live',
  'issue_reported',
]

describe('TransitionButtons', () => {
  it.each(statuses)(
    'renders only legal next-action buttons for status "%s"',
    (status) => {
      const expected = getTransitionActions(status)
      render(<TransitionButtons status={status} onTransition={jest.fn()} />)

      const buttons = screen.queryAllByRole('button')
      expect(buttons).toHaveLength(expected.length)
      expected.forEach((action) => {
        expect(screen.getByRole('button', { name: action.label })).toBeInTheDocument()
      })
    }
  )

  it('calls onTransition with the target status when a button is clicked', async () => {
    const user = userEvent.setup()
    const onTransition = jest.fn()
    render(<TransitionButtons status="draft" onTransition={onTransition} />)

    await user.click(screen.getByRole('button', { name: 'Submit for Review' }))

    expect(onTransition).toHaveBeenCalledTimes(1)
    expect(onTransition).toHaveBeenCalledWith('review')
  })

  it('calls the correct handler for each review action', async () => {
    const user = userEvent.setup()
    const onTransition = jest.fn()
    render(<TransitionButtons status="review" onTransition={onTransition} />)

    await user.click(screen.getByRole('button', { name: 'Approve' }))
    await user.click(screen.getByRole('button', { name: 'Send Back' }))

    expect(onTransition).toHaveBeenNthCalledWith(1, 'approved')
    expect(onTransition).toHaveBeenNthCalledWith(2, 'draft')
  })

  it('does not render illegal actions for draft', () => {
    render(<TransitionButtons status="draft" onTransition={jest.fn()} />)

    expect(screen.queryByRole('button', { name: 'Approve' })).not.toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Mark Live' })).not.toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Report Issue' })).not.toBeInTheDocument()
  })
})
