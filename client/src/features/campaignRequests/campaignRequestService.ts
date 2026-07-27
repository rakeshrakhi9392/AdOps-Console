import axios from 'axios'
import type {
  CampaignRequest,
  CampaignRequestCreate,
  CampaignRequestUpdate,
  CampaignStatus,
  Issue,
  IssueCreate,
} from '../../types'
import { API_BASE_URL } from '../../config/api'

const API_URL = `${API_BASE_URL}/api/campaign-requests/`

const authHeader = (token: string) => ({
  headers: {
    Authorization: `Bearer ${token}`,
  },
})

const createCampaignRequest = async (
  data: CampaignRequestCreate,
  token: string
): Promise<CampaignRequest> => {
  const response = await axios.post<CampaignRequest>(API_URL, data, authHeader(token))
  return response.data
}

const getCampaignRequests = async (token: string): Promise<CampaignRequest[]> => {
  const response = await axios.get<CampaignRequest[]>(API_URL, authHeader(token))
  return response.data
}

const getCampaignRequest = async (
  campaignRequestId: string,
  token: string
): Promise<CampaignRequest> => {
  const response = await axios.get<CampaignRequest>(
    API_URL + campaignRequestId,
    authHeader(token)
  )
  return response.data
}

const updateCampaignRequest = async (
  campaignRequestId: string,
  data: CampaignRequestUpdate,
  token: string
): Promise<CampaignRequest> => {
  const response = await axios.put<CampaignRequest>(
    API_URL + campaignRequestId,
    data,
    authHeader(token)
  )
  return response.data
}

const deleteCampaignRequest = async (
  campaignRequestId: string,
  token: string
): Promise<{ success: string }> => {
  const response = await axios.delete<{ success: string }>(
    API_URL + campaignRequestId,
    authHeader(token)
  )
  return response.data
}

const transitionCampaignRequest = async (
  campaignRequestId: string,
  toStatus: CampaignStatus,
  token: string
): Promise<CampaignRequest> => {
  const response = await axios.post<CampaignRequest>(
    `${API_URL}${campaignRequestId}/transition`,
    { to_status: toStatus },
    authHeader(token)
  )
  return response.data
}

const getIssues = async (
  campaignRequestId: string,
  token: string
): Promise<Issue[]> => {
  const response = await axios.get<Issue[]>(
    `${API_URL}${campaignRequestId}/issues`,
    authHeader(token)
  )
  return response.data
}

const createIssue = async (
  campaignRequestId: string,
  issue: IssueCreate,
  token: string
): Promise<Issue> => {
  const response = await axios.post<Issue>(
    `${API_URL}${campaignRequestId}/issues`,
    issue,
    authHeader(token)
  )
  return response.data
}

const campaignRequestService = {
  createCampaignRequest,
  getCampaignRequests,
  getCampaignRequest,
  updateCampaignRequest,
  deleteCampaignRequest,
  transitionCampaignRequest,
  getIssues,
  createIssue,
}

export default campaignRequestService
