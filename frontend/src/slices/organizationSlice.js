import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { getMyOrganization, addMember, updateMember, deleteMember } from '../api/organizationApi';

export const fetchMyOrganization = createAsyncThunk('organization/fetchMyOrganization',async (_, { rejectWithValue }) => {
    try {
      const response = await getMyOrganization();
      return response.data;
    } catch (err) {
      return rejectWithValue(err.response?.data?.error || 'Failed to fetch organization');
    }
  }
);

export const createMember = createAsyncThunk('organization/createMember',async (formData, { rejectWithValue }) => {
    try {
      const response = await addMember(formData);
      return response.data;
    } catch (err) {
      return rejectWithValue(err.response?.data?.error || 'Failed to add member');
    }
  }
);
export const removeMemberThunk = createAsyncThunk(
  'org/deleteMember',
  async (id) => {
    await deleteMember(id);
    return id;
  }
);

export const editMemberThunk = createAsyncThunk(
  'org/editMember',
  async ({ id, data }) => {
    const res = await updateMember(id, data);
    return res.data;
  }
);

const organizationSlice = createSlice({
  name: 'organization',
  initialState: {
    organization: null,
    loading: false,
    error: null
  },
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchMyOrganization.pending, (state) => {
        state.loading = true;
      })
      .addCase(fetchMyOrganization.fulfilled, (state, action) => {
        state.loading = false;
        state.organization = action.payload;
      })
      .addCase(fetchMyOrganization.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(createMember.fulfilled, (state, action) => {
        if (state.organization?.members) {
          state.organization.members.push(action.payload);
        }
      })

      .addCase(removeMemberThunk.fulfilled, (state, action) => {
        if (state.organization?.members) {
          state.organization.members = state.organization.members.filter(
            (m) => m._id !== action.payload
          );
        }
      })
      .addCase(editMemberThunk.fulfilled, (state, action) => {
        if (state.organization?.members) {
          const index = state.organization.members.findIndex(
            (m) => m._id === action.payload._id
          );
          if (index !== -1) {
            state.organization.members[index] = action.payload;
          }
        }
      })
  }
});

export default organizationSlice.reducer;
