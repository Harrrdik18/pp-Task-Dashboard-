import { useMemo } from 'react';
import { Box, Button, Typography, useTheme } from '@mui/material';
import { DragDropContext, type DropResult } from '@hello-pangea/dnd';
import { useNavigate } from 'react-router-dom';
import useTaskStore from '../../store/useTaskStore';
import { STATUS_VALUES, type Status } from '../../types/task';
import Column from './Column';
import FilterBar from './FilterBar';

export default function BoardView() {
  const navigate = useNavigate();
  const theme = useTheme();
  const isDark = theme.palette.mode === 'dark';
  const tasks = useTaskStore((s) => s.tasks);
  const filterPriority = useTaskStore((s) => s.filterPriority);
  const filterAssignee = useTaskStore((s) => s.filterAssignee);
  const moveTask = useTaskStore((s) => s.moveTask);

  const filteredTasks = useMemo(() => {
    return tasks.filter((task) => {
      if (filterPriority !== 'All' && task.priority !== filterPriority) return false;
      if (filterAssignee !== 'All' && task.assignee !== filterAssignee) return false;
      return true;
    });
  }, [tasks, filterPriority, filterAssignee]);

  const handleDragEnd = (result: DropResult) => {
    if (!result.destination) return;
    const { draggableId, destination } = result;
    const newStatus = destination.droppableId as Status;
    moveTask(draggableId, newStatus);
  };

  return (
    <Box>
      <Box
        sx={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          mb: 3,
          flexWrap: 'wrap',
          gap: 2,
        }}
      >
        <Typography variant="h5" sx={{ fontWeight: 700, color: 'text.primary' }}>
          Tasks
        </Typography>
        <Button
          variant="contained"
          onClick={() => navigate('/create')}
          data-testid="new-task-button"
          sx={{
            backgroundColor: 'primary.main',
            fontFamily: '"Syne", sans-serif',
            fontWeight: 600,
            fontSize: '0.85rem',
            px: 2.5,
            py: 0.8,
            '&:hover': {
              backgroundColor: 'primary.dark',
              boxShadow: isDark
                ? '0 0 24px rgba(99, 102, 241, 0.3)'
                : '0 0 20px rgba(99, 102, 241, 0.2)',
            },
          }}
        >
          + New Task
        </Button>
      </Box>

      <FilterBar />

      <DragDropContext onDragEnd={handleDragEnd}>
        <Box
          sx={{
            display: 'flex',
            gap: 2,
            flexDirection: { xs: 'column', md: 'row' },
            alignItems: { xs: 'stretch', md: 'flex-start' },
          }}
        >
          {STATUS_VALUES.map((status) => {
            const columnTasks = filteredTasks.filter(
              (t) => t.status === status
            );
            return (
              <Column
                key={status}
                status={status}
                tasks={columnTasks}
                count={columnTasks.length}
              />
            );
          })}
        </Box>
      </DragDropContext>
    </Box>
  );
}
