import { useState } from 'react';
import {
  Box,
  TextField,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Button,
  Typography,
} from '@mui/material';
import type { Task, Priority, Status } from '../../types/task';
import { PRIORITY_VALUES, STATUS_VALUES } from '../../types/task';

interface TaskFormProps {
  initialValues?: Task;
  onSave: (values: Omit<Task, 'id' | 'createdAt'>) => void;
  onCancel: () => void;
  saveLabel?: string;
}

interface FormErrors {
  title?: string;
  dueDate?: string;
}

const defaultValues = {
  title: '',
  description: '',
  priority: 'Medium' as Priority,
  assignee: '',
  dueDate: '',
  status: 'To Do' as Status,
};

export default function TaskForm({
  initialValues,
  onSave,
  onCancel,
  saveLabel = 'Save',
}: TaskFormProps) {
  const [values, setValues] = useState({
    title: initialValues?.title ?? defaultValues.title,
    description: initialValues?.description ?? defaultValues.description,
    priority: initialValues?.priority ?? defaultValues.priority,
    assignee: initialValues?.assignee ?? defaultValues.assignee,
    dueDate: initialValues?.dueDate
      ? initialValues.dueDate.slice(0, 10)
      : defaultValues.dueDate,
    status: initialValues?.status ?? defaultValues.status,
  });
  const [errors, setErrors] = useState<FormErrors>({});

  const validate = (): boolean => {
    const newErrors: FormErrors = {};
    if (!values.title.trim()) {
      newErrors.title = 'Title is required';
    }
    if (values.dueDate) {
      const due = new Date(values.dueDate);
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      if (due < today) {
        newErrors.dueDate = 'Due date cannot be in the past';
      }
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
    onSave({
      ...values,
      title: values.title.trim(),
      dueDate: values.dueDate
        ? new Date(values.dueDate).toISOString()
        : new Date().toISOString(),
    });
  };

  const handleChange =
    (field: string) =>
    (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
      setValues((prev) => ({ ...prev, [field]: e.target.value }));
      if (errors[field as keyof FormErrors]) {
        setErrors((prev) => ({ ...prev, [field]: undefined }));
      }
    };

  return (
    <Box
      component="form"
      onSubmit={handleSubmit}
      sx={{ maxWidth: 600, mx: 'auto' }}
    >
      <Typography variant="h5" sx={{ fontWeight: 700, mb: 3, color: 'text.primary' }}>
        {initialValues ? 'Edit Task' : 'Create Task'}
      </Typography>

      <TextField
        fullWidth
        label="Title *"
        value={values.title}
        onChange={handleChange('title')}
        error={!!errors.title}
        helperText={errors.title}
        sx={{ mb: 2 }}
        slotProps={{
          htmlInput: { 'data-testid': 'task-title-input' },
          inputLabel: { sx: { fontFamily: '"Syne", sans-serif' } },
        }}
      />

      <TextField
        fullWidth
        label="Description"
        value={values.description}
        onChange={handleChange('description')}
        multiline
        rows={4}
        sx={{ mb: 2 }}
        slotProps={{
          inputLabel: { sx: { fontFamily: '"Syne", sans-serif' } },
        }}
      />

      <FormControl fullWidth sx={{ mb: 2 }}>
        <InputLabel
          id="priority-label"
          sx={{ fontFamily: '"Syne", sans-serif', color: 'text.secondary' }}
        >
          Priority
        </InputLabel>
        <Select
          labelId="priority-label"
          value={values.priority}
          label="Priority"
          onChange={(e) =>
            setValues((prev) => ({ ...prev, priority: e.target.value as Priority }))
          }
          data-testid="task-priority-select"
          sx={{
            fontFamily: '"JetBrains Mono", monospace',
            color: 'text.primary',
          }}
        >
          {PRIORITY_VALUES.map((p) => (
            <MenuItem
              key={p}
              value={p}
              sx={{ fontFamily: '"JetBrains Mono", monospace' }}
            >
              {p}
            </MenuItem>
          ))}
        </Select>
      </FormControl>

      <TextField
        fullWidth
        label="Assignee"
        value={values.assignee}
        onChange={handleChange('assignee')}
        sx={{ mb: 2 }}
        slotProps={{
          inputLabel: { sx: { fontFamily: '"Syne", sans-serif' } },
        }}
      />

      <TextField
        fullWidth
        label="Due Date"
        type="date"
        value={values.dueDate}
        onChange={handleChange('dueDate')}
        error={!!errors.dueDate}
        helperText={errors.dueDate}
        slotProps={{
          inputLabel: { shrink: true, sx: { fontFamily: '"Syne", sans-serif' } },
          htmlInput: { 'data-testid': 'task-due-date-input' },
        }}
        sx={{ mb: 2 }}
      />

      <FormControl fullWidth sx={{ mb: 3 }}>
        <InputLabel
          id="status-label"
          sx={{ fontFamily: '"Syne", sans-serif', color: 'text.secondary' }}
        >
          Status
        </InputLabel>
        <Select
          labelId="status-label"
          value={values.status}
          label="Status"
          onChange={(e) =>
            setValues((prev) => ({ ...prev, status: e.target.value as Status }))
          }
          sx={{ fontFamily: '"Syne", sans-serif', color: 'text.primary' }}
        >
          {STATUS_VALUES.map((s) => (
            <MenuItem key={s} value={s} sx={{ fontFamily: '"Syne", sans-serif' }}>
              {s}
            </MenuItem>
          ))}
        </Select>
      </FormControl>

      <Box sx={{ display: 'flex', gap: 2 }}>
        <Button
          type="submit"
          variant="contained"
          data-testid="task-save-button"
          sx={{
            backgroundColor: 'primary.main',
            fontFamily: '"Syne", sans-serif',
            fontWeight: 600,
            px: 3,
            '&:hover': {
              backgroundColor: 'primary.dark',
            },
          }}
        >
          {saveLabel}
        </Button>
        <Button
          variant="outlined"
          onClick={onCancel}
          sx={{
            borderColor: 'divider',
            color: 'text.secondary',
            fontFamily: '"Syne", sans-serif',
            fontWeight: 600,
            '&:hover': {
              borderColor: 'text.secondary',
              backgroundColor: 'action.hover',
            },
          }}
        >
          Cancel
        </Button>
      </Box>
    </Box>
  );
}
