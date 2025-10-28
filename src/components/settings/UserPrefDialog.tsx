import { useState, useEffect } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  TextField,
  Box,
  Typography,
} from '@mui/material';
import { getUserPref, updateUserPref } from '../../lib/userPrefs';

interface UserPrefDialogProps {
  open: boolean;
  onClose: () => void;
  onSave: () => void;
}

export default function UserPrefDialog({ open, onClose, onSave }: UserPrefDialogProps) {
  const [notificationMinutes, setNotificationMinutes] = useState(10);
  const [workHours, setWorkHours] = useState({
    monday: { start: '10:00', end: '19:00' },
    tuesday: { start: '10:00', end: '19:00' },
    wednesday: { start: '10:00', end: '19:00' },
    thursday: { start: '10:00', end: '19:00' },
    friday: { start: '10:00', end: '19:00' },
  });

  useEffect(() => {
    if (open) {
      loadUserPref();
    }
  }, [open]);

  const loadUserPref = async () => {
    try {
      const pref = await getUserPref();
      setNotificationMinutes(pref.notificationMinutes);
      setWorkHours({
        monday: pref.workHours.monday,
        tuesday: pref.workHours.tuesday,
        wednesday: pref.workHours.wednesday,
        thursday: pref.workHours.thursday,
        friday: pref.workHours.friday,
      });
    } catch (err) {
      console.error('Failed to load user preferences:', err);
    }
  };

  const handleSave = async () => {
    try {
      await updateUserPref({
        notificationMinutes,
        workHours: {
          ...workHours,
        },
      });
      onSave();
      onClose();
    } catch (err) {
      console.error('Failed to save user preferences:', err);
    }
  };

  const handleWorkHoursChange = (
    day: keyof typeof workHours,
    field: 'start' | 'end',
    value: string
  ) => {
    setWorkHours((prev) => ({
      ...prev,
      [day]: {
        ...prev[day],
        [field]: value,
      },
    }));
  };

  return (
    <Dialog open={open} onClose={onClose} maxWidth="md" fullWidth>
      <DialogTitle>設定</DialogTitle>
      <DialogContent>
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3, mt: 2 }}>
          <Box>
            <Typography variant="h6" gutterBottom>
              通知設定
            </Typography>
            <TextField
              label="通知時間（分前）"
              type="number"
              value={notificationMinutes}
              onChange={(e) => setNotificationMinutes(Number(e.target.value))}
              fullWidth
              inputProps={{ min: 0, step: 5 }}
            />
          </Box>

          <Box>
            <Typography variant="h6" gutterBottom>
              勤務時間
            </Typography>
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
              {Object.entries(workHours).map(([day, hours]) => (
                <Box key={day} sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                  <Typography sx={{ minWidth: 80 }}>
                    {day === 'monday' && '月曜日'}
                    {day === 'tuesday' && '火曜日'}
                    {day === 'wednesday' && '水曜日'}
                    {day === 'thursday' && '木曜日'}
                    {day === 'friday' && '金曜日'}
                  </Typography>
                  <TextField
                    label="開始"
                    type="time"
                    value={hours.start}
                    onChange={(e) =>
                      handleWorkHoursChange(day as keyof typeof workHours, 'start', e.target.value)
                    }
                    InputLabelProps={{ shrink: true }}
                    size="small"
                  />
                  <Typography>〜</Typography>
                  <TextField
                    label="終了"
                    type="time"
                    value={hours.end}
                    onChange={(e) =>
                      handleWorkHoursChange(day as keyof typeof workHours, 'end', e.target.value)
                    }
                    InputLabelProps={{ shrink: true }}
                    size="small"
                  />
                </Box>
              ))}
            </Box>
          </Box>
        </Box>
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose}>キャンセル</Button>
        <Button onClick={handleSave} variant="contained">
          保存
        </Button>
      </DialogActions>
    </Dialog>
  );
}
