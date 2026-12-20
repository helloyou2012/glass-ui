import { AlertTriangle, CheckCircle2, Info, XCircle } from 'lucide-react';
import type { ReactNode } from 'react';
import { cn } from '../../lib/cn';

const tones = {
  info: { icon: Info, cls: 'text-primary', bg: 'bg-primary/10' },
  success: { icon: CheckCircle2, cls: 'text-success', bg: 'bg-success/10' },
  warning: { icon: AlertTriangle, cls: 'text-warning', bg: 'bg-warning/10' },
  danger: { icon: XCircle, cls: 'text-danger', bg: 'bg-danger/10' },
} as const;

export interface AlertProps {
  tone?: keyof typeof tones;
  title: ReactNode;
  children?: ReactNode;
  className?: string;
}

export function Alert({ tone = 'info', title, children, className }: AlertProps) {
  const { icon: Icon, cls, bg } = tones[tone];
  return (
    <div role="alert" className={cn('glass flex gap-3 rounded-xl p-3', bg, className)}>
      <Icon className={cn('mt-0.5 size-4 shrink-0', cls)} />
      <div className="text-[13px]">
        <div className="font-medium">{title}</div>
        {children && <div className="mt-0.5 text-muted">{children}</div>}
      </div>
    </div>
  );
}
