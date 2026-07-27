import { configureStore } from '@reduxjs/toolkit'
import campaignRequestReducer, {
  createCampaignRequest,
  transitionCampaignRequest,
} from './campaignRequestSlice'
import campaignRequestService from './campaignRequestService'
import type { AuthUser, CampaignRequest, CampaignRequestCreate } from '../../types'
import type { RootState } from '../../app/store'

jest.mock('./campaignRequestService', () => ({
  __esModule: true,
  default: {
    createCampaignRequest: jest.fn(),
    getCampaignRequests: jest.fn(),
    getCampaignRequest: jest.fn(),
    updateCampaignRequest: jest.fn(),
    deleteCampaignRequest: jest.fn(),
    transitionCampaignRequest: jest.fn(),
    getIssues: jest.fn(),
    createIssue: jest.fn(),
  },
}))

const mockedService = campaignRequestService as jest.Mocked<typeof campaignRequestService>

const authUser: AuthUser = {
  _id: 'user-1',
  name: 'Ada',
  email: 'ada@example.com',
  token: 'test-token',
}

const sampleCreate: CampaignRequestCreate = {
  customerName: 'Acme Ads',
  budget: 5000,
  adType: 'Search',
  startDate: '2026-08-01T00:00:00.000Z',
  endDate: '2026-08-31T00:00:00.000Z',
}

const sampleRequest: CampaignRequest = {
  _id: 'cr-1',
  user: authUser._id,
  ...sampleCreate,
  status: 'draft',
  createdAt: '2026-07-01T00:00:00.000Z',
}

function createTestStore(preloadedCampaign?: Partial<RootState['campaignRequest']>) {
  return configureStore({
    reducer: {
      auth: () => ({
        user: authUser,
        isError: false,
        isSuccess: false,
        isLoading: false,
        message: '',
      }),
      campaignRequest: campaignRequestReducer,
      notes: () => ({
        notes: [],
        isError: false,
        isSuccess: false,
        isLoading: false,
        message: '',
      }),
    },
    preloadedState: preloadedCampaign
      ? {
          campaignRequest: {
            campaignRequests: [],
            campaignRequest: null,
            issues: [],
            isError: false,
            isSuccess: false,
            isLoading: false,
            message: '',
            ...preloadedCampaign,
          },
        }
      : undefined,
  })
}

describe('campaignRequestSlice', () => {
  beforeEach(() => {
    jest.clearAllMocks()
  })

  describe('createCampaignRequest', () => {
    it('sets isLoading on pending', () => {
      const store = createTestStore()
      store.dispatch({ type: createCampaignRequest.pending.type })
      expect(store.getState().campaignRequest.isLoading).toBe(true)
    })

    it('appends the request and clears loading on fulfilled', async () => {
      mockedService.createCampaignRequest.mockResolvedValueOnce(sampleRequest)
      const store = createTestStore()

      await store.dispatch(createCampaignRequest(sampleCreate))

      const state = store.getState().campaignRequest
      expect(mockedService.createCampaignRequest).toHaveBeenCalledWith(
        sampleCreate,
        authUser.token
      )
      expect(state.isLoading).toBe(false)
      expect(state.isSuccess).toBe(true)
      expect(state.isError).toBe(false)
      expect(state.campaignRequests).toEqual([sampleRequest])
    })

    it('sets isError and message on rejected', async () => {
      mockedService.createCampaignRequest.mockRejectedValueOnce(
        new Error('Create failed')
      )
      const store = createTestStore()

      await store.dispatch(createCampaignRequest(sampleCreate))

      const state = store.getState().campaignRequest
      expect(state.isLoading).toBe(false)
      expect(state.isError).toBe(true)
      expect(state.message).toBe('Create failed')
      expect(state.campaignRequests).toEqual([])
    })
  })

  describe('transitionCampaignRequest', () => {
    const liveRequest: CampaignRequest = {
      ...sampleRequest,
      status: 'live',
    }

    it('sets isLoading on pending', () => {
      const store = createTestStore({
        campaignRequest: sampleRequest,
        campaignRequests: [sampleRequest],
      })
      store.dispatch({ type: transitionCampaignRequest.pending.type })
      expect(store.getState().campaignRequest.isLoading).toBe(true)
    })

    it('updates campaignRequest and list on fulfilled', async () => {
      mockedService.transitionCampaignRequest.mockResolvedValueOnce(liveRequest)
      const store = createTestStore({
        campaignRequest: sampleRequest,
        campaignRequests: [sampleRequest],
      })

      await store.dispatch(
        transitionCampaignRequest({ id: sampleRequest._id, toStatus: 'review' })
      )

      const state = store.getState().campaignRequest
      expect(mockedService.transitionCampaignRequest).toHaveBeenCalledWith(
        sampleRequest._id,
        'review',
        authUser.token
      )
      expect(state.isLoading).toBe(false)
      expect(state.isSuccess).toBe(true)
      expect(state.campaignRequest).toEqual(liveRequest)
      expect(state.campaignRequests[0]).toEqual(liveRequest)
    })

    it('sets isError and message on rejected', async () => {
      mockedService.transitionCampaignRequest.mockRejectedValueOnce(
        new Error('Illegal transition')
      )
      const store = createTestStore({
        campaignRequest: sampleRequest,
        campaignRequests: [sampleRequest],
      })

      await store.dispatch(
        transitionCampaignRequest({ id: sampleRequest._id, toStatus: 'live' })
      )

      const state = store.getState().campaignRequest
      expect(state.isLoading).toBe(false)
      expect(state.isError).toBe(true)
      expect(state.message).toBe('Illegal transition')
      expect(state.campaignRequest).toEqual(sampleRequest)
    })
  })
})
