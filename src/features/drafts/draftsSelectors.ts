import type { Draft } from '@/features/drafts';
import type { RootState } from '@/app/store';
import { createSelector } from '@reduxjs/toolkit';

export const selectDrafts = createSelector(
  (state: RootState) => state.drafts.drafts,
  (drafts) => Object.values(drafts)
);

export const selectVisibleDrafts = createSelector(selectDrafts, (drafts) =>
  drafts
    .filter((d) => d.isDirty)
    .slice()
    .sort((a, b) => {
      const aTouched = a.touchedAt ?? a.updatedAt;
      const bTouched = b.touchedAt ?? b.updatedAt;
      return bTouched.localeCompare(aTouched);
    })
);

export const selectCurrentDraft = (state: RootState): Draft | null =>
  state.drafts.currentDraftId ? state.drafts.drafts[state.drafts.currentDraftId] : null;

export const selectSavingStatus = (state: RootState) => state.drafts.savingStatus;
