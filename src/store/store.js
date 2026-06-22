import { configureStore } from '@reduxjs/toolkit';
import authReducer from './slices/authSlice';
import candidateReducer from './slices/candidateSlice';
import notificationReducer from './slices/notificationSlice';
import interviewReducer from "./slices/interviewSlice";
// import reportsReducer from './slices/reportSlice'; // Import the new reports slice
import userReducer from "./slices/userSlice";
import uiReducer from './slices/uiSlice';

export const store = configureStore({
  reducer: {
    auth: authReducer,
    candidates: candidateReducer,
    notifications: notificationReducer,
      interviews: interviewReducer,
        //  reports: reportsReducer, // Add the reports reducer
           users: userReducer, // Add user reducer
    ui: uiReducer,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: false, // safe default for JS
    }),
});
