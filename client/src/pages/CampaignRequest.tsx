import { useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'
import { toast } from 'react-toastify'
import BackButton from '../components/BackButton'
import Spinner from '../components/Spinner'
import IssueForm from '../components/IssueForm'
import StatusBadge from '../components/StatusBadge'
import TransitionButtons from '../components/TransitionButtons'
import {
  getCampaignRequest,
  getIssues,
  transitionCampaignRequest,
} from '../features/campaignRequests/campaignRequestSlice'
import { useAppDispatch, useAppSelector } from '../app/hooks'
import type { CampaignStatus } from '../types'
import { STATUS_LABELS } from '../utils/workflow'

function CampaignRequest() {
  const { campaignRequest, issues, isLoading, isError } = useAppSelector(
    (state) => state.campaignRequest
  )
  const dispatch = useAppDispatch()
  const { campaignRequestId } = useParams<{ campaignRequestId: string }>()
  const [transitioning, setTransitioning] = useState(false)

  useEffect(() => {
    if (!campaignRequestId) {
      return
    }
    void dispatch(getCampaignRequest(campaignRequestId))
      .unwrap()
      .catch((err: unknown) => {
        toast.error(typeof err === 'string' ? err : 'Failed to load campaign request')
      })
  }, [campaignRequestId, dispatch])

  useEffect(() => {
    if (!campaignRequestId || campaignRequest?.status !== 'issue_reported') {
      return
    }
    void dispatch(getIssues(campaignRequestId))
  }, [campaignRequestId, campaignRequest?.status, dispatch])

  const onTransition = async (toStatus: CampaignStatus) => {
    if (!campaignRequestId) {
      return
    }
    setTransitioning(true)
    try {
      await dispatch(
        transitionCampaignRequest({ id: campaignRequestId, toStatus })
      ).unwrap()
      toast.success(`Moved to ${STATUS_LABELS[toStatus]}`)
      if (toStatus === 'issue_reported') {
        void dispatch(getIssues(campaignRequestId))
      }
    } catch (err: unknown) {
      toast.error(typeof err === 'string' ? err : 'Transition failed')
    } finally {
      setTransitioning(false)
    }
  }

  if (isLoading && !campaignRequest) {
    return <Spinner />
  }

  if (isError || !campaignRequest) {
    return <h3>Something went wrong</h3>
  }

  return (
    <div className="ticket-page">
      <header className="ticket-header">
        <BackButton url="/campaign-requests" />
        <h2>
          Request ID: {campaignRequest._id}
          <StatusBadge status={campaignRequest.status} />
        </h2>
        <h3>
          Submitted:{' '}
          {campaignRequest.createdAt
            ? new Date(campaignRequest.createdAt).toLocaleString('en-IN')
            : '—'}
        </h3>
        <h3>Customer: {campaignRequest.customerName}</h3>
        <h3>Ad Type: {campaignRequest.adType}</h3>
        <h3>Budget: {campaignRequest.budget.toLocaleString()}</h3>
        <h3>
          Flight:{' '}
          {new Date(campaignRequest.startDate).toLocaleDateString()} –{' '}
          {new Date(campaignRequest.endDate).toLocaleDateString()}
        </h3>
        <hr />
      </header>

      <TransitionButtons
        status={campaignRequest.status}
        disabled={transitioning}
        onTransition={(toStatus) => void onTransition(toStatus)}
      />

      {campaignRequest.status === 'issue_reported' && campaignRequestId && (
        <IssueForm
          campaignRequestId={campaignRequestId}
          issues={issues.length ? issues : campaignRequest.issues ?? []}
        />
      )}
    </div>
  )
}

export default CampaignRequest
