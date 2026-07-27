import { useEffect } from 'react'
import {
  getCampaignRequests,
  reset,
} from '../features/campaignRequests/campaignRequestSlice'
import Spinner from '../components/Spinner'
import { toast } from 'react-toastify'
import BackButton from '../components/BackButton'
import CampaignRequestItem from '../components/CampaignRequestItem'
import { useAppDispatch, useAppSelector } from '../app/hooks'

function CampaignRequests() {
  const { campaignRequests, isLoading, isSuccess, isError, message } =
    useAppSelector((state) => state.campaignRequest)

  const dispatch = useAppDispatch()

  useEffect(() => {
    return () => {
      if (isSuccess) {
        dispatch(reset())
      }
    }
  }, [isSuccess, dispatch])

  useEffect(() => {
    if (isError) {
      toast.error(message)
    }
  }, [isError, message])

  useEffect(() => {
    void dispatch(getCampaignRequests())
  }, [dispatch])

  if (isLoading) {
    return <Spinner />
  }

  return (
    <>
      <BackButton url="/" />
      <h1>Campaign Requests</h1>
      <div className="tickets">
        <div className="ticket-headings campaign-headings">
          <div>Date</div>
          <div>Customer</div>
          <div>Ad Type</div>
          <div>Status</div>
          <div></div>
        </div>
        {campaignRequests.map((campaignRequest) => (
          <CampaignRequestItem
            key={campaignRequest._id}
            campaignRequest={campaignRequest}
          />
        ))}
      </div>
    </>
  )
}

export default CampaignRequests
