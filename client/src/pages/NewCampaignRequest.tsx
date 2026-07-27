import { ChangeEvent, FormEvent, useEffect, useState } from 'react'
import { toast } from 'react-toastify'
import {
  createCampaignRequest,
  reset,
} from '../features/campaignRequests/campaignRequestSlice'
import { useNavigate } from 'react-router-dom'
import Spinner from '../components/Spinner'
import BackButton from '../components/BackButton'
import { useAppDispatch, useAppSelector } from '../app/hooks'
import type { AdType } from '../types'

const AD_TYPES: AdType[] = ['Search', 'Display', 'Video', 'Shopping', 'Social']

function NewCampaignRequest() {
  const user = useAppSelector((state) => state.auth.user)
  const [customerName, setCustomerName] = useState('')
  const [budget, setBudget] = useState('')
  const [adType, setAdType] = useState<AdType>('Search')
  const [startDate, setStartDate] = useState('')
  const [endDate, setEndDate] = useState('')

  const navigate = useNavigate()
  const dispatch = useAppDispatch()

  const { isLoading, isError, isSuccess, message } = useAppSelector(
    (state) => state.campaignRequest
  )

  useEffect(() => {
    if (isError) {
      toast.error(message)
    }

    if (isSuccess) {
      dispatch(reset())
      navigate('/campaign-requests')
      return
    }

    dispatch(reset())
  }, [isSuccess, isError, message, dispatch, navigate])

  const onSubmit = (e: FormEvent) => {
    e.preventDefault()

    const budgetNumber = Number(budget)
    if (!customerName.trim() || Number.isNaN(budgetNumber) || !startDate || !endDate) {
      toast.error('Please fill in all fields with a valid budget')
      return
    }

    void dispatch(
      createCampaignRequest({
        customerName: customerName.trim(),
        budget: budgetNumber,
        adType,
        startDate: new Date(startDate).toISOString(),
        endDate: new Date(endDate).toISOString(),
      })
    )
  }

  if (isLoading) {
    return <Spinner />
  }

  if (!user) {
    return <Spinner />
  }

  return (
    <>
      <BackButton url="/" />
      <section className="heading">
        <h1>New Campaign Request</h1>
        <p>Fill out the form below to submit a campaign request.</p>
      </section>

      <section className="form">
        <div className="form-group">
          <label htmlFor="requester-name">Requester</label>
          <input
            type="text"
            className="form-control"
            id="requester-name"
            value={user.name}
            disabled
          />
        </div>
        <div className="form-group">
          <label htmlFor="requester-email">Email</label>
          <input
            type="text"
            className="form-control"
            id="requester-email"
            value={user.email}
            disabled
          />
        </div>
        <form onSubmit={onSubmit}>
          <div className="form-group">
            <label htmlFor="customerName">Customer Name</label>
            <input
              type="text"
              className="form-control"
              id="customerName"
              name="customerName"
              value={customerName}
              onChange={(e: ChangeEvent<HTMLInputElement>) =>
                setCustomerName(e.target.value)
              }
              placeholder="Advertiser / customer name"
              required
            />
          </div>
          <div className="form-group">
            <label htmlFor="budget">Budget</label>
            <input
              type="number"
              className="form-control"
              id="budget"
              name="budget"
              min="0"
              step="0.01"
              value={budget}
              onChange={(e: ChangeEvent<HTMLInputElement>) => setBudget(e.target.value)}
              placeholder="Campaign budget"
              required
            />
          </div>
          <div className="form-group">
            <label htmlFor="adType">Ad Type</label>
            <select
              name="adType"
              id="adType"
              value={adType}
              onChange={(e: ChangeEvent<HTMLSelectElement>) =>
                setAdType(e.target.value as AdType)
              }
            >
              {AD_TYPES.map((type) => (
                <option key={type} value={type}>
                  {type}
                </option>
              ))}
            </select>
          </div>
          <div className="form-group">
            <label htmlFor="startDate">Start Date</label>
            <input
              type="date"
              className="form-control"
              id="startDate"
              name="startDate"
              value={startDate}
              onChange={(e: ChangeEvent<HTMLInputElement>) => setStartDate(e.target.value)}
              required
            />
          </div>
          <div className="form-group">
            <label htmlFor="endDate">End Date</label>
            <input
              type="date"
              className="form-control"
              id="endDate"
              name="endDate"
              value={endDate}
              onChange={(e: ChangeEvent<HTMLInputElement>) => setEndDate(e.target.value)}
              required
            />
          </div>
          <div className="form-group">
            <button className="btn btn-block" type="submit">
              Submit
            </button>
          </div>
        </form>
      </section>
    </>
  )
}

export default NewCampaignRequest
