import { Outlet, useNavigate } from 'react-router-dom';
import { AppBar, Toolbar, Typography, Container, Box, IconButton } from '@mui/material';
import DarkModeIcon from '@mui/icons-material/DarkMode';
import LightModeIcon from '@mui/icons-material/LightMode';
import { useThemeMode } from '../../context/ThemeModeContext';

export default function AppLayout() {
  const navigate = useNavigate();
  const { mode, toggle } = useThemeMode();

  return (
    <Box
      sx={{
        minHeight: '100vh',
        display: 'flex',
        flexDirection: 'column',
        backgroundColor: 'background.default',
      }}
    >
      <AppBar
        position="static"
        elevation={0}
        sx={{
          backgroundColor: 'background.default',
          borderBottom: 1,
          borderColor: 'divider',
        }}
      >
        <Toolbar sx={{ justifyContent: 'space-between' }}>
          <Typography
            variant="h6"
            sx={{
              fontWeight: 700,
              cursor: 'pointer',
              color: 'text.primary',
              fontSize: '1rem',
              letterSpacing: '0.02em',
              '&:hover': { color: 'primary.main' },
            }}
            onClick={() => navigate('/')}
          >
            Task Board
          </Typography>
          <IconButton
            onClick={toggle}
            size="small"
            sx={{
              color: 'text.secondary',
              '&:hover': { color: 'text.primary' },
            }}
            aria-label="Toggle theme"
          >
            {mode === 'dark' ? <LightModeIcon fontSize="small" /> : <DarkModeIcon fontSize="small" />}
          </IconButton>
        </Toolbar>
      </AppBar>
      <Container
        maxWidth="lg"
        sx={{
          mt: 4,
          mb: 4,
          flex: 1,
          '&.MuiContainer-maxWidthLg': { maxWidth: 1280 },
        }}
      >
        <Outlet />
      </Container>
    </Box>
  );
}
