import type { ServiceLog } from '@/features/serviceLogs';
import type { RootState } from '@/app/store';

export const selectServiceLogs = (state: RootState): ServiceLog[] => state.serviceLogs.logs;

export const selectServiceLogsByType = (type: string) => (state: RootState) =>
  state.serviceLogs.logs.filter((l) => l.type === type);
