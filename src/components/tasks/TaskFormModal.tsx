import { useState, useEffect } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  TextField,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Chip,
  Box,
  SelectChangeEvent,
} from '@mui/material';
import { Task, Priority, RepeatType } from '../../types/domain';

interface TaskFormModalProps {
  open: boolean;
  onClose: () => void;
  onSave: (task: Partial<Task>) => void;
  task?: Task;
}

export default function TaskFormModal({ open, onClose, onSave, task }: TaskFormModalProps) {
  const [title, setTitle] = useState('');
  const [tags, setTags] = useState<string[]>([]);
  const [tagInput, setTagInput] = useState('');
  const [priority, setPriority] = useState<Priority>(3);
  const [targetMinutes, setTargetMinutes] = useState<number>(30);
  const [deadline, setDeadline] = useState('');
  const [repeatType, setRepeatType] = useState<RepeatType>('none');
  const [memo, setMemo] = useState('');

  useEffect(() => {
    if (task) {
      setTitle(task.title);
      setTags(task.tags);
      setPriority(task.priority);
      setTargetMinutes(task.targetMinutes);
      setDeadline(task.deadline || '');
      setRepeatType(task.repeat?.type || 'none');
      setMemo(task.memo || '');
    } else {
      resetForm();
    }
  }, [task, open]);

  const resetForm = () => {
    setTitle('');
    setTags([]);
    setTagInput('');
    setPriority(3);
    setTargetMinutes(30);
    setDeadline('');
    setRepeatType('none');
    setMemo('');
  };

  const handleAddTag = () => {
    if (tagInput.trim() && !tags.includes(tagInput.trim())) {
      setTags([...tags, tagInput.trim()]);
      setTagInput('');
    }
  };

  const handleDeleteTag = (tagToDelete: string) => {
    setTags(tags.filter((tag) => tag !== tagToDelete));
  };

  const handleSave = () => {
    const taskData: Partial<Task> = {
      title,
      tags,
      priority,
      targetMinutes,
      deadline: deadline || undefined,
      repeat: repeatType !== 'none' ? { type: repeatType } : undefined,
      memo: memo || undefined,
    };

    if (task) {
      taskData.id = task.id;
    }

    onSave(taskData);
    onClose();
  };

  const handlePriorityChange = (event: SelectChangeEvent<Priority>) => {
    setPriority(event.target.value as Priority);
  };

  const handleRepeatTypeChange = (event: SelectChangeEvent<RepeatType>) => {
    setRepeatType(event.target.value as RepeatType);
  };

  return (
    <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
      <DialogTitle>{task ? 'タスクを編集' : 'タスクを追加'}</DialogTitle>
      <DialogContent>
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, mt: 1 }}>
          <TextField
            label="タイトル"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            fullWidth
            required
          />

          <Box>
            <TextField
              label="タグ"
              value={tagInput}
              onChange={(e) => setTagInput(e.target.value)}
              onKeyPress={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  handleAddTag();
                }
              }}
              fullWidth
              helperText="Enterキーで追加"
            />
            <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1, mt: 1 }}>
              {tags.map((tag) => (
                <Chip key={tag} label={tag} onDelete={() => handleDeleteTag(tag)} />
              ))}
            </Box>
          </Box>

          <FormControl fullWidth>
            <InputLabel>優先度</InputLabel>
            <Select value={priority} onChange={handlePriorityChange} label="優先度">
              <MenuItem value={1}>★☆☆☆☆ (1)</MenuItem>
              <MenuItem value={2}>★★☆☆☆ (2)</MenuItem>
              <MenuItem value={3}>★★★☆☆ (3)</MenuItem>
              <MenuItem value={4}>★★★★☆ (4)</MenuItem>
              <MenuItem value={5}>★★★★★ (5)</MenuItem>
            </Select>
          </FormControl>

          <TextField
            label="目標時間（分）"
            type="number"
            value={targetMinutes}
            onChange={(e) => setTargetMinutes(Number(e.target.value))}
            fullWidth
            inputProps={{ min: 5, step: 5 }}
          />

          <TextField
            label="締切"
            type="datetime-local"
            value={deadline}
            onChange={(e) => setDeadline(e.target.value)}
            fullWidth
            InputLabelProps={{ shrink: true }}
          />

          <FormControl fullWidth>
            <InputLabel>繰り返し</InputLabel>
            <Select value={repeatType} onChange={handleRepeatTypeChange} label="繰り返し">
              <MenuItem value="none">なし</MenuItem>
              <MenuItem value="daily">毎日</MenuItem>
              <MenuItem value="weekly">毎週</MenuItem>
              <MenuItem value="monthly">毎月</MenuItem>
            </Select>
          </FormControl>

          <TextField
            label="メモ"
            value={memo}
            onChange={(e) => setMemo(e.target.value)}
            fullWidth
            multiline
            rows={3}
          />
        </Box>
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose}>キャンセル</Button>
        <Button onClick={handleSave} variant="contained" disabled={!title.trim()}>
          保存
        </Button>
      </DialogActions>
    </Dialog>
  );
}
