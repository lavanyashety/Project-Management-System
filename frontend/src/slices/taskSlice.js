import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import * as api from "../api/taskApi";

export const fetchTasks = createAsyncThunk(
  "tasks/fetch",
  async (projectId) => {
    const res = await api.getTasksByProject(projectId);
    return res.data;
  }
);

export const addTask = createAsyncThunk(
  "tasks/add",
  async (data) => {
    const res = await api.createTask(data);
    return res.data;
  }
);

export const editTask = createAsyncThunk(
  "tasks/edit",
  async ({ id, data }) => {
    const res = await api.updateTask(id, data);
    return res.data;
  }
);

export const removeTask = createAsyncThunk(
  "tasks/delete",
  async (id) => {
    await api.deleteTask(id);
    return id;
  }
);

export const fetchMyTasks = createAsyncThunk(
  'tasks/fetchMy',
  async () => {
    const res = await api.getMyTasks();
    return res.data;
  }
);

export const updateTaskStatus = createAsyncThunk(
  'tasks/updateStatus',
  async ({ id, status }) => {
    await api.updateTaskStatus(id, status);
    return { id, status };
  }
);

export const addTaskComment = createAsyncThunk(
  'tasks/addComment',
  async ({ id, text }) => {
    const res = await api.addTaskComment(id, text);
    return res.data;
  }
);

export const submitTaskCompletion = createAsyncThunk(
  "tasks/submitCompletion",
  async ({ id, file }) => {
    const res = await api.submitTaskCompletion(id, file);
    return res.data;
  }
);

const taskSlice = createSlice({
  name: "tasks",
  initialState: { tasks: [], myTasks: [] },
  extraReducers: (builder) => {
    builder
      .addCase(fetchTasks.fulfilled, (state, action) => {
        state.tasks = action.payload;
      })
      .addCase(addTask.fulfilled, (state, action) => {
        state.tasks.push(action.payload);
      })
      .addCase(editTask.fulfilled, (state, action) => {
        const i = state.tasks.findIndex(t => t._id === action.payload._id);
        if (i >= 0) {
          state.tasks[i] = action.payload;
        } else {
          state.tasks.push(action.payload);
        }
      })
      .addCase(removeTask.fulfilled, (state, action) => {
        state.tasks = state.tasks.filter(t => t._id !== action.payload);
      })
      .addCase(fetchMyTasks.fulfilled, (state, action) => {
        state.myTasks = action.payload;
      })
      .addCase(updateTaskStatus.fulfilled, (state, action) => {
        const task = state.myTasks.find(t => t._id === action.payload.id);
          if (task) task.status = action.payload.status;
      })
      .addCase(addTaskComment.fulfilled, (state, action) => {
        const updated = action.payload;
        const i = state.myTasks.findIndex(t => t._id === updated._id);
        if (i >= 0) state.myTasks[i] = updated;
        const j = state.tasks.findIndex(t => t._id === updated._id);
        if (j >= 0) state.tasks[j] = updated;
      })
      .addCase(submitTaskCompletion.fulfilled, (state, action) => {
        const updated = action.payload;
        const i = state.myTasks.findIndex(t => t._id === updated._id);
        if (i >= 0) state.myTasks[i] = updated;
        const j = state.tasks.findIndex(t => t._id === updated._id);
        if (j >= 0) state.tasks[j] = updated;
      });
  }
});

export default taskSlice.reducer;
