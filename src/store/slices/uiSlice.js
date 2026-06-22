import { createSlice } from '@reduxjs/toolkit'

const getInitialTheme = () => {
  if (typeof window !== 'undefined') {
    const savedTheme = localStorage.getItem('theme')
    if (savedTheme) return savedTheme
    if (window.matchMedia('(prefers-color-scheme: dark)').matches) {
      return 'dark'
    }
    return 'light'
  }
  return 'dark'
}

const initialState = {
  sidebarOpen: true,
  theme: getInitialTheme(),
  animations3D: true,
  currentView: 'grid',
}

const uiSlice = createSlice({
  name: 'ui',
  initialState,
  reducers: {
    toggleSidebar: (state) => {
      state.sidebarOpen = !state.sidebarOpen
    },
    setTheme: (state, action) => {
      state.theme = action.payload
      if (typeof window !== 'undefined' && window.localStorage) {
        localStorage.setItem('theme', action.payload)
      }
    },
    toggle3DAnimations: (state) => {
      state.animations3D = !state.animations3D
    },
    setCurrentView: (state, action) => {
      state.currentView = action.payload
    },
  },
})

export const { toggleSidebar, setTheme, toggle3DAnimations, setCurrentView } = uiSlice.actions
export default uiSlice.reducer
