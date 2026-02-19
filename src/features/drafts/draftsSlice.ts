import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import { nanoid } from '@reduxjs/toolkit';
import type { Draft, DraftsState } from './types';
import type { ServiceLogFormValues } from '../serviceLogs/types';

const initialState: DraftsState = {
  drafts: {},
  currentDraftId: null,
  savingStatus: 'idle',
};

const draftsSlice = createSlice({
  name: 'drafts',
  initialState,
  reducers: {
    // Explicit draft – created via \"Create Draft\" or after creating a log.
    createDraft: (state) => {
      const id = nanoid();
      const now = new Date().toISOString();
      const draft: Draft = {
        id,
        data: {},
        createdAt: now,
        updatedAt: now,
        isDirty: true,
        isSaved: false,
        touchedAt: now,
      };
      state.drafts[id] = draft;
      state.currentDraftId = id;
      state.savingStatus = 'idle';
    },
    // Implicit draft – internal, created when form needs a backing draft
    // before the user starts typing. It is not shown in the table until it
    // becomes dirty via autosave.
    createInitialDraft: (state) => {
      const id = nanoid();
      const now = new Date().toISOString();
      const draft: Draft = {
        id,
        data: {},
        createdAt: now,
        updatedAt: now,
        isDirty: false,
        isSaved: false,
      };
      state.drafts[id] = draft;
      state.currentDraftId = id;
      state.savingStatus = 'idle';
    },
    deleteDraft: (state, action: PayloadAction<string>) => {
      const id = action.payload;
      delete state.drafts[id];
      if (state.currentDraftId === id) {
        const remainingIds = Object.keys(state.drafts);
        if (remainingIds.length > 0) {
          state.currentDraftId = remainingIds[0];
        } else {
          state.currentDraftId = null;
        }
        state.savingStatus = 'idle';
      }
    },
    updateDraft: (state, action: PayloadAction<Partial<ServiceLogFormValues>>) => {
      const id = state.currentDraftId;
      if (!id) return;
      const now = new Date().toISOString();
      state.drafts[id].data = {
        ...state.drafts[id].data,
        ...action.payload,
      };
      state.drafts[id].updatedAt = now;
      if (!state.drafts[id].isDirty) {
        state.drafts[id].touchedAt = now;
      }
      state.drafts[id].isDirty = true;
      state.savingStatus = 'saved';
      state.drafts[id].isSaved = true;
    },
    setCurrentDraft: (state, action: PayloadAction<string>) => {
      if (state.drafts[action.payload]) {
        state.currentDraftId = action.payload;
        state.savingStatus = 'idle';
      }
    },
    setSavingStatus: (state, action: PayloadAction<'idle' | 'saving' | 'saved'>) => {
      state.savingStatus = action.payload;
      const id = state.currentDraftId;
      if (!id || !state.drafts[id]) return;
      if (action.payload === 'saving') {
        state.drafts[id].isSaved = false;
      }
      if (action.payload === 'saved') {
        state.drafts[id].isSaved = true;
        state.drafts[id].isDirty = true;
      }
    },
    clearAllDrafts: (state) => {
      state.drafts = {};
      state.currentDraftId = null;
      state.savingStatus = 'idle';
    },
  },
});

export const {
  createDraft,
  createInitialDraft,
  deleteDraft,
  updateDraft,
  setCurrentDraft,
  setSavingStatus,
  clearAllDrafts,
} = draftsSlice.actions;

export default draftsSlice.reducer;
