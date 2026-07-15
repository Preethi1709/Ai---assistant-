import { createSlice, createAsyncThunk } from '@reduxjs/toolkit'
import api from '../api/axios'

export const fetchHCPs = createAsyncThunk('hcp/fetchAll', async (search = '') => {
  const res = await api.get('/hcps/', { params: { search, limit: 200 } })
  return res.data
})

export const createHCP = createAsyncThunk('hcp/create', async (payload, { rejectWithValue }) => {
  try {
    const res = await api.post('/hcps/', payload)
    return res.data
  } catch (err) {
    return rejectWithValue(err.response?.data?.detail || 'Failed to create HCP')
  }
})

const hcpSlice = createSlice({
  name: 'hcp',
  initialState: {
    list: [],
    loading: false,
    error: null,
  },
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchHCPs.pending, (state) => { state.loading = true })
      .addCase(fetchHCPs.fulfilled, (state, action) => {
        state.loading = false
        state.list = action.payload
      })
      .addCase(fetchHCPs.rejected, (state, action) => {
        state.loading = false
        state.error = action.error.message
      })
      .addCase(createHCP.fulfilled, (state) => {
        // will refetch
      })
  },
})

export default hcpSlice.reducer
