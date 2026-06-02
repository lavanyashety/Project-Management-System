import { configureStore } from '@reduxjs/toolkit';
import authReducer from './slices/authSlice';
import organizationReducer from './slices/organizationSlice';
import projectReducer from './slices/projectSlice';
import taskReducer from './slices/taskSlice';
import dashboardReducer from './slices/dashboardSlice';

const store = configureStore({
  reducer: {
    auth: authReducer,
    organization : organizationReducer,
    projects : projectReducer,
    tasks : taskReducer,
    dashboard : dashboardReducer
  }
});

export default store;