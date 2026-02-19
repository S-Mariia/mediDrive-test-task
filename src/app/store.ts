import { configureStore } from '@reduxjs/toolkit';
import draftsReducer from '../features/drafts/draftsSlice';
import serviceLogsReducer from '../features/serviceLogs/serviceLogsSlice';
import {
  persistStore,
  persistReducer,
  FLUSH,
  REHYDRATE,
  PAUSE,
  PERSIST,
  PURGE,
  REGISTER,
} from 'redux-persist';
import storage from 'redux-persist/lib/storage';

const draftsPersistConfig = {
  key: 'drafts',
  storage,
};

const serviceLogsPersistConfig = {
  key: 'serviceLogs',
  storage,
};

const persistedDraftsReducer = persistReducer(draftsPersistConfig, draftsReducer);
const persistedServiceLogsReducer = persistReducer(
  serviceLogsPersistConfig,
  serviceLogsReducer
);

export const store = configureStore({
  reducer: {
    drafts: persistedDraftsReducer,
    serviceLogs: persistedServiceLogsReducer,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: {
        ignoredActions: [FLUSH, REHYDRATE, PAUSE, PERSIST, PURGE, REGISTER],
      },
    }),
});

export const persistor = persistStore(store);

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
