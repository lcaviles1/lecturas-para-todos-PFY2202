import { configureStore, createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { fetchCatalog } from './services.js';

export const loadCatalog = createAsyncThunk('catalog/load', fetchCatalog, {
  condition: (_, { getState }) => getState().catalog.status !== 'loading',
});
const catalog = createSlice({
  name: 'catalog',
  initialState: {
    books: [], genres: [], status: 'idle', error: '', genre: '', query: '', availableOnly: false,
  },
  reducers: {
    chooseGenre(state, action) { state.genre = action.payload; },
    writeSearch(state, action) { state.query = action.payload; },
    chooseAvailable(state, action) { state.availableOnly = action.payload; },
    resetFilters(state) { state.genre = ''; state.query = ''; state.availableOnly = false; },
  },
  extraReducers: builder => builder
    .addCase(loadCatalog.pending, state => { state.status = 'loading'; state.error = ''; })
    .addCase(loadCatalog.fulfilled, (state, { payload }) => {
      state.status = 'success'; state.books = payload.books; state.genres = payload.genres;
    })
    .addCase(loadCatalog.rejected, (state, { error }) => {
      state.status = 'error'; state.error = error.message;
    }),
});
export const { chooseGenre, writeSearch, chooseAvailable, resetFilters } = catalog.actions;
export const createLibraryStore = () => configureStore({ reducer: { catalog: catalog.reducer } });
