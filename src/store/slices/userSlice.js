// userSlice.js
import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import { fetchUsersAPI, fetchUserByIdAPI, addUserAPI, updateUserAPI, deleteUserAPI, updatePasswordAPI  } from "../../api"; // You'll need to create these API functions
const BASE_URL = 'http://localhost:5000/api';

// Async Thunks
export const fetchUsers = createAsyncThunk(
  "users/fetchUsers",
  async (filters = {}, { rejectWithValue }) => {
    try {
      const res = await fetchUsersAPI(filters);
      return res.data;
    } catch (err) {
      return rejectWithValue(err.response?.data || "Failed to fetch users");
    }
  }
);

export const fetchUserById = createAsyncThunk(
  "users/fetchUserById",
  async (id, { rejectWithValue }) => {
    try {
      const res = await fetchUserByIdAPI(id);
      return res.data;
    } catch (err) {
      return rejectWithValue(err.response?.data || "Failed to fetch user");
    }
  }
);

export const addUser = createAsyncThunk(
  "users/addUser",
  async (userData, { rejectWithValue }) => {
    try {
      const res = await addUserAPI(userData);
      return res.data;
    } catch (err) {
      return rejectWithValue(err.response?.data || "Failed to add user");
    }
  }
);

export const updateUser = createAsyncThunk(
  "users/updateUser",
  async ({ id, data }, { rejectWithValue }) => {
    try {
      const res = await updateUserAPI(id, data);
      return res.data;
    } catch (err) {
      return rejectWithValue(err.response?.data || "Failed to update user");
    }
  }
);
// In your thunk - improve error handling
// userSlice.js
export const updatePassword = createAsyncThunk(
  'user/updatePassword',
  async ({ id, currentPassword, newPassword }, thunkAPI) => {
    try {
      const response = await fetch(`${BASE_URL}/users/${id}/password`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ currentPassword, newPassword }),
      });

      const text = await response.text();
      let data;
      try { data = JSON.parse(text); } catch { data = { error: text || response.statusText }; }

      if (!response.ok) return thunkAPI.rejectWithValue(data);

      return data;
    } catch (error) {
      return thunkAPI.rejectWithValue({ error: error.message });
    }
  }
);


export const deleteUser = createAsyncThunk(
  "users/deleteUser",
  async (id, { rejectWithValue }) => {
    try {
      await deleteUserAPI(id);
      return id;
    } catch (err) {
      return rejectWithValue(err.response?.data || "Failed to delete user");
    }
  }
);

// Initial State
const initialState = {
  users: [],
  filteredUsers: [],
  selectedUser: null,
  isLoading: false,
  error: null,
  filters: {
    searchQuery: "",
    role: "",
    status: "",
    department: "",
  },
};

// User Slice
const userSlice = createSlice({
  name: "users",
  initialState,
  reducers: {
    setSelectedUser: (state, action) => {
      state.selectedUser = action.payload;
    },
    updateUserFilters: (state, action) => {
      state.filters = { ...state.filters, ...action.payload };
      // Apply filters
      applyUserFilters(state);
    },
    clearUserFilters: (state) => {
      state.filters = initialState.filters;
      state.filteredUsers = state.users;
    },
  },
extraReducers: (builder) => {
  builder
    // Fetch all users
    .addCase(fetchUsers.pending, (state) => {
      state.isLoading = true;
      state.error = null;
    })
    .addCase(fetchUsers.fulfilled, (state, action) => {
      state.isLoading = false;

      // Ensure users is always an array
      if (Array.isArray(action.payload)) {
        state.users = action.payload;
      } else if (action.payload) {
        state.users = [action.payload];
      } else {
        state.users = [];
      }

      applyUserFilters(state);
    })
    .addCase(fetchUsers.rejected, (state, action) => {
      state.isLoading = false;
      state.error =
        action.payload?.error ||
        action.payload?.message ||
        action.payload ||
        "Failed to fetch users";
    })

    // Fetch user by ID
    .addCase(fetchUserById.fulfilled, (state, action) => {
      state.selectedUser = action.payload;
    })

    // Add user
    .addCase(addUser.fulfilled, (state, action) => {
      const newUser = Array.isArray(action.payload)
        ? action.payload[0]
        : action.payload;
      state.users.push(newUser);
      applyUserFilters(state);
    })
    .addCase(addUser.rejected, (state, action) => {
      state.error =
        action.payload?.error ||
        action.payload?.message ||
        action.payload ||
        "Failed to add user";
    })

    // Update user
    .addCase(updateUser.fulfilled, (state, action) => {
      const updatedUser = action.payload;
      const index = state.users.findIndex((u) => u._id === updatedUser._id);
      if (index !== -1) {
        state.users[index] = updatedUser;
      }
      applyUserFilters(state);
    })
    .addCase(updateUser.rejected, (state, action) => {
      state.error =
        action.payload?.error ||
        action.payload?.message ||
        action.payload ||
        "Failed to update user";
    })

    // Update password
    .addCase(updatePassword.pending, (state) => {
      state.isLoading = true;
      state.error = null;
    })
    .addCase(updatePassword.fulfilled, (state) => {
      state.isLoading = false;
      // You could show a success flag or toast here if needed
    })
    .addCase(updatePassword.rejected, (state, action) => {
      state.isLoading = false;
      state.error =
        action.payload?.error ||
        action.payload?.message ||
        action.payload ||
        "Failed to update password";
    })

    // Delete user
    .addCase(deleteUser.fulfilled, (state, action) => {
      state.users = state.users.filter((u) => u._id !== action.payload);
      applyUserFilters(state);
    })
    .addCase(deleteUser.rejected, (state, action) => {
      state.error =
        action.payload?.error ||
        action.payload?.message ||
        action.payload ||
        "Failed to delete user";
    });
}
});

// Helper function to apply filters
function applyUserFilters(state) {
  let filtered = state.users;

  // Search filter
  if (state.filters.searchQuery) {
    const query = state.filters.searchQuery.toLowerCase();
    filtered = filtered.filter(
      (user) =>
        user.name?.toLowerCase().includes(query) ||
        user.email?.toLowerCase().includes(query) ||
        user.position?.toLowerCase().includes(query)
    );
  }

  // Role filter
  if (state.filters.role) {
    filtered = filtered.filter((user) => user.role === state.filters.role);
  }

  // Status filter
  if (state.filters.status) {
    filtered = filtered.filter((user) => user.status === state.filters.status);
  }

  // Department filter
  if (state.filters.department) {
    filtered = filtered.filter(
      (user) => user.department === state.filters.department
    );
  }

  state.filteredUsers = filtered;
}

// Export actions
export const { setSelectedUser, updateUserFilters, clearUserFilters } = userSlice.actions;

// Export reducer
export default userSlice.reducer;