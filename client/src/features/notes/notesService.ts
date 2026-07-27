import axios from 'axios'
import type { Note } from '../../types'
import { API_BASE_URL } from '../../config/api'

const API_URL = `${API_BASE_URL}/api/campaign-requests/`

const authHeader = (token: string) => ({
  headers: {
    Authorization: `Bearer ${token}`,
  },
})

const getNotes = async (
  campaignRequestId: string,
  token: string
): Promise<Note[]> => {
  const response = await axios.get<Note[]>(
    `${API_URL}${campaignRequestId}/notes`,
    authHeader(token)
  )
  return response.data
}

const createNote = async (
  noteText: string,
  campaignRequestId: string,
  token: string
): Promise<Note> => {
  const response = await axios.post<Note>(
    `${API_URL}${campaignRequestId}/notes`,
    { text: noteText },
    authHeader(token)
  )
  return response.data
}

const notesService = {
  getNotes,
  createNote,
}

export default notesService
