import { Dialog, DialogTitle, DialogContent, DialogActions, Button, Typography } from '@mui/material';

interface RetryDialogProps {
  open: boolean;
  errorMessage: string;
  onRetry: () => void;
  onCancel: () => void;
}

export default function RetryDialog({ open, errorMessage, onRetry, onCancel }: RetryDialogProps) {
  return (
    <Dialog open={open} onClose={onCancel}>
      <DialogTitle>操作に失敗しました</DialogTitle>
      <DialogContent>
        <Typography variant="body1" gutterBottom>
          {errorMessage}
        </Typography>
        <Typography variant="body2" color="text.secondary">
          もう一度試しますか？
        </Typography>
      </DialogContent>
      <DialogActions>
        <Button onClick={onCancel}>キャンセル</Button>
        <Button onClick={onRetry} variant="contained" color="primary">
          再試行
        </Button>
      </DialogActions>
    </Dialog>
  );
}
