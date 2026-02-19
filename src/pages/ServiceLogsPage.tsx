import { Box, Paper } from '@mui/material';
import { DraftsSection } from '@/features/drafts';
import { ServiceLogsTable } from '@/features/serviceLogs';

export const ServiceLogsPage = () => {
  return (
    <Box
      sx={{
        minHeight: '100vh',
        backgroundColor: 'background.default',
        py: 4,
      }}
    >
      <Box sx={{ width: '100%', maxWidth: 1920, mx: 'auto', px: { xs: 2, sm: 3 } }}>
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
          <Box sx={{ mb: 1 }}>
            <Box component="h1" sx={{ fontSize: 28, fontWeight: 600, mb: 0.5 }}>
              Service maintenance logs
            </Box>
            <Box
              component="p"
              sx={{ m: 0, fontSize: 14, color: 'text.secondary', maxWidth: 720 }}
            >
              Track service history and work with drafts before committing changes to logs.
            </Box>
          </Box>
          <Paper sx={{ p: 2 }}>
            <ServiceLogsTable />
          </Paper>
          <DraftsSection />
        </Box>
      </Box>
    </Box>
  );
};
