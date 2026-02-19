import { useAppSelector, useAppDispatch } from '@/app/hooks';
import {
  selectVisibleDrafts,
  selectSavingStatus,
  selectCurrentDraft,
  deleteDraft,
  setCurrentDraft,
  clearAllDrafts,
} from '@/features/drafts';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableContainer from '@mui/material/TableContainer';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import Paper from '@mui/material/Paper';
import IconButton from '@mui/material/IconButton';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import DeleteIcon from '@mui/icons-material/Delete';
import AutorenewIcon from '@mui/icons-material/Autorenew';
import PlayArrowIcon from '@mui/icons-material/PlayArrow';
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
} from '@mui/material';
import DeleteSweepIcon from '@mui/icons-material/DeleteSweep';
import dayjs from 'dayjs';
import { useState } from 'react';

export const DraftsTable = () => {
  const drafts = useAppSelector(selectVisibleDrafts);
  const savingStatus = useAppSelector(selectSavingStatus);
  const currentDraft = useAppSelector(selectCurrentDraft);
  const [deleteConfirmOpen, setDeleteConfirmOpen] = useState<string | null>(null);
  const [clearConfirmOpen, setClearConfirmOpen] = useState(false);
  const dispatch = useAppDispatch();

  const handleDelete = (draftId: string) => {
    dispatch(deleteDraft(draftId));
    setDeleteConfirmOpen(null);
  };

  const handleClearAllDrafts = () => {
    dispatch(clearAllDrafts());
    setClearConfirmOpen(false);
  };

  if (!drafts.length) {
    return (
      <Box sx={{ p: 4, textAlign: 'center' }}>
        <Typography variant="body2" color="text.secondary">
          No drafts yet. Start typing in the form to create your first draft.
        </Typography>
      </Box>
    );
  }

  return (
    <>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', mb: 2 }}>
        <Box>
          <Typography variant="h6">Drafts</Typography>
          <Typography variant="body2" color="text.secondary">
            Autosaved as you type. Select a draft to continue editing.
          </Typography>
        </Box>
        {drafts.length > 0 && (
          <Button
            variant="outlined"
            color="error"
            size="small"
            startIcon={<DeleteSweepIcon />}
            onClick={() => setClearConfirmOpen(true)}
          >
            Clear All
          </Button>
        )}
      </Box>
      <TableContainer component={Paper} sx={{ maxHeight: 600 }}>
        <Table size="small" stickyHeader>
          <TableHead>
            <TableRow>
              <TableCell sx={{ width: 120, maxWidth: 120 }}>Status</TableCell>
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
                  width: 180,
                  maxWidth: 180,
                  display: 'none',
                  '@media (min-width:1700px)': { display: 'table-cell' },
                }}
              >
                Description
              </TableCell>
              <TableCell align="center" sx={{ width: 96, maxWidth: 96 }}>
                Actions
              </TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {drafts.map((draft) => {
              const isActive = draft.id === currentDraft?.id;
              const isSaving = isActive && savingStatus === 'saving';
              return (
                <TableRow
                  key={draft.id}
                  hover
                  sx={{
                    backgroundColor: isActive ? 'action.selected' : 'inherit',
                    '&:hover': {
                      backgroundColor: isActive ? 'action.selected' : 'action.hover',
                    },
                  }}
                >
                  <TableCell sx={{ width: 120, maxWidth: 120 }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.25 }}>
                      <Box sx={{ width: 18, display: 'flex', justifyContent: 'center' }}>
                        {isSaving ? (
                          <AutorenewIcon
                            fontSize="small"
                            color="action"
                            sx={{
                              animation: 'spin 1s linear infinite',
                              '@keyframes spin': {
                                '0%': { transform: 'rotate(0deg)' },
                                '100%': { transform: 'rotate(360deg)' },
                              },
                            }}
                          />
                        ) : draft.isSaved ? (
                          <CheckCircleIcon fontSize="small" color="success" />
                        ) : (
                          <Box sx={{ width: 18 }} />
                        )}
                      </Box>
                      {isActive && (
                        <Chip
                          label="Active"
                          size="small"
                          color="primary"
                          variant="outlined"
                          sx={{ height: 20, '& .MuiChip-label': { px: 0.75 } }}
                        />
                      )}
                    </Box>
                  </TableCell>
                  <TableCell>{draft.data.providerId || '-'}</TableCell>
                  <TableCell>{draft.data.serviceOrder || '-'}</TableCell>
                  <TableCell>{draft.data.carId || '-'}</TableCell>
                  <TableCell>{draft.data.odometer ?? '-'}</TableCell>
                  <TableCell>{draft.data.engineHours ?? '-'}</TableCell>
                  <TableCell>
                    {draft.data.startDate
                      ? dayjs(draft.data.startDate).format('MM/DD/YYYY')
                      : '-'}
                  </TableCell>
                  <TableCell>
                    {draft.data.endDate ? dayjs(draft.data.endDate).format('MM/DD/YYYY') : '-'}
                  </TableCell>
                  <TableCell>
                    {draft.data.type ? (
                      <Chip
                        label={draft.data.type}
                        size="small"
                        color={
                          draft.data.type === 'emergency'
                            ? 'error'
                            : draft.data.type === 'unplanned'
                              ? 'warning'
                              : 'primary'
                        }
                      />
                    ) : (
                      '-'
                    )}
                  </TableCell>
                  <TableCell
                    title={draft.data.serviceDescription || ''}
                    sx={{
                      width: 180,
                      maxWidth: 180,
                      whiteSpace: 'nowrap',
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                      display: 'none',
                      '@media (min-width:1700px)': { display: 'table-cell' },
                    }}
                  >
                    {draft.data.serviceDescription || '-'}
                  </TableCell>
                  <TableCell align="center" sx={{ width: 96, maxWidth: 96 }}>
                    <Box sx={{ display: 'inline-flex', gap: 0.5, alignItems: 'center' }}>
                      <IconButton
                        size="small"
                        onClick={() => dispatch(setCurrentDraft(draft.id))}
                        color={isActive ? 'primary' : 'default'}
                        aria-label="Select draft"
                      >
                        <PlayArrowIcon fontSize="small" />
                      </IconButton>
                      <IconButton
                        size="small"
                        onClick={() => setDeleteConfirmOpen(draft.id)}
                        color="error"
                        aria-label="Delete draft"
                      >
                        <DeleteIcon />
                      </IconButton>
                    </Box>
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </TableContainer>

      <Dialog open={deleteConfirmOpen !== null} onClose={() => setDeleteConfirmOpen(null)}>
        <DialogTitle>Delete Draft</DialogTitle>
        <DialogContent>
          <DialogContentText>
            Are you sure you want to delete this draft? This action cannot be undone.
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

      <Dialog open={clearConfirmOpen} onClose={() => setClearConfirmOpen(false)}>
        <DialogTitle>Clear All Drafts</DialogTitle>
        <DialogContent>
          <DialogContentText>
            Are you sure you want to delete all drafts? This action cannot be undone.
          </DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setClearConfirmOpen(false)}>Cancel</Button>
          <Button onClick={handleClearAllDrafts} color="error" variant="contained">
            Clear All
          </Button>
        </DialogActions>
      </Dialog>
    </>
  );
};
