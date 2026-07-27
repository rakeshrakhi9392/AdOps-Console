import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit'
import campaignRequestService from './campaignRequestService'
import { getErrorMessage } from '../../utils/getErrorMessage'
import type {
  CampaignRequest,
  CampaignRequestCreate,
  CampaignRequestUpdate,
  CampaignStatus,
  Issue,
  IssueCreate,
} from '../../types'
import type { RootState } from '../../app/store'

interface CampaignRequestState {
  campaignRequests: CampaignRequest[]
  campaignRequest: CampaignRequest | null
  issues: Issue[]
  isError: boolean
  isSuccess: boolean
  isLoading: boolean
  message: string
}

const initialState: CampaignRequestState = {
  campaignRequests: [],
  campaignRequest: null,
  issues: [],
  isError: false,
  isSuccess: false,
  isLoading: false,
  message: '',
}

const requireToken = (state: RootState): string => {
  const token = state.auth.user?.token
  if (!token) {
    throw new Error('Not authorized')
  }
  return token
}

export const createCampaignRequest = createAsyncThunk<
  CampaignRequest,
  CampaignRequestCreate,
  { state: RootState; rejectValue: string }
>('campaignRequests/create', async (data, thunkAPI) => {
  try {
    const token = requireToken(thunkAPI.getState())
    return await campaignRequestService.createCampaignRequest(data, token)
  } catch (error: unknown) {
    return thunkAPI.rejectWithValue(getErrorMessage(error))
  }
})

export const getCampaignRequests = createAsyncThunk<
  CampaignRequest[],
  void,
  { state: RootState; rejectValue: string }
>('campaignRequests/getAll', async (_, thunkAPI) => {
  try {
    const token = requireToken(thunkAPI.getState())
    return await campaignRequestService.getCampaignRequests(token)
  } catch (error: unknown) {
    return thunkAPI.rejectWithValue(getErrorMessage(error))
  }
})

export const getCampaignRequest = createAsyncThunk<
  CampaignRequest,
  string,
  { state: RootState; rejectValue: string }
>('campaignRequests/getOne', async (campaignRequestId, thunkAPI) => {
  try {
    const token = requireToken(thunkAPI.getState())
    return await campaignRequestService.getCampaignRequest(campaignRequestId, token)
  } catch (error: unknown) {
    return thunkAPI.rejectWithValue(getErrorMessage(error))
  }
})

export const updateCampaignRequest = createAsyncThunk<
  CampaignRequest,
  { id: string; data: CampaignRequestUpdate },
  { state: RootState; rejectValue: string }
>('campaignRequests/update', async ({ id, data }, thunkAPI) => {
  try {
    const token = requireToken(thunkAPI.getState())
    return await campaignRequestService.updateCampaignRequest(id, data, token)
  } catch (error: unknown) {
    return thunkAPI.rejectWithValue(getErrorMessage(error))
  }
})

export const deleteCampaignRequest = createAsyncThunk<
  string,
  string,
  { state: RootState; rejectValue: string }
>('campaignRequests/delete', async (campaignRequestId, thunkAPI) => {
  try {
    const token = requireToken(thunkAPI.getState())
    await campaignRequestService.deleteCampaignRequest(campaignRequestId, token)
    return campaignRequestId
  } catch (error: unknown) {
    return thunkAPI.rejectWithValue(getErrorMessage(error))
  }
})

export const transitionCampaignRequest = createAsyncThunk<
  CampaignRequest,
  { id: string; toStatus: CampaignStatus },
  { state: RootState; rejectValue: string }
>('campaignRequests/transition', async ({ id, toStatus }, thunkAPI) => {
  try {
    const token = requireToken(thunkAPI.getState())
    return await campaignRequestService.transitionCampaignRequest(id, toStatus, token)
  } catch (error: unknown) {
    return thunkAPI.rejectWithValue(getErrorMessage(error))
  }
})

export const getIssues = createAsyncThunk<
  Issue[],
  string,
  { state: RootState; rejectValue: string }
>('campaignRequests/getIssues', async (campaignRequestId, thunkAPI) => {
  try {
    const token = requireToken(thunkAPI.getState())
    return await campaignRequestService.getIssues(campaignRequestId, token)
  } catch (error: unknown) {
    return thunkAPI.rejectWithValue(getErrorMessage(error))
  }
})

export const createIssue = createAsyncThunk<
  Issue,
  { id: string; issue: IssueCreate },
  { state: RootState; rejectValue: string }
>('campaignRequests/createIssue', async ({ id, issue }, thunkAPI) => {
  try {
    const token = requireToken(thunkAPI.getState())
    return await campaignRequestService.createIssue(id, issue, token)
  } catch (error: unknown) {
    return thunkAPI.rejectWithValue(getErrorMessage(error))
  }
})

export const campaignRequestSlice = createSlice({
  name: 'campaignRequest',
  initialState,
  reducers: {
    reset: (state) => {
      state.isError = false
      state.isSuccess = false
      state.message = ''
      state.isLoading = false
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(createCampaignRequest.pending, (state) => {
        state.isLoading = true
      })
      .addCase(createCampaignRequest.rejected, (state, action) => {
        state.isLoading = false
        state.isError = true
        state.message = action.payload ?? 'Failed to create campaign request'
      })
      .addCase(createCampaignRequest.fulfilled, (state, action) => {
        state.isLoading = false
        state.isSuccess = true
        state.campaignRequests.push(action.payload)
      })
      .addCase(getCampaignRequests.pending, (state) => {
        state.isLoading = true
      })
      .addCase(getCampaignRequests.rejected, (state, action) => {
        state.isLoading = false
        state.isError = true
        state.message = action.payload ?? 'Failed to load campaign requests'
      })
      .addCase(
        getCampaignRequests.fulfilled,
        (state, action: PayloadAction<CampaignRequest[]>) => {
          state.isLoading = false
          state.isSuccess = true
          state.campaignRequests = action.payload
        }
      )
      .addCase(getCampaignRequest.pending, (state) => {
        state.isLoading = true
      })
      .addCase(getCampaignRequest.rejected, (state, action) => {
        state.isLoading = false
        state.isError = true
        state.message = action.payload ?? 'Failed to load campaign request'
      })
      .addCase(
        getCampaignRequest.fulfilled,
        (state, action: PayloadAction<CampaignRequest>) => {
          state.isLoading = false
          state.isSuccess = true
          state.campaignRequest = action.payload
        }
      )
      .addCase(updateCampaignRequest.fulfilled, (state, action) => {
        state.isLoading = false
        state.isSuccess = true
        state.campaignRequest = action.payload
        state.campaignRequests = state.campaignRequests.map((item) =>
          item._id === action.payload._id ? action.payload : item
        )
      })
      .addCase(deleteCampaignRequest.fulfilled, (state, action) => {
        state.campaignRequests = state.campaignRequests.filter(
          (item) => item._id !== action.payload
        )
        if (state.campaignRequest?._id === action.payload) {
          state.campaignRequest = null
        }
      })
      .addCase(transitionCampaignRequest.pending, (state) => {
        state.isLoading = true
        state.isError = false
      })
      .addCase(transitionCampaignRequest.rejected, (state, action) => {
        state.isLoading = false
        state.isError = true
        state.message = action.payload ?? 'Failed to transition campaign request'
      })
      .addCase(transitionCampaignRequest.fulfilled, (state, action) => {
        state.isLoading = false
        state.isSuccess = true
        state.campaignRequest = action.payload
        state.campaignRequests = state.campaignRequests.map((item) =>
          item._id === action.payload._id ? action.payload : item
        )
      })
      .addCase(getIssues.fulfilled, (state, action: PayloadAction<Issue[]>) => {
        state.issues = action.payload
      })
      .addCase(createIssue.fulfilled, (state, action: PayloadAction<Issue>) => {
        state.issues.push(action.payload)
        if (state.campaignRequest) {
          const existing = state.campaignRequest.issues ?? []
          state.campaignRequest.issues = [...existing, action.payload]
        }
      })
  },
})

export const { reset } = campaignRequestSlice.actions
export default campaignRequestSlice.reducer
