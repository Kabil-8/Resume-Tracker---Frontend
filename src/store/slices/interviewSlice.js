// src/store/slices/interviewSlice.js
import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";

const API_URL = "http://localhost:5000/api/interviews";

// ✅ Schedule interview
// ✅ Schedule interview (frontend thunk)
export const scheduleInterview = createAsyncThunk(
  "interviews/schedule",
  async (data, thunkAPI) => {
    const token = thunkAPI.getState().auth.token;

    try {
      const res = await fetch(API_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          ...data,
          // Ensure candidate is properly referenced
          candidate: data.candidateId || data.candidate,
        }),
      });

      if (!res.ok) {
        const error = await res.json();
        return thunkAPI.rejectWithValue(error.message || "Failed to schedule interview");
      }

      return await res.json();
    } catch (err) {
      return thunkAPI.rejectWithValue(err.message);
    }
  }
);

// ✅ Fetch all interviews
export const fetchInterviews = createAsyncThunk(
  "interviews/fetchAll",
  async (_, thunkAPI) => {
    const token = thunkAPI.getState().auth.token;

    const res = await fetch(API_URL, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    if (!res.ok) {
      const error = await res.json();
      return thunkAPI.rejectWithValue(error.message || "Failed to fetch interviews");
    }

    return res.json();
  }
);
// ✅ Update interview
export const updateInterview = createAsyncThunk(
  "interviews/update",
  async ({ id, interviewData }, thunkAPI) => {
    const token = thunkAPI.getState().auth.token;

    try {
      const res = await fetch(`${API_URL}/${id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(interviewData),
      });

      if (!res.ok) {
        const error = await res.json();
        return thunkAPI.rejectWithValue(error.message || "Failed to update interview");
      }

      return await res.json();
    } catch (err) {
      return thunkAPI.rejectWithValue(err.message);
    }
  }
);

// ✅ Delete interview
export const deleteInterview = createAsyncThunk(
  "interviews/delete",
  async (id, thunkAPI) => {
    const token = thunkAPI.getState().auth.token;

    try {
      const res = await fetch(`${API_URL}/${id}`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (!res.ok) {
        const error = await res.json();
        return thunkAPI.rejectWithValue(error.message || "Failed to delete interview");
      }

      return id; // Return the ID of the deleted interview
    } catch (err) {
      return thunkAPI.rejectWithValue(err.message);
    }
  }
);

const interviewSlice = createSlice({
  name: "interviews",
  initialState: {
    list: [],
    status: "idle",
    error: null,
  },
  reducers: {},
extraReducers: (builder) => {
  builder
    // fetchInterviews
    .addCase(fetchInterviews.pending, (state) => {
      state.status = "loading";
    })
    .addCase(fetchInterviews.fulfilled, (state, action) => {
      state.status = "succeeded";
      state.list = action.payload; // ✅ replace list with fetched interviews
    })
    .addCase(fetchInterviews.rejected, (state, action) => {
      state.status = "failed";
      state.error = action.payload;
    })
    // scheduleInterview
    .addCase(scheduleInterview.fulfilled, (state, action) => {
      state.list.push(action.payload); // ✅ add new interview
      state.status = "succeeded";
    })
    .addCase(scheduleInterview.rejected, (state, action) => {
      state.status = "failed";
      state.error = action.payload;
    })
     // updateInterview
          .addCase(updateInterview.fulfilled, (state, action) => {
            const index = state.list.findIndex(interview => interview._id === action.payload._id);
            if (index !== -1) {
              state.list[index] = action.payload;
            }
            state.status = "succeeded";
          })
          .addCase(updateInterview.rejected, (state, action) => {
            state.status = "failed";
            state.error = action.payload;
          })
          // deleteInterview
          .addCase(deleteInterview.fulfilled, (state, action) => {
            state.list = state.list.filter(interview => interview._id !== action.payload);
            state.status = "succeeded";
          })
          .addCase(deleteInterview.rejected, (state, action) => {
            state.status = "failed";
            state.error = action.payload;
          });
}

});

export default interviewSlice.reducer;
