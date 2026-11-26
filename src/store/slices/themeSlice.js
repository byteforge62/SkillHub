import { createSlice } from "@reduxjs/toolkit";

const getStoredTheme = () => {
  if (typeof window === "undefined") return "system";
  return localStorage.getItem("theme") || "system";
};

const initialState = {
  // "light" | "dark" | "system"
  theme: getStoredTheme(),
};

const themeSlice = createSlice({
  name: "theme",
  initialState,
  reducers: {
    themeChanged(state, action) {
      state.theme = action.payload;
    },
  },
});

export const { themeChanged } = themeSlice.actions;

export const selectTheme = (state) => state.theme.theme;

export default themeSlice.reducer;
