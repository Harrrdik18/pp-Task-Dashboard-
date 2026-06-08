import { Box, Paper, Typography, useTheme } from '@mui/material';
import { Droppable, Draggable } from '@hello-pangea/dnd';
import type { Status, Task } from '../../types/task';
import TaskCard from './TaskCard';
import { useNavigate } from 'react-router-dom';

interface ColumnProps {
  status: Status;
  tasks: Task[];
  count: number;
}

export default function Column({ status, tasks, count }: ColumnProps) {
  const navigate = useNavigate();
  const theme = useTheme();
  const isDark = theme.palette.mode === 'dark';

  return (
    <Paper
      elevation={0}
      sx={{
        flex: '1 1 0',
        minWidth: { xs: '100%', sm: 300 },
        backgroundColor: 'transparent',
        p: 1.5,
        border: 1,
        borderColor: isDark ? '#1e1e24' : '#e6e6ec',
        borderRadius: 2,
      }}
    >
      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          mb: 2,
          px: 0.5,
        }}
      >
        <Typography
          variant="h6"
          sx={{
            fontSize: '0.85rem',
            fontWeight: 600,
            color: 'text.secondary',
            letterSpacing: '0.02em',
          }}
        >
          {status}
        </Typography>
        <Box
          sx={{
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            px: 1,
            py: 0.3,
            borderRadius: 1,
            backgroundColor: isDark ? '#16161c' : '#f0f0f4',
            fontSize: '0.7rem',
            fontWeight: 400,
            color: 'text.secondary',
            fontFamily: '"JetBrains Mono", monospace',
            border: 1,
            borderColor: isDark ? '#1e1e24' : '#e6e6ec',
          }}
        >
          {count}
        </Box>
      </Box>

      <Droppable droppableId={status}>
        {(provided, snapshot) => (
          <Box
            ref={provided.innerRef}
            {...provided.droppableProps}
            sx={{
              minHeight: 200,
              backgroundColor: snapshot.isDraggingOver
                ? 'rgba(99, 102, 241, 0.04)'
                : 'transparent',
              borderRadius: 1.5,
              transition: 'background-color 0.2s',
              p: 0.5,
            }}
          >
            {tasks.map((task, i) => (
              <Draggable key={task.id} draggableId={task.id} index={i}>
                {(provided) => (
                  <div
                    ref={provided.innerRef}
                    {...provided.draggableProps}
                    {...provided.dragHandleProps}
                    data-testid={`task-card-${task.id}`}
                    onClick={() => navigate(`/task/${task.id}`)}
                  >
                    <TaskCard task={task} onClick={() => {}} index={i} />
                  </div>
                )}
              </Draggable>
            ))}
            {provided.placeholder}
          </Box>
        )}
      </Droppable>
    </Paper>
  );
}
