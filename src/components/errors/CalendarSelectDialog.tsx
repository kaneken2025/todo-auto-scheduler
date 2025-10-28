import { useState } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  Typography,
  List,
  ListItem,
  ListItemButton,
  ListItemText,
} from '@mui/material';

interface CalendarItem {
  id: string;
  summary: string;
}

interface CalendarSelectDialogProps {
  open: boolean;
  calendars: CalendarItem[];
  onSelect: (calendarId: string) => void;
  onCancel: () => void;
}

export default function CalendarSelectDialog({
  open,
  calendars,
  onSelect,
  onCancel,
}: CalendarSelectDialogProps) {
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const handleSelect = () => {
    if (selectedId) {
      onSelect(selectedId);
    }
  };

  return (
    <Dialog open={open} onClose={onCancel} maxWidth="sm" fullWidth>
      <DialogTitle>カレンダーを選択</DialogTitle>
      <DialogContent>
        <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
          Todo Auto カレンダーの作成に失敗しました。
          既存のカレンダーを選択してください。
        </Typography>
        <List>
          {calendars.map((calendar) => (
            <ListItem key={calendar.id} disablePadding>
              <ListItemButton
                selected={selectedId === calendar.id}
                onClick={() => setSelectedId(calendar.id)}
              >
                <ListItemText primary={calendar.summary} secondary={calendar.id} />
              </ListItemButton>
            </ListItem>
          ))}
        </List>
      </DialogContent>
      <DialogActions>
        <Button onClick={onCancel}>キャンセル</Button>
        <Button onClick={handleSelect} variant="contained" color="primary" disabled={!selectedId}>
          選択
        </Button>
      </DialogActions>
    </Dialog>
  );
}
