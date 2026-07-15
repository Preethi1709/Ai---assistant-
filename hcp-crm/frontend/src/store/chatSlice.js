import { createSlice, createAsyncThunk } from '@reduxjs/toolkit'
import api from '../api/axios'

export const sendChatMessage = createAsyncThunk(
  'chat/send',
  async ({ sessionId, message, history }, { rejectWithValue }) => {
    try {
      const res = await api.post('/chat/', {
        session_id: sessionId,
        message,
        history,
      })
      return res.data
    } catch (err) {
      return rejectWithValue(err.response?.data?.detail || 'Chat request failed')
    }
  }
)

const chatSlice = createSlice({
  name: 'chat',
  initialState: {
    messages: [],            // { role: 'user'|'assistant', content: string }
    sessionId: crypto.randomUUID(),
    loading: false,
    error: null,
    lastExtracted: null,     // last extracted_fields from agent
    lastAction: null,        // last action (log_interaction | edit_interaction | ...)
    lastInteractionId: null,
  },
  reducers: {
    addUserMessage(state, action) {
      state.messages.push({ role: 'user', content: action.payload })
    },
    clearChat(state) {
      state.messages = []
      state.sessionId = crypto.randomUUID()
      state.error = null
      state.lastExtracted = null
      state.lastAction = null
      state.lastInteractionId = null
    },
    clearError(state) {
      state.error = null
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(sendChatMessage.pending, (state) => {
        state.loading = true
        state.error = null
      })
      .addCase(sendChatMessage.fulfilled, (state, action) => {
        state.loading = false
        state.messages.push({ role: 'assistant', content: action.payload.reply })
        state.lastExtracted = action.payload.extracted_fields
        state.lastAction = action.payload.action
        state.lastInteractionId = action.payload.interaction_id
      })
      .addCase(sendChatMessage.rejected, (state, action) => {
        state.loading = false
        state.error = action.payload
        state.messages.push({
          role: 'assistant',
          content: '⚠️ Sorry, something went wrong. Please try again.',
        })
      })
  },
})

export const { addUserMessage, clearChat, clearError } = chatSlice.actions
export default chatSlice.reducer
