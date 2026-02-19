import { useAppSelector, useAppDispatch } from '@/app/hooks';
import { selectServiceLogs, updateServiceLog, deleteServiceLog } from '@/features/serviceLogs';
import type { ServiceLog, ServiceLogFormValues, ServiceType } from '@/features/serviceLogs';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableContainer from '@mui/material/TableContainer';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import Paper from '@mui/material/Paper';
import IconButton from '@mui/material/IconButton';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import {
  Chip,
  Typography,
  Box,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogContentText,
  DialogActions,
  Button,
  TextField,
  MenuItem,
  Stack,
} from '@mui/material';
import dayjs from 'dayjs';
import { useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import { validationSchema } from '@/features/serviceLogForm';

const serviceTypes: ServiceType[] = ['planned', 'unplanned', 'emergency'];

export const ServiceLogsTable = () => {
  const logs = useAppSelector(selectServiceLogs);
  const dispatch = useAppDispatch();
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [editingLog, setEditingLog] = useState<ServiceLog | null>(null);
  const [deleteConfirmOpen, setDeleteConfirmOpen] = useState<string | null>(null);
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState<ServiceType | 'all'>('all');
  const [startFrom, setStartFrom] = useState('');
  const [startTo, setStartTo] = useState('');

  const { control, handleSubmit, reset } = useForm<ServiceLogFormValues>({
    resolver: yupResolver(validationSchema),
    defaultValues: {
      providerId: '',
      serviceOrder: '',
      carId: '',
      odometer: 0,
      engineHours: 0,
      startDate: dayjs().format('YYYY-MM-DD'),
      endDate: dayjs().add(1, 'day').format('YYYY-MM-DD'),
      type: 'planned',
      serviceDescription: '',
    },
  });

  const handleEditClick = (log: ServiceLog) => {
    setEditingLog(log);
    reset({
      providerId: log.providerId,
      serviceOrder: log.serviceOrder,
      carId: log.carId,
      odometer: log.odometer,
      engineHours: log.engineHours,
      startDate: log.startDate,
      endDate: log.endDate,
      type: log.type,
      serviceDescription: log.serviceDescription,
    });
    setEditDialogOpen(true);
  };

  const handleEditSubmit = (data: ServiceLogFormValues) => {
    if (editingLog) {
      dispatch(updateServiceLog({ id: editingLog.id, data }));
      setEditDialogOpen(false);
      setEditingLog(null);
    }
  };

  const handleDelete = (logId: string) => {
    dispatch(deleteServiceLog(logId));
    setDeleteConfirmOpen(null);
  };

  const searchLower = search.trim().toLowerCase();

  const filteredLogs = logs.filter((log) => {
    const matchesSearch =
      !searchLower ||
      [log.providerId, log.serviceOrder, log.carId, log.serviceDescription]
        .filter(Boolean)
        .some((field) => field.toLowerCase().includes(searchLower));

    const matchesType = typeFilter === 'all' || log.type === typeFilter;

    const start = dayjs(log.startDate);
    if (startFrom && start.isBefore(dayjs(startFrom), 'day')) return false;
    if (startTo && start.isAfter(dayjs(startTo), 'day')) return false;

    return matchesSearch && matchesType;
  });

  if (!logs.length) {
    return (
      <Box sx={{ p: 2, textAlign: 'center' }}>
        <Typography variant="body2" color="text.secondary">
          No service logs yet
        </Typography>
      </Box>
    );
  }

  return (
    <>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
        <Box>
          <Typography variant="h6">Service logs</Typography>
          <Typography variant="body2" color="text.secondary">
            Search and filter your created service logs.
          </Typography>
        </Box>
      </Box>

      <Stack
        direction={{ xs: 'column', md: 'row' }}
        spacing={2}
        sx={{ mb: 3, mt: 2, alignItems: { md: 'flex-end' } }}
      >
        <TextField
          label="Search (provider, order, car, description)"
          size="small"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          sx={{ minWidth: { xs: '100%', md: 260 } }}
        />

        <TextField
          label="Start date from"
          type="date"
          size="small"
          InputLabelProps={{ shrink: true }}
          value={startFrom}
          onChange={(e) => setStartFrom(e.target.value)}
        />

        <TextField
          label="Start date to"
          type="date"
          size="small"
          InputLabelProps={{ shrink: true }}
          value={startTo}
          onChange={(e) => setStartTo(e.target.value)}
        />

        <TextField
          select
          label="Type"
          size="small"
          value={typeFilter}
          onChange={(e) => setTypeFilter(e.target.value as ServiceType | 'all')}
          sx={{ minWidth: { xs: '100%', md: 160 } }}
        >
          <MenuItem value="all">All types</MenuItem>
          {serviceTypes.map((type) => (
            <MenuItem key={type} value={type}>
              {type.charAt(0).toUpperCase() + type.slice(1)}
            </MenuItem>
          ))}
        </TextField>
      </Stack>
      <TableContainer component={Paper} sx={{ maxHeight: 400 }}>
        <Table size="small" stickyHeader>
          <TableHead>
            <TableRow>
              <TableCell>Provider</TableCell>
              <TableCell>Service Order</TableCell>
              <TableCell>Car</TableCell>
              <TableCell>Odometer</TableCell>
              <TableCell>Engine Hours</TableCell>
              <TableCell>Start Date</TableCell>
              <TableCell>End Date</TableCell>
              <TableCell>Type</TableCell>
              <TableCell
                sx={{
                  width: 260,
                  maxWidth: 260,
                }}
              >
                Description
              </TableCell>
              <TableCell>Actions</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {filteredLogs.length === 0 ? (
              <TableRow>
                <TableCell colSpan={10} sx={{ py: 4 }}>
                  <Typography variant="body2" color="text.secondary" align="center">
                    No service logs match current filters.
                  </Typography>
                </TableCell>
              </TableRow>
            ) : (
              filteredLogs.map((log) => (
                <TableRow key={log.id} hover>
                  <TableCell>{log.providerId}</TableCell>
                  <TableCell>{log.serviceOrder}</TableCell>
                  <TableCell>{log.carId}</TableCell>
                  <TableCell>{log.odometer}</TableCell>
                  <TableCell>{log.engineHours}</TableCell>
                  <TableCell>{dayjs(log.startDate).format('MM/DD/YYYY')}</TableCell>
                  <TableCell>{dayjs(log.endDate).format('MM/DD/YYYY')}</TableCell>
                  <TableCell>
                    <Chip
                      label={log.type}
                      size="small"
                      color={
                        log.type === 'emergency'
                          ? 'error'
                          : log.type === 'unplanned'
                            ? 'warning'
                            : 'primary'
                      }
                    />
                  </TableCell>
                  <TableCell
                    title={log.serviceDescription}
                    sx={{
                      width: 260,
                      maxWidth: 260,
                      whiteSpace: 'nowrap',
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                    }}
                  >
                    {log.serviceDescription}
                  </TableCell>
                  <TableCell>
                    <IconButton size="small" onClick={() => handleEditClick(log)}>
                      <EditIcon />
                    </IconButton>
                    <IconButton
                      size="small"
                      onClick={() => setDeleteConfirmOpen(log.id)}
                      color="error"
                    >
                      <DeleteIcon />
                    </IconButton>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </TableContainer>

      <Dialog
        open={editDialogOpen}
        onClose={() => setEditDialogOpen(false)}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle>Edit Service Log</DialogTitle>
        <form onSubmit={handleSubmit(handleEditSubmit)}>
          <DialogContent>
            <Stack spacing={2}>
              <Controller
                name="providerId"
                control={control}
                render={({ field, fieldState }) => (
                  <TextField
                    label="Provider ID"
                    fullWidth
                    {...field}
                    error={!!fieldState.error}
                    helperText={fieldState.error?.message}
                  />
                )}
              />
              <Controller
                name="serviceOrder"
                control={control}
                render={({ field, fieldState }) => (
                  <TextField
                    label="Service Order"
                    fullWidth
                    {...field}
                    error={!!fieldState.error}
                    helperText={fieldState.error?.message}
                  />
                )}
              />
              <Controller
                name="carId"
                control={control}
                render={({ field, fieldState }) => (
                  <TextField
                    label="Car ID"
                    fullWidth
                    {...field}
                    error={!!fieldState.error}
                    helperText={fieldState.error?.message}
                  />
                )}
              />
              <Controller
                name="odometer"
                control={control}
                render={({ field, fieldState }) => (
                  <TextField
                    label="Odometer (mi)"
                    type="number"
                    fullWidth
                    {...field}
                    error={!!fieldState.error}
                    helperText={fieldState.error?.message}
                  />
                )}
              />
              <Controller
                name="engineHours"
                control={control}
                render={({ field, fieldState }) => (
                  <TextField
                    label="Engine Hours"
                    type="number"
                    fullWidth
                    {...field}
                    error={!!fieldState.error}
                    helperText={fieldState.error?.message}
                  />
                )}
              />
              <Controller
                name="startDate"
                control={control}
                render={({ field, fieldState }) => (
                  <TextField
                    label="Start Date"
                    type="date"
                    fullWidth
                    InputLabelProps={{ shrink: true }}
                    {...field}
                    error={!!fieldState.error}
                    helperText={fieldState.error?.message}
                  />
                )}
              />
              <Controller
                name="endDate"
                control={control}
                render={({ field, fieldState }) => (
                  <TextField
                    label="End Date"
                    type="date"
                    fullWidth
                    InputLabelProps={{ shrink: true }}
                    {...field}
                    error={!!fieldState.error}
                    helperText={fieldState.error?.message}
                  />
                )}
              />
              <Controller
                name="type"
                control={control}
                render={({ field, fieldState }) => (
                  <TextField
                    select
                    label="Service Type"
                    fullWidth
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
                control={control}
                render={({ field, fieldState }) => (
                  <TextField
                    label="Service Description"
                    multiline
                    rows={3}
                    fullWidth
                    {...field}
                    error={!!fieldState.error}
                    helperText={fieldState.error?.message}
                  />
                )}
              />
            </Stack>
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setEditDialogOpen(false)}>Cancel</Button>
            <Button type="submit" variant="contained">
              Save
            </Button>
          </DialogActions>
        </form>
      </Dialog>

      <Dialog open={deleteConfirmOpen !== null} onClose={() => setDeleteConfirmOpen(null)}>
        <DialogTitle>Delete Service Log</DialogTitle>
        <DialogContent>
          <DialogContentText>
            Are you sure you want to delete this service log? This action cannot be undone.
          </DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDeleteConfirmOpen(null)}>Cancel</Button>
          <Button
            onClick={() => deleteConfirmOpen && handleDelete(deleteConfirmOpen)}
            color="error"
            variant="contained"
          >
            Delete
          </Button>
        </DialogActions>
      </Dialog>
    </>
  );
};
