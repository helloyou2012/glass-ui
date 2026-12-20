import { Inbox } from 'lucide-react';
import type { ReactNode } from 'react';
import { cn } from '../../lib/cn';

export interface EmptyStateProps {
  icon?: ReactNode;
  title: ReactNode;
  description?: ReactNode;
  action?: ReactNode;
  className?: string;
}

/** 空状态：说明现在没有什么，并给出下一步操作 */
export function EmptyState({ icon, title, description, action, className }: EmptyStateProps) {
  return (
    <div className={cn('flex flex-col items-center gap-3 px-6 py-10 text-center', className)}>
      <div className="glass flex size-10 items-center justify-center rounded-xl text-muted [&>svg]:size-5">
        {icon ?? <Inbox />}
      </div>
      <div>
        <div className="text-sm font-medium">{title}</div>
        {description && <p className="mt-1 max-w-xs text-[13px] text-muted">{description}</p>}
      </div>
      {action}
    </div>
  );
}
