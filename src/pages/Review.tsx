import { Box, Typography, Paper, Button, List, ListItem, ListItemText, Divider } from '@mui/material';

export default function Review() {
  const handleApproveAll = () => {
    console.log('Approve all clicked');
  };

  const handleReproposeAll = () => {
    console.log('Repropose all clicked');
  };

  return (
    <Box>
      <Paper sx={{ p: 2, mb: 3 }}>
        <Typography variant="h4" gutterBottom>
          翌朝レビュー
        </Typography>
        <Typography variant="body2" color="text.secondary" gutterBottom>
          繰り越されたタスクを確認して、承認または再提案してください
        </Typography>
        <Box sx={{ display: 'flex', gap: 2, mt: 2 }}>
          <Button variant="contained" color="primary" onClick={handleApproveAll}>
            全て承認
          </Button>
          <Button variant="outlined" color="secondary" onClick={handleReproposeAll}>
            全て再提案
          </Button>
        </Box>
      </Paper>

      <Paper sx={{ p: 2 }}>
        <Typography variant="h6" gutterBottom>
          繰り越されたタスク
        </Typography>
        <Divider sx={{ mb: 2 }} />
        <List>
          <ListItem>
            <ListItemText
              primary="タスクがここに表示されます"
              secondary="配置先 / 開始時刻 / 所要時間"
            />
          </ListItem>
        </List>
      </Paper>
    </Box>
  );
}
