import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import {
  fetchNotificationsAPI,
  addNotificationAPI,
  markNotificationAsReadAPI,
  markAllNotificationsAsReadAPI,
  clearNotificationsAPI,
} from '../../api';

// =======================
// Async Thunks (API calls)
// =======================

// Fetch all notifications
export const fetchNotifications = createAsyncThunk(
  'notifications/fetchNotifications',
  async (_, { rejectWithValue }) => {
    try {
      const { data } = await fetchNotificationsAPI();

      // ✅ always return array
      if (Array.isArray(data)) return data;
      if (Array.isArray(data.data)) return data.data;

      return []; // fallback
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || err.message);
    }
  }
);

// Create a new notification
export const addNotification = createAsyncThunk(
  'notifications/addNotification',
  async (notification, { rejectWithValue }) => {
    try {
      const { data } = await addNotificationAPI(notification);
      return data; // new notification from backend
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || err.message);
    }
  }
);

// Mark a notification as read
export const markNotificationAsRead = createAsyncThunk(
  'notifications/markNotificationAsRead',
  async (id, { rejectWithValue }) => {
    try {
      const { data } = await markNotificationAsReadAPI(id);
      return data; // updated notification
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || err.message);
    }
  }
);

// Mark all notifications as read
export const markAllNotificationsAsRead = createAsyncThunk(
  'notifications/markAllNotificationsAsRead',
  async (_, { rejectWithValue }) => {
    try {
      const { data } = await markAllNotificationsAsReadAPI();
      return data; // updated notifications
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || err.message);
    }
  }
);

// Clear all notifications
export const clearNotifications = createAsyncThunk(
  'notifications/clearNotifications',
  async (_, { rejectWithValue }) => {
    try {
      await clearNotificationsAPI();
      return [];
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || err.message);
    }
  }
);

// =======================
// Slice
// =======================
const initialState = {
  notifications: [],
  unreadCount: 0,
  loading: false,
  error: null,
};

const notificationSlice = createSlice({
  name: 'notifications',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      // fetch
      .addCase(fetchNotifications.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchNotifications.fulfilled, (state, action) => {
        state.loading = false;
        state.notifications = action.payload;
        state.unreadCount = action.payload.filter((n) => !n.read).length;
      })
      .addCase(fetchNotifications.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })

      // create
      .addCase(addNotification.fulfilled, (state, action) => {
        state.notifications.unshift(action.payload);
        if (!action.payload.read) state.unreadCount += 1;
      })

      // mark one as read
      .addCase(markNotificationAsRead.fulfilled, (state, action) => {
        const idx = state.notifications.findIndex((n) => n._id === action.payload._id);
        if (idx !== -1) {
          state.notifications[idx] = action.payload;
        }
        state.unreadCount = state.notifications.filter((n) => !n.read).length;
      })

      // mark all as read
      .addCase(markAllNotificationsAsRead.fulfilled, (state, action) => {
        state.notifications = action.payload;
        state.unreadCount = 0;
      })

      // clear
      .addCase(clearNotifications.fulfilled, (state) => {
        state.notifications = [];
        state.unreadCount = 0;
      });
  },
});

export default notificationSlice.reducer;
