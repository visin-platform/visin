import { useState } from 'react';
import {
  AppBar,
  Box,
  Button,
  Container,
  Drawer,
  IconButton,
  Link,
  List,
  ListItem,
  ListItemButton,
  ListItemText,
  Toolbar,
  Typography
} from '@mui/material';
import { Menu as MenuIcon, Close } from '@mui/icons-material';
import GitHubIcon from './GitHubIcon';
import { GITHUB_URL } from '../config/content';
import { INK } from '../config/theme';

// Absolute, so they also work from the docs: on the landing page itself a
// link that differs only in its #fragment scrolls instead of reloading.
const LINKS = [
  { label: 'Product', href: '/about#product' },
  { label: 'Leaderboards', href: '/about#leaderboards' },
  { label: 'Docs', href: '/docs' },
  { label: 'Assistant', href: '/about#assistant' },
  { label: 'Self-hosting', href: '/about#open-source' }
];

const isCurrent = (href: string) => href === '/docs' && window.location.pathname.startsWith('/docs');

interface NavProps {
  appUrl: string;
}

export default function Nav({ appUrl }: NavProps) {
  const [open, setOpen] = useState(false);

  return (
    <AppBar
      position="sticky"
      elevation={0}
      sx={{ bgcolor: INK, color: '#fff', borderBottom: '1px solid rgba(255,255,255,0.08)' }}
    >
      <Container maxWidth="lg" disableGutters>
        <Toolbar sx={{ gap: 2, px: { xs: 2, sm: 3 } }}>
          <Box
            component="a"
            href="/about#top"
            sx={{ display: 'flex', alignItems: 'center', gap: 1.5, color: 'inherit', textDecoration: 'none' }}
          >
            <Box component="img" src="/logo.svg" alt="" sx={{ width: 30, height: 30 }} />
            <Typography variant="h6" sx={{ fontWeight: 700, letterSpacing: '-0.5px' }}>
              Visin
            </Typography>
          </Box>

          <Box sx={{ flexGrow: 1 }} />

          <Box component="nav" aria-label="Main" sx={{ display: { xs: 'none', md: 'flex' }, gap: 3, mr: 1 }}>
            {LINKS.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                aria-current={isCurrent(link.href) ? 'page' : undefined}
                underline="none"
                sx={{
                  color: 'rgba(255,255,255,0.72)',
                  '&[aria-current="page"]': { color: '#fff' },
                  fontSize: '0.925rem',
                  fontWeight: 500,
                  '&:hover': { color: '#fff' }
                }}
              >
                {link.label}
              </Link>
            ))}
          </Box>

          <IconButton
            component="a"
            href={GITHUB_URL}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Visin on GitHub"
            sx={{ color: 'rgba(255,255,255,0.72)', '&:hover': { color: '#fff' } }}
          >
            <GitHubIcon fontSize="small" />
          </IconButton>

          <Button
            href={appUrl}
            variant="contained"
            sx={{ display: { xs: 'none', sm: 'inline-flex' }, borderRadius: 2 }}
          >
            Explore
          </Button>

          <IconButton
            onClick={() => setOpen(true)}
            aria-label="Open menu"
            sx={{ display: { md: 'none' }, color: '#fff' }}
          >
            <MenuIcon />
          </IconButton>
        </Toolbar>
      </Container>

      <Drawer
        anchor="right"
        open={open}
        onClose={() => setOpen(false)}
        slotProps={{ paper: { sx: { bgcolor: INK, color: '#fff', width: 260 } } }}
      >
        <Box sx={{ display: 'flex', justifyContent: 'flex-end', p: 1 }}>
          <IconButton onClick={() => setOpen(false)} aria-label="Close menu" sx={{ color: '#fff' }}>
            <Close />
          </IconButton>
        </Box>
        <List>
          {LINKS.map((link) => (
            <ListItem key={link.href} disablePadding>
              <ListItemButton
                component="a"
                href={link.href}
                aria-current={isCurrent(link.href) ? 'page' : undefined}
                onClick={() => setOpen(false)}
              >
                <ListItemText primary={link.label} />
              </ListItemButton>
            </ListItem>
          ))}
          <ListItem disablePadding>
            <ListItemButton component="a" href={appUrl} onClick={() => setOpen(false)}>
              <ListItemText primary="Explore" slotProps={{ primary: { sx: { fontWeight: 700 } } }} />
            </ListItemButton>
          </ListItem>
        </List>
      </Drawer>
    </AppBar>
  );
}
