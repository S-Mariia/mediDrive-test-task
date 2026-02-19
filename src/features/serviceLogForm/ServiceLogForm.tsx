import { useAutosave, validationSchema } from '@/features/serviceLogForm';
import { useAppDispatch, useAppSelector } from '@/app/hooks';
import {
  createDraft,
  createInitialDraft,
  deleteDraft,
  selectCurrentDraft,
  selectSavingStatus,
} from '@/features/drafts';
import { createServiceLog } from '@/features/serviceLogs';
import { Controller, FormProvider, useForm } from 'react-hook-form';
import type { ServiceLogFormValues, ServiceType } from '@/features/serviceLogs';
import { yupResolver } from '@hookform/resolvers/yup';
import { useEffect } from 'react';
import TextField from '@mui/material/TextField';
import { Button, MenuItem, Stack, Typography, Box } from '@mui/material';
import dayjs from 'dayjs';
import { useWatch } from 'react-hook-form';

const serviceTypes: ServiceType[] = ['planned', 'unplanned', 'emergency'];

export const ServiceLogForm = () => {
  const currentDraft = useAppSelector(selectCurrentDraft);
  const savingStatus = useAppSelector(selectSavingStatus);

  const dispatch = useAppDispatch();

  const getDefaultValues = (): Partial<ServiceLogFormValues> => ({
    providerId: '',
    serviceOrder: '',
    carId: '',
    odometer: undefined,
    engineHours: undefined,
    startDate: dayjs().format('YYYY-MM-DD'),
    endDate: dayjs().add(1, 'day').format('YYYY-MM-DD'),
    type: 'planned',
    serviceDescription: '',
  });

  const methods = useForm<ServiceLogFormValues>({
    resolver: yupResolver(validationSchema),
    defaultValues: getDefaultValues(),
    mode: 'onChange',
  });

  const { reset, handleSubmit } = methods;

  useEffect(() => {
    if (!currentDraft) {
      dispatch(createInitialDraft());
    }
  }, [currentDraft, dispatch]);

  useEffect(() => {
    if (currentDraft) {
      const draftData = currentDraft.data;
      reset({
        ...getDefaultValues(),
        ...draftData,
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentDraft?.id]);

  const startDate = useWatch({ control: methods.control, name: 'startDate' });

  useEffect(() => {
    if (!startDate) return;
    const newEndDate = dayjs(startDate).add(1, 'day').format('YYYY-MM-DD');
    if (methods.getValues('endDate') !== newEndDate) {
      methods.setValue('endDate', newEndDate, { shouldValidate: true, shouldDirty: true });
    }
  }, [startDate, methods]);

  useAutosave(methods);

  const onSubmit = (data: ServiceLogFormValues) => {
    dispatch(createServiceLog(data));
    if (currentDraft?.id) {
      dispatch(deleteDraft(currentDraft.id));
    }
    // After creating a log we prepare a fresh implicit draft:
    // it will appear in the table only after the user starts typing.
    dispatch(createInitialDraft());
    reset(getDefaultValues());
  };

  const handleCreateDraft = () => {
    dispatch(createDraft());
    reset(getDefaultValues());
  };

  return (
    <FormProvider {...methods}>
      <form onSubmit={handleSubmit(onSubmit)}>
        <Stack spacing={2}>
          <Box
            sx={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
            }}
          >
            <Box>
              <Typography variant="h6">Create service log</Typography>
              <Typography variant="body2" color="text.secondary">
                Draft is saved automatically while you type.
              </Typography>
            </Box>
            <Box sx={{ minWidth: 100, textAlign: 'right' }}>
              <Typography
                variant="body2"
                color={savingStatus === 'saved' ? 'success.main' : 'text.secondary'}
              >
                {savingStatus === 'saving' && 'Saving...'}
                {savingStatus === 'saved' && '✓ Draft saved'}
              </Typography>
            </Box>
          </Box>
          <Controller
            name="providerId"
            control={methods.control}
            render={({ field, fieldState }) => (
              <TextField
                label="Provider ID"
                {...field}
                error={!!fieldState.error}
                helperText={fieldState.error?.message}
              />
            )}
          />
          <Controller
            name="serviceOrder"
            control={methods.control}
            render={({ field, fieldState }) => (
              <TextField
                label="Service Order"
                {...field}
                error={!!fieldState.error}
                helperText={fieldState.error?.message}
              />
            )}
          />
          <Controller
            name="carId"
            control={methods.control}
            render={({ field, fieldState }) => (
              <TextField
                label="Car ID"
                {...field}
                error={!!fieldState.error}
                helperText={fieldState.error?.message}
              />
            )}
          />
          <Controller
            name="odometer"
            control={methods.control}
            render={({ field, fieldState }) => (
              <TextField
                label="Odometer (mi)"
                type="number"
                {...field}
                value={field.value ?? ''}
                onChange={(e) => {
                  const value = e.target.value;
                  field.onChange(value === '' ? undefined : Number(value));
                }}
                error={!!fieldState.error}
                helperText={fieldState.error?.message}
              />
            )}
          />
          <Controller
            name="engineHours"
            control={methods.control}
            render={({ field, fieldState }) => (
              <TextField
                label="Engine Hours"
                type="number"
                {...field}
                value={field.value ?? ''}
                onChange={(e) => {
                  const value = e.target.value;
                  field.onChange(value === '' ? undefined : Number(value));
                }}
                error={!!fieldState.error}
                helperText={fieldState.error?.message}
              />
            )}
          />
          <Controller
            name="startDate"
            control={methods.control}
            render={({ field, fieldState }) => (
              <TextField
                label="Start Date"
                type="date"
                InputLabelProps={{ shrink: true }}
                {...field}
                error={!!fieldState.error}
                helperText={fieldState.error?.message}
              />
            )}
          />
          <Controller
            name="endDate"
            control={methods.control}
            render={({ field, fieldState }) => (
              <TextField
                label="End Date"
                type="date"
                InputLabelProps={{ shrink: true }}
                {...field}
                error={!!fieldState.error}
                helperText={fieldState.error?.message}
              />
            )}
          />
          <Controller
            name="type"
            control={methods.control}
            render={({ field, fieldState }) => (
              <TextField
                select
                label="Service Type"
                {...field}
                error={!!fieldState.error}
                helperText={fieldState.error?.message}
              >
                {serviceTypes.map((type) => (
                  <MenuItem key={type} value={type}>
                    {type.charAt(0).toUpperCase() + type.slice(1)}
                  </MenuItem>
                ))}
              </TextField>
            )}
          />
          <Controller
            name="serviceDescription"
            control={methods.control}
            render={({ field, fieldState }) => (
              <TextField
                label="Service Description"
                multiline
                rows={4}
                {...field}
                error={!!fieldState.error}
                helperText={fieldState.error?.message}
              />
            )}
          />
          <Stack direction="row" spacing={2} sx={{ mt: 2 }}>
            <Button variant="outlined" onClick={handleCreateDraft}>
              Create Draft
            </Button>
            <Button type="submit" variant="contained" color="primary" sx={{ ml: 'auto' }}>
              Create Service Log
            </Button>
          </Stack>
        </Stack>
      </form>
    </FormProvider>
  );
};
