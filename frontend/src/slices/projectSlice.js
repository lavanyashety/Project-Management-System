import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { getProjects, createProject, deleteProject } from '../api/projectApi';

export const fetchProjects = createAsyncThunk('projects/fetch',async () => {
    const response = await getProjects();
    return response.data;
  }
);

export const addProject = createAsyncThunk('projects/add',async (data) => {
    const response = await createProject(data);
    return response.data;
  }
);

export const removeProject = createAsyncThunk('projects/remove',async (id) => {
    await deleteProject(id);
    return id;
  }
);

const projectSlice = createSlice({
  name: 'projects',
  initialState: {
    data: []
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchProjects.fulfilled, (state, action) => {
        state.data = action.payload;
      })
      .addCase(addProject.fulfilled, (state, action) => {
        state.data.push(action.payload);
      })
      .addCase(removeProject.fulfilled, (state, action) => {
        state.data = state.data.filter(
          (proj) => proj._id !== action.payload
        );
      });
  }
});

export default projectSlice.reducer;