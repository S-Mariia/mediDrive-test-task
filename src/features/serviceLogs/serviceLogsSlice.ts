import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import { nanoid } from '@reduxjs/toolkit';
import type { ServiceLog, ServiceLogFormValues, ServiceLogsState } from './types';

const initialState: ServiceLogsState = {
  logs: [],
};

const serviceLogsSlice = createSlice({
  name: 'serviceLogs',
  initialState,
  reducers: {
    createServiceLog: (state, action: PayloadAction<ServiceLogFormValues>) => {
      const newLog: ServiceLog = {
        ...action.payload,
        id: nanoid(),
        createdAt: new Date().toISOString(),
      };
      state.logs.unshift(newLog);
    },
    updateServiceLog: (
      state,
      action: PayloadAction<{ id: string; data: Partial<ServiceLogFormValues> }>
    ) => {
      const log = state.logs.find((l) => l.id === action.payload.id);
      if (log) {
        Object.assign(log, action.payload.data);
      }
    },
    deleteServiceLog: (state, action: PayloadAction<string>) => {
      state.logs = state.logs.filter((l) => l.id !== action.payload);
    },
    setServiceLogs: (state, action: PayloadAction<ServiceLog[]>) => {
      state.logs = action.payload;
    },
  },
});

export const { createServiceLog, updateServiceLog, deleteServiceLog, setServiceLogs } =
  serviceLogsSlice.actions;

export default serviceLogsSlice.reducer;
