import { useEffect, useState } from 'react';
import { Box, Typography, Button, Alert, Paper, Divider, IconButton, Snackbar } from '@mui/material';
import { Add as AddIcon, Refresh as RefreshIcon, Settings as SettingsIcon } from '@mui/icons-material';
import { useAppStore } from '../store/appStore';
import { initTokenClient, requestAccessToken } from '../lib/googleAuth';
import { getOrCreateTodoAutoCalendar } from '../lib/googleCalendar';
import { getDB } from '../lib/db';
import { getUserPref } from '../lib/userPrefs';
import { createTask, updateTask } from '../lib/tasks';
import TaskFormModal from '../components/tasks/TaskFormModal';
import UserPrefDialog from '../components/settings/UserPrefDialog';
import { Task } from '../types/domain';
import { rescanScheduler } from '../lib/scheduler/orchestrator';

export default function Home() {
  const { auth, setAccessToken, setLoading } = useAppStore();
  const [error, setError] = useState<string | null>(null);
  const [currentDate, setCurrentDate] = useState<string>('');
  const [workHours, setWorkHours] = useState<string>('');
  const [taskModalOpen, setTaskModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | undefined>(undefined);
  const [snackbarOpen, setSnackbarOpen] = useState(false);
  const [snackbarMessage, setSnackbarMessage] = useState('');
  const [prefDialogOpen, setPrefDialogOpen] = useState(false);

  useEffect(() => {
    const initAuth = () => {
      const error = initTokenClient((token: string) => {
        setAccessToken(token);
        handlePostAuth(token);
      });
      if (error) {
        setError(error);
      }
    };

    if (window.google) {
      initAuth();
    } else {
      window.addEventListener('load', initAuth);
    }
  }, [setAccessToken]);

  useEffect(() => {
    const now = new Date();
    const dateStr = now.toLocaleDateString('ja-JP', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      weekday: 'long',
    });
    setCurrentDate(dateStr);

    loadWorkHours();
  }, []);

  const loadWorkHours = async () => {
    try {
      const userPref = await getUserPref();
      const today = new Date().toLocaleDateString('en-US', { weekday: 'long' }).toLowerCase() as keyof typeof userPref.workHours;
      const hours = userPref.workHours[today];
      if (hours) {
        setWorkHours(`${hours.start} - ${hours.end}`);
      }
    } catch (err) {
      console.error('Failed to load work hours:', err);
    }
  };

  const handlePostAuth = async (token: string) => {
    try {
      setLoading(true, 'カレンダーを設定中...');
      const calendarIds = await getOrCreateTodoAutoCalendar(token);
      
      const db = await getDB();
      await db.put('meta', { key: 'calendarIds', value: calendarIds });
      
      setLoading(false);
    } catch (err) {
      setError('カレンダーの設定に失敗しました');
      setLoading(false);
      console.error(err);
    }
  };

  const handleSignIn = () => {
    setError(null);
    const error = requestAccessToken();
    if (error) {
      setError(error);
    }
  };

  const handleAddTask = () => {
    setEditingTask(undefined);
    setTaskModalOpen(true);
  };

  const handleRescan = async () => {
    if (!auth.accessToken) {
      setError('認証が必要です');
      return;
    }

    try {
      setLoading(true, 'タスクを再スキャン中...');
      await rescanScheduler(auth.accessToken);
      setSnackbarMessage('タスクを再スキャンしました');
      setSnackbarOpen(true);
      setLoading(false);
    } catch (err) {
      console.error('Failed to rescan:', err);
      setError('再スキャンに失敗しました');
      setLoading(false);
    }
  };

  const handleSaveTask = async (taskData: Partial<Task>) => {
    try {
      if (taskData.id) {
        await updateTask(taskData.id, taskData);
        setSnackbarMessage('タスクを更新しました');
      } else {
        await createTask(taskData as Omit<Task, 'id' | 'createdAt' | 'updatedAt'>);
        setSnackbarMessage('タスクを作成しました');
      }
      setSnackbarOpen(true);
    } catch (err) {
      console.error('Failed to save task:', err);
      setError('タスクの保存に失敗しました');
    }
  };

  const handleCloseSnackbar = () => {
    setSnackbarOpen(false);
  };

  const handleOpenSettings = () => {
    setPrefDialogOpen(true);
  };

  const handleSaveSettings = () => {
    loadWorkHours();
    setSnackbarMessage('設定を保存しました');
    setSnackbarOpen(true);
  };

  return (
    <Box>
      {!auth.isAuthenticated ? (
        <Box>
          <Typography variant="h4" gutterBottom>
            ホーム
          </Typography>
          <Box sx={{ mt: 3 }}>
            <Alert severity="info" sx={{ mb: 2 }}>
              Google カレンダーと連携してタスクを自動配置します
            </Alert>
            <Button variant="contained" onClick={handleSignIn}>
              Googleでサインイン
            </Button>
          </Box>
          {error && (
            <Alert severity="error" sx={{ mt: 2 }}>
              {error}
            </Alert>
          )}
        </Box>
      ) : (
        <Box>
          <Paper sx={{ p: 2, mb: 3 }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <Box sx={{ cursor: 'pointer' }} onClick={handleOpenSettings}>
                <Typography variant="h5">{currentDate}</Typography>
                <Typography variant="body2" color="text.secondary">
                  勤務時間: {workHours}
                </Typography>
              </Box>
              <Box>
                <IconButton color="primary" onClick={handleOpenSettings}>
                  <SettingsIcon />
                </IconButton>
                <IconButton color="primary" onClick={handleAddTask}>
                  <AddIcon />
                </IconButton>
                <IconButton color="primary" onClick={handleRescan}>
                  <RefreshIcon />
                </IconButton>
              </Box>
            </Box>
          </Paper>

          <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 3 }}>
            <Box sx={{ flex: '1 1 400px', minWidth: '300px' }}>
              <Paper sx={{ p: 2 }}>
                <Typography variant="h6" gutterBottom>
                  セクションA: 本日の予定
                </Typography>
                <Divider sx={{ mb: 2 }} />
                <Typography variant="body2" color="text.secondary">
                  自動配置されたタスクがここに表示されます
                </Typography>
              </Paper>
            </Box>

            <Box sx={{ flex: '1 1 400px', minWidth: '300px' }}>
              <Paper sx={{ p: 2 }}>
                <Typography variant="h6" gutterBottom>
                  セクションB: 明日以降に回されたタスク
                </Typography>
                <Divider sx={{ mb: 2 }} />
                <Typography variant="body2" color="text.secondary">
                  繰り越されたタスクがここに表示されます
                </Typography>
              </Paper>
            </Box>
          </Box>

          {error && (
            <Alert severity="error" sx={{ mt: 2 }}>
              {error}
            </Alert>
          )}
        </Box>
      )}

      <TaskFormModal
        open={taskModalOpen}
        onClose={() => setTaskModalOpen(false)}
        onSave={handleSaveTask}
        task={editingTask}
      />

      <UserPrefDialog
        open={prefDialogOpen}
        onClose={() => setPrefDialogOpen(false)}
        onSave={handleSaveSettings}
      />

      <Snackbar
        open={snackbarOpen}
        autoHideDuration={3000}
        onClose={handleCloseSnackbar}
        message={snackbarMessage}
      />
    </Box>
  );
}
