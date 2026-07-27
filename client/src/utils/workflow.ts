import type { CampaignStatus } from '../types'

/** Mirrors backend/app/core/workflow.py — UX only; backend is source of truth. */
export const ALLOWED_TRANSITIONS: Record<CampaignStatus, readonly CampaignStatus[]> = {
  draft: ['review'],
  review: ['approved', 'draft'],
  approved: ['live'],
  live: ['issue_reported'],
  issue_reported: ['live', 'review'],
}

export function canTransition(
  current: CampaignStatus,
  target: CampaignStatus
): boolean {
  return ALLOWED_TRANSITIONS[current]?.includes(target) ?? false
}

export const STATUS_LABELS: Record<CampaignStatus, string> = {
  draft: 'Draft',
  review: 'Review',
  approved: 'Approved',
  live: 'Live',
  issue_reported: 'Issue Reported',
}

export interface TransitionAction {
  toStatus: CampaignStatus
  label: string
  className?: string
}

/** Status-appropriate buttons for the detail view. */
export function getTransitionActions(status: CampaignStatus): TransitionAction[] {
  const actions: TransitionAction[] = []

  if (canTransition(status, 'review') && status === 'draft') {
    actions.push({ toStatus: 'review', label: 'Submit for Review' })
  }
  if (canTransition(status, 'approved') && status === 'review') {
    actions.push({ toStatus: 'approved', label: 'Approve' })
  }
  if (canTransition(status, 'draft') && status === 'review') {
    actions.push({
      toStatus: 'draft',
      label: 'Send Back',
      className: 'btn-reverse',
    })
  }
  if (canTransition(status, 'live') && status === 'approved') {
    actions.push({ toStatus: 'live', label: 'Mark Live' })
  }
  if (canTransition(status, 'issue_reported') && status === 'live') {
    actions.push({
      toStatus: 'issue_reported',
      label: 'Report Issue',
      className: 'btn-danger',
    })
  }
  if (canTransition(status, 'live') && status === 'issue_reported') {
    actions.push({ toStatus: 'live', label: 'Mark Resolved' })
  }
  if (canTransition(status, 'review') && status === 'issue_reported') {
    actions.push({
      toStatus: 'review',
      label: 'Send for Rework',
      className: 'btn-reverse',
    })
  }

  return actions
}
