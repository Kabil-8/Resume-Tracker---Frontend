import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { loginUser } from "../../api";

// Async thunk for checking authentication status
// Replace the current checkAuthStatus thunk with this:
// ✅ Correct implementation
export const checkAuthStatus = createAsyncThunk(
  'auth/checkStatus',
  async (_, { rejectWithValue }) => {
    try {
      const response = await API.get("/auth/me");
      return response.data.user;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Not authenticated');
    }
  }
);
const initialState = {
  user: null,
  isAuthenticated: false,
  isLoading: false,
  token: localStorage.getItem('token') || null,
  isRegistering: false,
  error: null,
};

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    // ---------- LOGIN ----------
    loginStart: (state) => {
      state.isLoading = true;
      state.error = null;
    },
    loginSuccess: (state, action) => {
      // Expecting payload to have { user, token }
      state.user = action.payload.user;
      state.token = action.payload.token;
      state.isAuthenticated = true;
      state.isLoading = false;

      // Save token to localStorage
      if (action.payload.token) {
        localStorage.setItem('token', action.payload.token);
      }
    },
    loginFailure: (state, action) => {
      state.user = null;
      state.token = null;
      state.isAuthenticated = false;
      state.isLoading = false;
      state.error = action.payload || "Login failed";

      localStorage.removeItem('token');
    },

    // ---------- LOGOUT ----------
    logout: (state) => {
      state.user = null;
      state.token = null;
      state.isAuthenticated = false;
      localStorage.removeItem('token');
    },

    // ---------- REGISTER ----------
    registerStart: (state) => {
      state.isRegistering = true;
      state.error = null;
    },
    registerSuccess: (state) => {
      state.isRegistering = false;
    },
    registerFailure: (state, action) => {
      state.isRegistering = false;
      state.error = action.payload || "Registration failed";
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(checkAuthStatus.pending, (state) => {
        state.isLoading = true;
      })
      .addCase(checkAuthStatus.fulfilled, (state, action) => {
        state.isLoading = false;
        state.isAuthenticated = true;
        state.user = action.payload;
      })
      .addCase(checkAuthStatus.rejected, (state) => {
        state.isLoading = false;
        state.isAuthenticated = false;
        state.user = null;
        state.token = null;
        localStorage.removeItem('token');
      });
  },
});

export const {
  loginStart,
  loginSuccess,
  loginFailure,
  logout,
  registerStart,
  registerSuccess,
  registerFailure,
} = authSlice.actions;

export default authSlice.reducer;
