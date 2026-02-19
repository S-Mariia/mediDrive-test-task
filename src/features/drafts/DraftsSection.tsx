import { Box, Paper, Typography } from '@mui/material';
import { ServiceLogForm } from '@/features/serviceLogForm';
import { DraftsTable } from './DraftsTable';

export const DraftsSection = () => {
  return (
    <Box sx={{ width: '100%' }}>
      <Box sx={{ mb: 3 }}>
        <Typography variant="h5">Draft workspace</Typography>
        <Typography variant="body2" color="text.secondary">
          Manage drafts and create service logs when ready.
        </Typography>
      </Box>
      <Box
        sx={{
          display: 'flex',
          gap: 3,
          flexDirection: 'row',
          alignItems: 'flex-start',
          '@media (max-width:1600px)': {
            flexDirection: 'column',
          },
        }}
      >
        <Paper
          sx={{
            p: 3,
            flex: '0 0 32%',
            minWidth: 420,
            '@media (max-width:1600px)': {
              flex: '1 1 auto',
              width: '100%',
              minWidth: 'unset',
              maxWidth: 760,
              mx: 'auto',
            },
          }}
        >
          <ServiceLogForm />
        </Paper>

        <Paper
          sx={{
            p: 2,
            flex: '1 1 68%',
            minWidth: 0,
            '@media (max-width:1600px)': {
              flex: '1 1 auto',
              width: '100%',
            },
          }}
        >
          <DraftsTable />
        </Paper>
      </Box>
    </Box>
  );
};
