import { Box } from '@mui/material';

export function SkipLink({ targetId }: { targetId: string }) {
  return (
    <Box
      component="a"
      href={`#${targetId}`}
      onClick={(event) => {
        if (event.ctrlKey || event.metaKey || event.altKey || event.shiftKey) return;
        const target = document.getElementById(targetId);
        if (!target) return;
        event.preventDefault();
        target.focus({ preventScroll: true });
        window.scrollTo({ top: 0, behavior: 'instant' });
      }}
      sx={{
        position: 'fixed',
        top: 8,
        left: 8,
        zIndex: (theme) => theme.zIndex.tooltip + 1,
        clipPath: 'inset(50%)',
        '&:focus': { clipPath: 'none' },
        bgcolor: 'background.paper',
        color: 'text.primary',
        border: '2px solid currentColor',
        borderRadius: 1,
        px: 2,
        py: 1
      }}
    >
      Skip to content
    </Box>
  );
}
