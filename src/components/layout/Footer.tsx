import { Box, Typography } from '@mui/material';

export default function Footer() {
  return (
    <Box sx={{ py: 2, px: 2, mt: 'auto', backgroundColor: '#f5f5f5', textAlign: 'center' }}>
      <Typography variant="body2" color="text.secondary">
        © 2025 Todo Auto - タスク自動配置アプリ
      </Typography>
    </Box>
  );
}
