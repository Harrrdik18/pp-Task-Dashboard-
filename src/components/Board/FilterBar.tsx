import { Box, FormControl, InputLabel, Select, MenuItem, Button } from '@mui/material';
import useTaskStore from '../../store/useTaskStore';
import type { Priority } from '../../types/task';
import { PRIORITY_VALUES } from '../../types/task';

export default function FilterBar() {
  const {
    filterPriority,
    filterAssignee,
    setFilterPriority,
    setFilterAssignee,
    assignees,
  } = useTaskStore();

  const handleReset = () => {
    setFilterPriority('All');
    setFilterAssignee('All');
  };

  return (
    <Box
      sx={{
        display: 'flex',
        gap: 2,
        alignItems: 'center',
        flexWrap: 'wrap',
        mb: 3,
      }}
    >
      <FormControl size="small" sx={{ minWidth: 140 }}>
        <InputLabel
          id="filter-priority-label"
          sx={{ fontFamily: '"Syne", sans-serif', color: 'text.secondary' }}
        >
          Priority
        </InputLabel>
        <Select
          labelId="filter-priority-label"
          value={filterPriority}
          label="Priority"
          onChange={(e) => setFilterPriority(e.target.value as Priority | 'All')}
          sx={{
            fontFamily: '"JetBrains Mono", monospace',
            fontSize: '0.8rem',
            color: 'text.primary',
          }}
        >
          <MenuItem value="All" sx={{ fontFamily: '"Syne", sans-serif' }}>All</MenuItem>
          {PRIORITY_VALUES.map((p) => (
            <MenuItem key={p} value={p} sx={{ fontFamily: '"JetBrains Mono", monospace' }}>
              {p}
            </MenuItem>
          ))}
        </Select>
      </FormControl>

      <FormControl size="small" sx={{ minWidth: 140 }}>
        <InputLabel
          id="filter-assignee-label"
          sx={{ fontFamily: '"Syne", sans-serif', color: 'text.secondary' }}
        >
          Assignee
        </InputLabel>
        <Select
          labelId="filter-assignee-label"
          value={filterAssignee}
          label="Assignee"
          onChange={(e) => setFilterAssignee(e.target.value)}
          sx={{
            fontFamily: '"JetBrains Mono", monospace',
            fontSize: '0.8rem',
            color: 'text.primary',
          }}
        >
          <MenuItem value="All" sx={{ fontFamily: '"Syne", sans-serif' }}>All</MenuItem>
          {assignees.map((a) => (
            <MenuItem key={a} value={a} sx={{ fontFamily: '"JetBrains Mono", monospace' }}>
              {a}
            </MenuItem>
          ))}
        </Select>
      </FormControl>

      {(filterPriority !== 'All' || filterAssignee !== 'All') && (
        <Button
          size="small"
          onClick={handleReset}
          sx={{
            color: 'text.secondary',
            fontFamily: '"Syne", sans-serif',
            fontSize: '0.8rem',
            '&:hover': { color: 'text.primary', backgroundColor: 'transparent' },
          }}
        >
          Clear Filters
        </Button>
      )}
    </Box>
  );
}
