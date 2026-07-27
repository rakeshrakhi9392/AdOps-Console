import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit'
import notesService from './notesService'
import { getErrorMessage } from '../../utils/getErrorMessage'
import type { Note } from '../../types'
import type { RootState } from '../../app/store'

interface NotesState {
  notes: Note[]
  isError: boolean
  isSuccess: boolean
  isLoading: boolean
  message: string
}

const initialState: NotesState = {
  notes: [],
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

export const getNotes = createAsyncThunk<
  Note[],
  string,
  { state: RootState; rejectValue: string }
>('notes/getAll', async (campaignRequestId, thunkAPI) => {
  try {
    const token = requireToken(thunkAPI.getState())
    return await notesService.getNotes(campaignRequestId, token)
  } catch (error: unknown) {
    return thunkAPI.rejectWithValue(getErrorMessage(error))
  }
})

export const createNote = createAsyncThunk<
  Note,
  { noteText: string; campaignRequestId: string },
  { state: RootState; rejectValue: string }
>('notes/create', async ({ noteText, campaignRequestId }, thunkAPI) => {
  try {
    const token = requireToken(thunkAPI.getState())
    return await notesService.createNote(noteText, campaignRequestId, token)
  } catch (error: unknown) {
    return thunkAPI.rejectWithValue(getErrorMessage(error))
  }
})

export const notesSlice = createSlice({
  name: 'notes',
  initialState,
  reducers: {
    reset: () => initialState,
  },
  extraReducers: (builder) => {
    builder
      .addCase(getNotes.pending, (state) => {
        state.isLoading = true
      })
      .addCase(getNotes.rejected, (state, action) => {
        state.isLoading = false
        state.isError = true
        state.message = action.payload ?? 'Failed to load notes'
      })
      .addCase(getNotes.fulfilled, (state, action: PayloadAction<Note[]>) => {
        state.isLoading = false
        state.isSuccess = true
        state.notes = action.payload
      })
      .addCase(createNote.fulfilled, (state, action: PayloadAction<Note>) => {
        state.notes.push(action.payload)
      })
  },
})

export const { reset } = notesSlice.actions
export default notesSlice.reducer
