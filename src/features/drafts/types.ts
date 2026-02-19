import type { ServiceLogFormValues } from '@/features/serviceLogs';

export interface Draft {
  id: string;
  data: Partial<ServiceLogFormValues>;
  createdAt: string;
  updatedAt: string;
  isDirty: boolean;
  isSaved: boolean;
  touchedAt?: string;
}

export interface DraftsState {
  drafts: Record<string, Draft>;
  currentDraftId: string | null;
  savingStatus: 'idle' | 'saving' | 'saved';
}
