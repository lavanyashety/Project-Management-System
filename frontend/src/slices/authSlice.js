import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import axios from '../config/axios';

export const loginUser = createAsyncThunk(
  'auth/loginUser',
  async ({ formData, redirect }, { rejectWithValue }) => {
    try {
      const res = await axios.post('/users/login', formData);
      localStorage.setItem('token', res.data.token);
      axios.defaults.headers.common.authorization = res.data.token;
      const account = await axios.get('/users/account');
      redirect(account.data);
      return account.data;
    } catch (err) {
      return rejectWithValue(err.response?.data?.error || 'Login failed');
    }
  }
);

export const registerUser = createAsyncThunk(
  'auth/registerUser',
  async ({ formData, redirect }, { rejectWithValue }) => {
    try {
      await axios.post('/users/register', formData);
      const loginRes = await axios.post('/users/login', {
        email: formData.email,
        password: formData.password
      });
      localStorage.setItem('token', loginRes.data.token);
      axios.defaults.headers.common.authorization = loginRes.data.token;
      const account = await axios.get('/users/account');
      redirect(account.data);
      return account.data;
    } catch (err) {
      return rejectWithValue(err.response?.data?.error || 'Registration failed');
    }
  }
);

export const fetchUser = createAsyncThunk(
  'auth/fetchUser',
  async (_, { rejectWithValue }) => {
    try {
      const res = await axios.get('/users/account');
      return res.data;
    } catch {
      return rejectWithValue('Session expired');
    }
  }
);

const authSlice = createSlice({
  name: 'auth',
  initialState: {
    user: null,
    isLoggedIn: false,
    initialized: false,
    loading: false,
    error: null
  },
  reducers: {
    logout: (state) => {
      localStorage.removeItem('token');
      delete axios.defaults.headers.common.authorization;
      state.user = null;
      state.isLoggedIn = false;
      state.loading = false;
      state.error = null;
      state.initialized = true;
    },
    clearError: (state) => {
      state.error = null;
    },
    setInitialized: (state) => {
      state.initialized = true;
    }
  },
  extraReducers: (builder) => {
    builder
      .addCase(loginUser.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(loginUser.fulfilled, (state, action) => {
        state.loading = false;
        state.user = action.payload;
        state.isLoggedIn = true;
        state.initialized = true;
      })
      .addCase(loginUser.rejected, (state, action) => {
        state.loading = false;
        state.isLoggedIn = false;
        state.error = action.payload;
        state.initialized = true;
      })
      .addCase(registerUser.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(registerUser.fulfilled, (state,action) => {
        state.loading = false;
        state.user = action.payload;
        state.isLoggedIn = true;
        state.error = null;
        state.initialized = true;
      })
      .addCase(registerUser.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
        state.initialized = true;
      })
      .addCase(fetchUser.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchUser.fulfilled, (state, action) => {
        state.loading = false;
        state.user = action.payload;
        state.isLoggedIn = true;
        state.initialized = true;
      })
      .addCase(fetchUser.rejected, (state) => {
        state.loading = false;
        state.isLoggedIn = false;
        state.error = 'Session expired';
        localStorage.removeItem('token');
        state.initialized = true;
      })
    }
  });

export const { logout, clearError, setInitialized } = authSlice.actions;
export default authSlice.reducer;
