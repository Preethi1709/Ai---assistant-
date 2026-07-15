import { createSlice, createAsyncThunk } from '@reduxjs/toolkit'
import api from '../api/axios'

// ---------------------------------------------------------------------------
// Thunks
// ---------------------------------------------------------------------------

export const fetchInteractions = createAsyncThunk(
  'interaction/fetchAll',
  async ({ hcpId = '', skip = 0, limit = 50 } = {}) => {
    const params = { skip, limit }
    if (hcpId) params.hcp_id = hcpId
    const res = await api.get('/interactions/', { params })
    return res.data
  }
)

export const createInteraction = createAsyncThunk(
  'interaction/create',
  async (payload, { rejectWithValue }) => {
    try {
      const res = await api.post('/interactions/', payload)
      return res.data
    } catch (err) {
      return rejectWithValue(err.response?.data?.detail || 'Failed to log interaction')
    }
  }
)

export const updateInteraction = createAsyncThunk(
  'interaction/update',
  async ({ id, data }, { rejectWithValue }) => {
    try {
      const res = await api.patch(`/interactions/${id}`, data)
      return { id, ...res.data }
    } catch (err) {
      return rejectWithValue(err.response?.data?.detail || 'Failed to update interaction')
    }
  }
)

export const deleteInteraction = createAsyncThunk(
  'interaction/delete',
  async (id, { rejectWithValue }) => {
    try {
      await api.delete(`/interactions/${id}`)
      return id
    } catch (err) {
      return rejectWithValue(err.response?.data?.detail || 'Failed to delete')
    }
  }
)

// ---------------------------------------------------------------------------
// Initial form state (mirrors InteractionCreate model)
// ---------------------------------------------------------------------------

export const EMPTY_FORM = {
  hcp_id: '',
  hcp_name: '',
  rep_name: '',
  interaction_type: '',
  date: '',
  time: '',
  location: '',
  products_discussed: [],
  outcomes: '',
  follow_up_required: false,
  follow_up_date: '',
  notes: '',
  sentiment: '',
  ai_summary: '',
  ai_extracted: false,
}

// ---------------------------------------------------------------------------
// Slice
// ---------------------------------------------------------------------------

const interactionSlice = createSlice({
  name: 'interaction',
  initialState: {
    list: [],
    loading: false,
    error: null,
    success: null,
    formData: { ...EMPTY_FORM },
    editingId: null,
    submitLoading: false,
  },
  reducers: {
    setFormField(state, action) {
      const { field, value } = action.payload
      state.formData[field] = value
    },
    setFormData(state, action) {
      state.formData = { ...state.formData, ...action.payload }
    },
    resetForm(state) {
      state.formData = { ...EMPTY_FORM }
      state.editingId = null
      state.error = null
      state.success = null
    },
    setEditingId(state, action) {
      state.editingId = action.payload
    },
    clearMessages(state) {
      state.error = null
      state.success = null
    },
  },
  extraReducers: (builder) => {
    builder
      // fetch
      .addCase(fetchInteractions.pending, (state) => { state.loading = true })
      .addCase(fetchInteractions.fulfilled, (state, action) => {
        state.loading = false
        state.list = action.payload
      })
      .addCase(fetchInteractions.rejected, (state, action) => {
        state.loading = false
        state.error = action.error.message
      })
      // create
      .addCase(createInteraction.pending, (state) => { state.submitLoading = true; state.error = null })
      .addCase(createInteraction.fulfilled, (state, action) => {
        state.submitLoading = false
        state.success = 'Interaction logged successfully!'
        state.formData = { ...EMPTY_FORM }
      })
      .addCase(createInteraction.rejected, (state, action) => {
        state.submitLoading = false
        state.error = action.payload
      })
      // update
      .addCase(updateInteraction.pending, (state) => { state.submitLoading = true; state.error = null })
      .addCase(updateInteraction.fulfilled, (state, action) => {
        state.submitLoading = false
        state.success = 'Interaction updated successfully!'
        state.editingId = null
        state.formData = { ...EMPTY_FORM }
      })
      .addCase(updateInteraction.rejected, (state, action) => {
        state.submitLoading = false
        state.error = action.payload
      })
      // delete
      .addCase(deleteInteraction.fulfilled, (state, action) => {
        state.list = state.list.filter((i) => i.id !== action.payload && i._id !== action.payload)
      })
  },
})

export const { setFormField, setFormData, resetForm, setEditingId, clearMessages } =
  interactionSlice.actions

export default interactionSlice.reducer
