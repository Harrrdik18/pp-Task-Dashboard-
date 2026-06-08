import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  Box,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogContentText,
  DialogActions,
  Typography,
} from '@mui/material';
import useTaskStore from '../../store/useTaskStore';
import TaskForm from './TaskForm';
import type { Task } from '../../types/task';

export default function TaskDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { getTaskById, updateTask, deleteTask } = useTaskStore();
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);

  const task = getTaskById(id!);

  if (!task) {
    return (
      <Box sx={{ textAlign: 'center', mt: 8 }}>
        <Typography variant="h5" sx={{ color: 'text.primary' }}>
          Task not found
        </Typography>
        <Button
          onClick={() => navigate('/')}
          sx={{
            mt: 2,
            color: 'primary.main',
            fontFamily: '"Syne", sans-serif',
            '&:hover': { backgroundColor: 'transparent', color: 'primary.light' },
          }}
        >
          Go back to board
        </Button>
      </Box>
    );
  }

  const handleSave = (values: Omit<Task, 'id' | 'createdAt'>) => {
    updateTask(task.id, values);
    navigate('/');
  };

  const handleDelete = () => {
    deleteTask(task.id);
    setShowDeleteDialog(false);
    navigate('/');
  };

  return (
    <Box>
      <TaskForm
        initialValues={task}
        onSave={handleSave}
        onCancel={() => navigate('/')}
        saveLabel="Save"
      />

      <Box sx={{ maxWidth: 600, mx: 'auto', mt: 3 }}>
        <Button
          onClick={() => setShowDeleteDialog(true)}
          data-testid="delete-task-button"
          sx={{
            color: 'error.main',
            fontFamily: '"Syne", sans-serif',
            fontSize: '0.85rem',
            fontWeight: 600,
            '&:hover': {
              backgroundColor: 'rgba(212, 131, 131, 0.08)',
            },
          }}
        >
          Delete Task
        </Button>
      </Box>

      <Dialog
        open={showDeleteDialog}
        onClose={() => setShowDeleteDialog(false)}
        slotProps={{
          paper: {
            sx: {
              backgroundColor: 'background.paper',
              border: 1,
              borderColor: 'divider',
              borderRadius: 2,
            },
          },
        }}
      >
        <DialogTitle sx={{ fontFamily: '"Syne", sans-serif', color: 'text.primary', fontWeight: 600 }}>
          Delete Task
        </DialogTitle>
        <DialogContent>
          <DialogContentText sx={{ color: 'text.secondary', fontFamily: '"Syne", sans-serif' }}>
            Are you sure you want to delete "{task.title}"? This action cannot be
            undone.
          </DialogContentText>
        </DialogContent>
        <DialogActions sx={{ pb: 2, px: 2 }}>
          <Button
            onClick={() => setShowDeleteDialog(false)}
            sx={{
              color: 'text.secondary',
              fontFamily: '"Syne", sans-serif',
              '&:hover': { backgroundColor: 'action.hover' },
            }}
          >
            Cancel
          </Button>
          <Button
            onClick={handleDelete}
            variant="contained"
            data-testid="confirm-delete-button"
            sx={{
              backgroundColor: 'error.main',
              fontFamily: '"Syne", sans-serif',
              fontWeight: 600,
              '&:hover': {
                backgroundColor: '#c47070',
              },
            }}
          >
            Delete
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
