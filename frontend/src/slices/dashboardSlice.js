import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { getDashboardStats } from '../api/dashboardApi';

export const fetchStats = createAsyncThunk(
  'dashboard/fetchStats',
  async () => {
    const res = await getDashboardStats();
    return res.data;
  }
);

const slice = createSlice({
  name: 'dashboard',
  initialState: { stats: {} },
  extraReducers: (builder) => {
    builder.addCase(fetchStats.fulfilled, (state, action) => {
      state.stats = action.payload;
    });
  }
});

export default slice.reducer;