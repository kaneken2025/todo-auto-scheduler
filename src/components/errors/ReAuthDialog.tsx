import { Dialog, DialogTitle, DialogContent, DialogActions, Button, Typography } from '@mui/material';

interface ReAuthDialogProps {
  open: boolean;
  onReAuth: () => void;
  onCancel: () => void;
}

export default function ReAuthDialog({ open, onReAuth, onCancel }: ReAuthDialogProps) {
  return (
    <Dialog open={open} onClose={onCancel}>
      <DialogTitle>認証が必要です</DialogTitle>
      <DialogContent>
        <Typography>
          Google カレンダーへのアクセス権限が失効しました。
          再度サインインしてください。
        </Typography>
      </DialogContent>
      <DialogActions>
        <Button onClick={onCancel}>キャンセル</Button>
        <Button onClick={onReAuth} variant="contained" color="primary">
          再認証
        </Button>
      </DialogActions>
    </Dialog>
  );
}
