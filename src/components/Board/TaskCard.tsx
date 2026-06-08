import {
  Card,
  CardContent,
  Typography,
  Box,
  Avatar,
  useTheme,
} from '@mui/material';
import type { Task, Priority } from '../../types/task';

const priorityStyles: Record<Priority, { bg: string; color: string }> = {
  Low: { bg: '#1e2328', color: '#7c8a9a' },
  Medium: { bg: '#2a2420', color: '#c4a882' },
  High: { bg: '#2a1e22', color: '#d48383' },
};

const priorityStylesLight: Record<Priority, { bg: string; color: string }> = {
  Low: { bg: '#eef1f5', color: '#5a6a7a' },
  Medium: { bg: '#f5efe8', color: '#a08860' },
  High: { bg: '#f5eaec', color: '#c47070' },
};

function getInitials(name: string): string {
  return name
    .split(' ')
    .map((n) => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);
}

interface TaskCardProps {
  task: Task;
  onClick: () => void;
  index?: number;
}

export default function TaskCard({ task, onClick, index = 0 }: TaskCardProps) {
  const theme = useTheme();
  const isDark = theme.palette.mode === 'dark';
  const ps = isDark ? priorityStyles[task.priority] : priorityStylesLight[task.priority];

  const dueDate = new Date(task.dueDate);
  const isOverdue = dueDate < new Date() && task.status !== 'Done';
  const formattedDate = dueDate.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
  });

  return (
    <Card
      onClick={onClick}
      sx={{
        cursor: 'pointer',
        mb: 1.5,
        backgroundColor: 'background.paper',
        borderRadius: 2,
        transition: 'transform 0.15s, box-shadow 0.15s, border-color 0.15s',
        animation: 'cardFadeIn 0.35s ease-out forwards',
        animationDelay: `${index * 0.05}s`,
        opacity: 0,
        '&:hover': {
          transform: 'translateY(-3px)',
          boxShadow: isDark
            ? '0 8px 32px rgba(0,0,0,0.4)'
            : '0 8px 32px rgba(0,0,0,0.08)',
          borderColor: isDark ? '#3a3a45' : '#d0d0d8',
        },
        '&:active': {
          transform: 'translateY(-1px)',
        },
      }}
    >
      <CardContent sx={{ p: 1.5, '&:last-child': { pb: 1.5 } }}>
        <Typography
          variant="subtitle2"
          sx={{
            fontSize: '0.85rem',
            color: 'text.primary',
            mb: 1.5,
            overflow: 'hidden',
            textOverflow: 'ellipsis',
            whiteSpace: 'nowrap',
          }}
        >
          {task.title}
        </Typography>

        <Box sx={{ display: 'flex', gap: 0.5, mb: 1.5 }}>
          <Box
            sx={{
              display: 'inline-flex',
              alignItems: 'center',
              px: 1,
              height: 22,
              borderRadius: 1,
              backgroundColor: ps.bg,
              color: ps.color,
              fontSize: '0.7rem',
              fontWeight: 500,
              fontFamily: '"JetBrains Mono", monospace',
              letterSpacing: '0.02em',
            }}
          >
            {task.priority}
          </Box>
        </Box>

        <Box
          sx={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
          }}
        >
          <Avatar
            sx={{
              width: 26,
              height: 26,
              fontSize: '0.65rem',
              fontWeight: 500,
              bgcolor: isDark ? '#2a2a35' : '#e6e6ec',
              color: isDark ? '#8b8b95' : '#6b6b76',
              fontFamily: '"JetBrains Mono", monospace',
            }}
          >
            {getInitials(task.assignee)}
          </Avatar>
          <Typography
            variant="caption"
            sx={{
              fontSize: '0.7rem',
              color: isOverdue ? 'error.main' : 'text.secondary',
              fontWeight: isOverdue ? 500 : 400,
            }}
          >
            {isOverdue ? `Overdue ${formattedDate}` : formattedDate}
          </Typography>
        </Box>
      </CardContent>
    </Card>
  );
}
