import { useEffect, useState } from 'react';
import { Box, Paper, Typography, CircularProgress } from '@mui/material';
import { calculateMetrics, MetricsSummary } from '../../lib/eventLogging';

export default function MetricsDashboard() {
  const [metrics, setMetrics] = useState<MetricsSummary | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadMetrics();
  }, []);

  const loadMetrics = async () => {
    try {
      setLoading(true);
      const summary = await calculateMetrics();
      setMetrics(summary);
    } catch (err) {
      console.error('Failed to load metrics:', err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', p: 3 }}>
        <CircularProgress />
      </Box>
    );
  }

  if (!metrics) {
    return (
      <Box sx={{ p: 3 }}>
        <Typography color="text.secondary">メトリクスを読み込めませんでした</Typography>
      </Box>
    );
  }

  return (
    <Box sx={{ p: 3 }}>
      <Typography variant="h5" gutterBottom>
        統計情報
      </Typography>

      <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 3 }}>
        <Box sx={{ flex: '1 1 300px', minWidth: '250px' }}>
          <Paper sx={{ p: 2 }}>
            <Typography variant="body2" color="text.secondary">
              作成されたタスク
            </Typography>
            <Typography variant="h4">{metrics.totalTasksCreated}</Typography>
          </Paper>
        </Box>

        <Box sx={{ flex: '1 1 300px', minWidth: '250px' }}>
          <Paper sx={{ p: 2 }}>
            <Typography variant="body2" color="text.secondary">
              完了したタスク
            </Typography>
            <Typography variant="h4">{metrics.totalTasksCompleted}</Typography>
          </Paper>
        </Box>

        <Box sx={{ flex: '1 1 300px', minWidth: '250px' }}>
          <Paper sx={{ p: 2 }}>
            <Typography variant="body2" color="text.secondary">
              完了率
            </Typography>
            <Typography variant="h4">{metrics.completionRate.toFixed(1)}%</Typography>
          </Paper>
        </Box>

        <Box sx={{ flex: '1 1 300px', minWidth: '250px' }}>
          <Paper sx={{ p: 2 }}>
            <Typography variant="body2" color="text.secondary">
              スヌーズされたタスク
            </Typography>
            <Typography variant="h4">{metrics.totalTasksSnoozed}</Typography>
          </Paper>
        </Box>

        <Box sx={{ flex: '1 1 300px', minWidth: '250px' }}>
          <Paper sx={{ p: 2 }}>
            <Typography variant="body2" color="text.secondary">
              キャンセルされたタスク
            </Typography>
            <Typography variant="h4">{metrics.totalTasksCanceled}</Typography>
          </Paper>
        </Box>

        <Box sx={{ flex: '1 1 300px', minWidth: '250px' }}>
          <Paper sx={{ p: 2 }}>
            <Typography variant="body2" color="text.secondary">
              繰り越されたタスク
            </Typography>
            <Typography variant="h4">{metrics.totalTasksDeferred}</Typography>
          </Paper>
        </Box>

        <Box sx={{ flex: '1 1 300px', minWidth: '250px' }}>
          <Paper sx={{ p: 2 }}>
            <Typography variant="body2" color="text.secondary">
              締切を守ったタスク
            </Typography>
            <Typography variant="h4">{metrics.deadlinesMet}</Typography>
          </Paper>
        </Box>

        <Box sx={{ flex: '1 1 300px', minWidth: '250px' }}>
          <Paper sx={{ p: 2 }}>
            <Typography variant="body2" color="text.secondary">
              締切を逃したタスク
            </Typography>
            <Typography variant="h4">{metrics.deadlinesMissed}</Typography>
          </Paper>
        </Box>

        <Box sx={{ flex: '1 1 300px', minWidth: '250px' }}>
          <Paper sx={{ p: 2 }}>
            <Typography variant="body2" color="text.secondary">
              締切遵守率
            </Typography>
            <Typography variant="h4">{metrics.deadlineComplianceRate.toFixed(1)}%</Typography>
          </Paper>
        </Box>
      </Box>
    </Box>
  );
}
