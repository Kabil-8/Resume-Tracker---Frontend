import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import {
  fetchCandidates as fetchCandidatesAPI,
  addCandidate as addCandidateAPI,
  updateCandidate as updateCandidateAPI,
  updateCandidateStatus as updateCandidateStatusAPI,
  deleteCandidate as deleteCandidateAPI,
  fetchCandidateById as fetchCandidateByIdAPI,
  fetchInterviews as fetchInterviewsAPI,
  addInterview as addInterviewAPI,
  updateInterview as updateInterviewAPI,
  deleteInterview as deleteInterviewAPI,
} from "../../api";
import { addNotification } from "./notificationSlice";

// Helper function to capitalize first letter
const capitalizeFirstLetter = (string) => {
  if (!string) return '';
  return string.charAt(0).toUpperCase() + string.slice(1).toLowerCase();
};

/* ==============================
   Async Thunks (API calls)
============================== */
export const fetchMonthlyStats = createAsyncThunk(
  'candidates/fetchMonthlyStats',
  async (_, { rejectWithValue }) => {
    try {
      const response = await axios.get('/api/candidates/monthly-stats');
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response.data);
    }
  }
);

// Fetch all candidates
export const fetchCandidates = createAsyncThunk(
  "candidates/fetchCandidates",
  async (_, { rejectWithValue }) => {
    try {
      const res = await fetchCandidatesAPI();
      return res.data;
    } catch (err) {
      return rejectWithValue(err.response?.data || "Failed to fetch candidates");
    }
  }
);

// Fetch candidate by ID
export const fetchCandidate = createAsyncThunk(
  "candidates/fetchCandidate",
  async (id, { rejectWithValue }) => {
    try {
      const res = await fetchCandidateByIdAPI(id);
      return res.data;
    } catch (err) {
      return rejectWithValue(err.response?.data || "Failed to fetch candidate");
    }
  }
);

export const fetchCandidateStats = createAsyncThunk(
  'candidates/fetchStats',
  async () => {
    const response = await api.get('/candidates/stats');
    return response.data;
  }
);

export const fetchSkillsDistribution = createAsyncThunk(
  'candidates/fetchSkills',
  async () => {
    const response = await api.get('/candidates/skills-distribution');
    return response.data;
  }
);

// Add candidate
export const addNewCandidate = createAsyncThunk(
  "candidates/addNewCandidate",
  async (candidateData, { rejectWithValue, dispatch }) => {
    try {
      const res = await addCandidateAPI(candidateData);
      const newCandidate = res.data;
      newCandidate.status = capitalizeFirstLetter(newCandidate.status);
      dispatch(addNotification({
        type: 'new_candidate',
        title: 'New Candidate Added',
        message: `${newCandidate.name} added to the system`,
        candidateId: newCandidate._id,
        read: false,
        timestamp: new Date().toISOString(),
      }));
      
      return newCandidate;
    } catch (err) {
      dispatch(addNotification({
        type: 'error',
        title: 'Add Candidate Failed',
        message: `Failed to add candidate ${candidateData.name}`,
        read: false,
        timestamp: new Date().toISOString(),
      }));
      
      return rejectWithValue(err.response?.data || "Failed to add candidate");
    }
  }
);

// Update candidate (general info)
export const updateCandidateThunk = createAsyncThunk(
  "candidates/updateCandidate",
  async ({ id, data }, { rejectWithValue, dispatch, getState }) => {
    try {
      const res = await updateCandidateAPI(id, data);
      
      // Get candidate name from state
      const state = getState();
      const candidate = state.candidates.candidates.find(c => c._id === id);
      const candidateName = candidate ? candidate.name : 'Unknown';
      
      // Create a notification for candidate update
      dispatch(addNotification({
        type: 'candidate_update',
        title: 'Candidate Updated',
        message: `Candidate ${candidateName} information was updated`,
        candidateId: id,
        read: false,
        timestamp: new Date().toISOString(),
      }));
      
      return res.data;
    } catch (err) {
      dispatch(addNotification({
        type: 'error',
        title: 'Update Failed',
        message: `Failed to update candidate information`,
        read: false,
        timestamp: new Date().toISOString(),
      }));
      
      return rejectWithValue(err.response?.data || "Failed to update candidate");
    }
  }
);

// Update candidate status
export const updateCandidateStatusThunk = createAsyncThunk(
  "candidates/updateStatus",
  async ({ id, status }, { rejectWithValue, dispatch, getState }) => {
    try {
      // Get candidate name from state before updating
      const state = getState();
      const candidate = state.candidates.candidates.find(c => c._id === id);
      const candidateName = candidate?.name || 'Unknown Candidate';

      const { data } = await updateCandidateStatusAPI(id, status);
      data.status = capitalizeFirstLetter(data.status);
      dispatch(addNotification({
        type: 'status_update',
        title: 'Status Updated',
        message: `${candidateName}'s status changed to ${status}`,
        candidateId: id,
        read: false,
        timestamp: new Date().toISOString(),
      }));
      
      return data;
    } catch (err) {
      dispatch(addNotification({
        type: 'error',
        title: 'Update Failed',
        message: 'Failed to update candidate status',
        read: false,
        timestamp: new Date().toISOString(),
      }));
      
      return rejectWithValue(err.response?.data?.message || err.message);
    }
  }
);

// Delete candidate
export const deleteCandidateThunk = createAsyncThunk(
  "candidates/deleteCandidate",
  async (id, { rejectWithValue, dispatch, getState }) => {
    try {
      // Get candidate name before deleting
      const state = getState();
      const candidate = state.candidates.candidates.find(c => c._id === id);
      const candidateName = candidate ? candidate.name : 'Unknown';
      
      await deleteCandidateAPI(id);
      
      // Create a notification for candidate deletion
      dispatch(addNotification({
        type: 'candidate_deletion',
        title: 'Candidate Deleted',
        message: `Candidate ${candidateName} has been deleted from the system`,
        candidateId: id,
        read: false,
        timestamp: new Date().toISOString(),
      }));
      
      return id;
    } catch (err) {
      dispatch(addNotification({
        type: 'error',
        title: 'Deletion Failed',
        message: `Failed to delete candidate`,
        read: false,
        timestamp: new Date().toISOString(),
      }));
      
      return rejectWithValue(err.response?.data || "Failed to delete candidate");
    }
  }
);

/* ==============================
   Interview-related Async Thunks
============================== */

// Fetch all interviews
export const fetchInterviews = createAsyncThunk(
  "candidates/fetchInterviews",
  async (_, { rejectWithValue }) => {
    try {
      const res = await fetchInterviewsAPI();
      return res.data;
    } catch (err) {
      return rejectWithValue(err.response?.data || "Failed to fetch interviews");
    }
  }
);

// Add interview
export const addInterview = createAsyncThunk(
  "candidates/addInterview",
  async (interviewData, { rejectWithValue }) => {
    try {
      const res = await addInterviewAPI(interviewData);
      return res.data;
    } catch (err) {
      return rejectWithValue(err.response?.data || "Failed to add interview");
    }
  }
);

// Update interview
export const updateInterview = createAsyncThunk(
  "candidates/updateInterview",
  async ({ id, data }, { rejectWithValue }) => {
    try {
      const res = await updateInterviewAPI(id, data);
      return res.data;
    } catch (err) {
      return rejectWithValue(err.response?.data || "Failed to update interview");
    }
  }
);

// Delete interview
export const deleteInterview = createAsyncThunk(
  "candidates/deleteInterview",
  async (id, { rejectWithValue }) => {
    try {
      await deleteInterviewAPI(id);
      return id;
    } catch (err) {
      return rejectWithValue(err.response?.data || "Failed to delete interview");
    }
  }
);

/* ==============================
   Initial State
============================== */
const initialState = {
  candidates: [],
  interviews: [],
  filteredCandidates: [],
  filters: {
    skills: [],
    experienceRange: [0, 20],
    location: "",
    education: "",
    status: [],
    searchQuery: "",
  },
  selectedCandidate: null,
  isLoading: false,
  error: null,
};

/* ==============================
   Filtering logic (fixed)
============================== */
function applyFilters(state) {
  let filtered = state.candidates;

  // 🔎 Search query
  if (state.filters.searchQuery) {
    const query = state.filters.searchQuery.toLowerCase();
    filtered = filtered.filter(
      (candidate) =>
        candidate.name?.toLowerCase().includes(query) ||
        candidate.email?.toLowerCase().includes(query) ||
        candidate.keySkills?.some((skill) =>
          skill.toLowerCase().includes(query)
        ) ||
        candidate.otherSkills?.some((skill) =>
          skill.toLowerCase().includes(query)
        )
    );
  }

  // 🎯 Skills filter
  if (state.filters.skills.length > 0) {
    filtered = filtered.filter((candidate) =>
      state.filters.skills.some((skill) =>
        candidate.keySkills?.some((candidateSkill) =>
          candidateSkill.toLowerCase().includes(skill.toLowerCase())
        )
      )
    );
  }

  // 📊 Experience filter
  filtered = filtered.filter((candidate) => {
    const exp = candidate.experience ?? 0;
    return (
      exp >= state.filters.experienceRange[0] &&
      exp <= state.filters.experienceRange[1]
    );
  });

  // 📍 Location filter
  if (state.filters.location) {
    filtered = filtered.filter((candidate) =>
      candidate.location
        ?.toLowerCase()
        .includes(state.filters.location.toLowerCase())
    );
  }

  // 🎓 Education filter
  if (state.filters.education) {
    filtered = filtered.filter((candidate) =>
      candidate.education?.degree
        ?.toLowerCase()
        .includes(state.filters.education.toLowerCase()) ||
      candidate.education?.institution
        ?.toLowerCase()
        .includes(state.filters.education.toLowerCase())
    );
  }

  // ✅ Status filter
  if (state.filters.status.length > 0) {
    filtered = filtered.filter((candidate) =>
      state.filters.status.includes(candidate.status)
    );
  }

  state.filteredCandidates = filtered;
}

/* ==============================
   Slice
============================== */
const candidateSlice = createSlice({
  name: "candidates",
  initialState,
  reducers: {
    setSelectedCandidate: (state, action) => {
      state.selectedCandidate = action.payload;
    },
    updateCandidateStatusLocal: (state, action) => {
      const { id, status } = action.payload;
      const candidate = state.candidates.find((c) => c._id === id);
      
      if (candidate) {
        candidate.status = capitalizeFirstLetter(status);
      }
      
      if (state.selectedCandidate?._id === id) {
        state.selectedCandidate.status = capitalizeFirstLetter(status);
      }
      
      applyFilters(state);
    },
    updateFilters: (state, action) => {
      state.filters = { ...state.filters, ...action.payload };
      applyFilters(state);
    },
    clearFilters: (state) => {
      state.filters = initialState.filters;
      state.filteredCandidates = state.candidates;
    },
    searchCandidates: (state, action) => {
      state.filters.searchQuery = action.payload;
      applyFilters(state);
    },
  },
  extraReducers: (builder) => {
    builder
      // Fetch all
      .addCase(fetchCandidates.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchCandidates.fulfilled, (state, action) => {
        state.isLoading = false;
        state.candidates = action.payload;
        state.filteredCandidates = action.payload;
      })
      .addCase(fetchCandidates.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      })
      // Fetch one
      .addCase(fetchCandidate.fulfilled, (state, action) => {
        state.selectedCandidate = action.payload;
      })
      // Fetch stats
      .addCase(fetchCandidateStats.pending, (state) => {
        state.loading = true;
      })
      .addCase(fetchCandidateStats.fulfilled, (state, action) => {
        state.loading = false;
        state.stats = action.payload;
        state.monthlyData = action.payload.monthlyData;
      })
      .addCase(fetchCandidateStats.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message;
      })
      .addCase(fetchSkillsDistribution.fulfilled, (state, action) => {
        state.skillsData = action.payload;
      })
      // Add
      .addCase(addNewCandidate.fulfilled, (state, action) => {
        state.candidates.push(action.payload);
        applyFilters(state);
      })
      // Update
      .addCase(updateCandidateThunk.fulfilled, (state, action) => {
        const updated = action.payload;
        const index = state.candidates.findIndex((c) => c._id === updated._id);
        if (index !== -1) {
          state.candidates[index] = updated;
        }
        applyFilters(state);
      })
      // Update Status
      .addCase(updateCandidateStatusThunk.fulfilled, (state, action) => {
        const idx = state.candidates.findIndex(
          (c) => c._id === action.payload._id
        );
        if (idx !== -1) {
          state.candidates[idx] = action.payload;
        }
        applyFilters(state);
      })
      // Delete
      .addCase(deleteCandidateThunk.fulfilled, (state, action) => {
        state.candidates = state.candidates.filter(
          (c) => c._id !== action.payload
        );
        applyFilters(state);
      });
  },
});

/* ==============================
   Exports
============================== */
export const {
  setSelectedCandidate,
  updateCandidateStatusLocal,
  updateFilters,
  clearFilters,
  searchCandidates,
} = candidateSlice.actions;

export default candidateSlice.reducer;