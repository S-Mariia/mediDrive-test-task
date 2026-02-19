import { useEffect, useMemo } from 'react';
import { type UseFormReturn } from 'react-hook-form';
import { useAppDispatch, useAppSelector } from '@/app/hooks';
import type { ServiceLogFormValues } from '../serviceLogs/types';
import { selectCurrentDraft, setSavingStatus, updateDraft } from '@/features/drafts';
import debounce from 'lodash.debounce';

export const useAutosave = (
  formMethods: UseFormReturn<ServiceLogFormValues>,
  debounceMs: number = 500
) => {
  const dispatch = useAppDispatch();
  const currentDraft = useAppSelector(selectCurrentDraft);

  const { watch, getValues } = formMethods;

  const saveDraft = (values: Partial<ServiceLogFormValues>) => {
    if (!currentDraft) return;
    dispatch(updateDraft(values));
  };

  const debouncedSave = useMemo(
    () =>
      debounce(() => {
        const latestValues = getValues();
        saveDraft(latestValues);
        dispatch(setSavingStatus('saved'));
      }, debounceMs),
    [getValues, dispatch, currentDraft, debounceMs]
  );

  useEffect(() => {
    const subscription = watch((values: Partial<ServiceLogFormValues>, meta) => {
      if (!currentDraft) return;
      // Ignore programmatic updates (reset/setValue effects). We only autosave
      // after real user interaction, otherwise a fresh implicit draft becomes
      // visible a moment later due to default values + debounce.
      if (!meta?.type) return;
      const hasAnyValue = Object.values(values).some(
        (v) => v !== '' && v !== undefined && v !== null
      );
      if (!hasAnyValue) return;
      dispatch(setSavingStatus('saving'));
      debouncedSave();
    });
    return () => subscription.unsubscribe();
  }, [watch, debouncedSave, dispatch, currentDraft]);
};
