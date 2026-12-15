import type Ionicons from '@expo/vector-icons/Ionicons';
import { TASK_STATUSES, type TaskStatus } from '@team-tasks/shared';
import type { ComponentProps } from 'react';

export type IconName = ComponentProps<typeof Ionicons>['name'];

interface TaskStatusMeta {
  label: string;
  icon: IconName;
  /** Badge classes (filled background + white text, all ≥ 4.5:1), from the design tokens. */
  badgeClassName: string;
  textClassName: string;
}

/** Presentation of each status (the API only knows the enum values). */
export const TASK_STATUS_META: Record<TaskStatus, TaskStatusMeta> = {
  PENDING: {
    label: 'Pendente',
    icon: 'ellipse-outline',
    badgeClassName: 'bg-danger-500',
    textClassName: 'text-white',
  },
  IN_PROGRESS: {
    label: 'Em progresso',
    icon: 'time-outline',
    badgeClassName: 'bg-warning-500',
    textClassName: 'text-white',
  },
  DONE: {
    label: 'Concluída',
    icon: 'checkmark-circle',
    badgeClassName: 'bg-success-500',
    textClassName: 'text-white',
  },
};

/** Statuses in workflow order, for filters and pickers. */
export const TASK_STATUS_OPTIONS = TASK_STATUSES.map((status) => ({
  value: status,
  label: TASK_STATUS_META[status].label,
}));

/** The "advance" quick action: Pendente → Em progresso → Concluída. */
export const nextTaskStatus = (status: TaskStatus): TaskStatus | null => {
  switch (status) {
    case 'PENDING':
      return 'IN_PROGRESS';
    case 'IN_PROGRESS':
      return 'DONE';
    case 'DONE':
      return null;
  }
};
