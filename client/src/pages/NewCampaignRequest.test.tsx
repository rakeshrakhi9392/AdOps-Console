import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Provider } from 'react-redux'
import { MemoryRouter } from 'react-router-dom'
import { configureStore } from '@reduxjs/toolkit'
import { toast } from 'react-toastify'
import NewCampaignRequest from './NewCampaignRequest'
import campaignRequestReducer from '../features/campaignRequests/campaignRequestSlice'
import campaignRequestService from '../features/campaignRequests/campaignRequestService'
import type { AuthUser, CampaignRequest } from '../types'

jest.mock('../features/campaignRequests/campaignRequestService', () => ({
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
jest.mock('react-toastify', () => ({
  toast: {
    error: jest.fn(),
    success: jest.fn(),
  },
}))

const mockedService = campaignRequestService as jest.Mocked<typeof campaignRequestService>

const authUser: AuthUser = {
  _id: 'user-1',
  name: 'Ada Lovelace',
  email: 'ada@example.com',
  token: 'test-token',
}

function renderForm() {
  const store = configureStore({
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
  })

  return {
    store,
    ...render(
      <Provider store={store}>
        <MemoryRouter>
          <NewCampaignRequest />
        </MemoryRouter>
      </Provider>
    ),
  }
}

describe('NewCampaignRequest form', () => {
  beforeEach(() => {
    jest.clearAllMocks()
  })

  it('prevents submit and shows an error when a required field is missing', async () => {
    const user = userEvent.setup()
    renderForm()

    await user.type(screen.getByLabelText(/customer name/i), 'Acme')
    await user.type(screen.getByLabelText(/^budget$/i), '1000')
    // startDate and endDate intentionally left empty
    await user.click(screen.getByRole('button', { name: /submit/i }))

    expect(toast.error).toHaveBeenCalledWith(
      'Please fill in all fields with a valid budget'
    )
    expect(mockedService.createCampaignRequest).not.toHaveBeenCalled()
  })

  it('dispatches create with the correct payload shape when valid', async () => {
    const user = userEvent.setup()
    const created: CampaignRequest = {
      _id: 'cr-1',
      user: authUser._id,
      customerName: 'Acme Ads',
      budget: 2500.5,
      adType: 'Display',
      startDate: '2026-09-01T00:00:00.000Z',
      endDate: '2026-09-30T00:00:00.000Z',
      status: 'draft',
    }
    mockedService.createCampaignRequest.mockResolvedValueOnce(created)

    renderForm()

    await user.clear(screen.getByLabelText(/customer name/i))
    await user.type(screen.getByLabelText(/customer name/i), 'Acme Ads')
    await user.type(screen.getByLabelText(/^budget$/i), '2500.5')
    await user.selectOptions(screen.getByLabelText(/ad type/i), 'Display')
    await user.type(screen.getByLabelText(/start date/i), '2026-09-01')
    await user.type(screen.getByLabelText(/end date/i), '2026-09-30')
    await user.click(screen.getByRole('button', { name: /submit/i }))

    expect(mockedService.createCampaignRequest).toHaveBeenCalledTimes(1)
    expect(mockedService.createCampaignRequest).toHaveBeenCalledWith(
      {
        customerName: 'Acme Ads',
        budget: 2500.5,
        adType: 'Display',
        startDate: new Date('2026-09-01').toISOString(),
        endDate: new Date('2026-09-30').toISOString(),
      },
      authUser.token
    )
    expect(toast.error).not.toHaveBeenCalled()
  })
})
