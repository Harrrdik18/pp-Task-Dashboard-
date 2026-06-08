import { useState, useMemo } from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { ThemeProvider, createTheme, CssBaseline } from '@mui/material';
import { ThemeModeContext } from './context/ThemeModeContext';
import AppLayout from './components/Layout/AppLayout';
import BoardView from './components/Board/BoardView';
import TaskDetail from './components/Task/TaskDetail';
import CreateTask from './components/Task/CreateTask';

function buildTheme(mode: 'light' | 'dark') {
  return createTheme({
    palette: {
      mode,
      primary: {
        main: '#6366f1',
        light: '#818cf8',
        dark: '#4f46e5',
      },
      ...(mode === 'dark'
        ? {
            background: { default: '#0f0f11', paper: '#1a1a1f' },
            text: { primary: '#e8e8ed', secondary: '#8b8b95' },
            divider: '#2a2a30',
            error: { main: '#d48383' },
          }
        : {
            background: { default: '#f7f7fa', paper: '#ffffff' },
            text: { primary: '#141416', secondary: '#6b6b76' },
            divider: '#e6e6ec',
            error: { main: '#d48383' },
          }),
    },
    typography: {
      fontFamily: '"Syne", "Inter", "Roboto", "Helvetica", "Arial", sans-serif',
      h5: { fontFamily: '"Syne", sans-serif', fontWeight: 700 },
      h6: { fontFamily: '"Syne", sans-serif', fontWeight: 600 },
      subtitle2: { fontFamily: '"Syne", sans-serif', fontWeight: 600 },
      body2: { fontFamily: '"JetBrains Mono", monospace' },
      caption: { fontFamily: '"JetBrains Mono", monospace' },
    },
    shape: { borderRadius: 10 },
    components: {
      MuiCard: {
        styleOverrides: {
          root: {
            backgroundImage: 'none',
            border: `1px solid ${mode === 'dark' ? '#2a2a30' : '#e6e6ec'}`,
          },
        },
      },
      MuiPaper: {
        styleOverrides: { root: { backgroundImage: 'none' } },
      },
      MuiButton: {
        styleOverrides: {
          root: { textTransform: 'none', fontWeight: 600, borderRadius: 8 },
        },
      },
      MuiTextField: {
        styleOverrides: {
          root: {
            '& .MuiOutlinedInput-root': {
              '& fieldset': { borderColor: mode === 'dark' ? '#2a2a30' : '#e6e6ec' },
              '&:hover fieldset': { borderColor: mode === 'dark' ? '#3a3a45' : '#d0d0d8' },
              '&.Mui-focused fieldset': { borderColor: '#6366f1' },
            },
          },
        },
      },
      MuiSelect: {
        styleOverrides: {
          root: {
            '& .MuiOutlinedInput-notchedOutline': {
              borderColor: mode === 'dark' ? '#2a2a30' : '#e6e6ec',
            },
            '&:hover .MuiOutlinedInput-notchedOutline': {
              borderColor: mode === 'dark' ? '#3a3a45' : '#d0d0d8',
            },
            '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
              borderColor: '#6366f1',
            },
          },
          icon: { color: mode === 'dark' ? '#8b8b95' : '#6b6b76' },
        },
      },
      MuiInputLabel: {
        styleOverrides: {
          root: {
            '&.Mui-focused': { color: '#6366f1' },
          },
        },
      },
      MuiMenuItem: {
        styleOverrides: {
          root: {
            '&:hover': { backgroundColor: mode === 'dark' ? '#22222a' : '#f0f0f4' },
            '&.Mui-selected': {
              backgroundColor: 'rgba(99, 102, 241, 0.12)',
              '&:hover': { backgroundColor: 'rgba(99, 102, 241, 0.18)' },
            },
          },
        },
      },
      MuiDialog: {
        styleOverrides: {
          paper: {
            backgroundImage: 'none',
            backgroundColor: mode === 'dark' ? '#1a1a1f' : '#ffffff',
            border: `1px solid ${mode === 'dark' ? '#2a2a30' : '#e6e6ec'}`,
          },
        },
      },
    },
  });
}

export default function App() {
  const [mode, setMode] = useState<'light' | 'dark'>('dark');
  const theme = useMemo(() => buildTheme(mode), [mode]);

  const toggle = () => setMode((m) => (m === 'dark' ? 'light' : 'dark'));

  return (
    <ThemeModeContext.Provider value={{ mode, toggle }}>
      <ThemeProvider theme={theme}>
        <CssBaseline />
        <BrowserRouter>
          <Routes>
            <Route element={<AppLayout />}>
              <Route path="/" element={<BoardView />} />
              <Route path="/task/:id" element={<TaskDetail />} />
              <Route path="/create" element={<CreateTask />} />
            </Route>
          </Routes>
        </BrowserRouter>
      </ThemeProvider>
    </ThemeModeContext.Provider>
  );
}
