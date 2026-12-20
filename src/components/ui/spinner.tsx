import { Loader2 } from 'lucide-react';
import { cn } from '../../lib/cn';

const sizes = { sm: 'size-3.5', md: 'size-4', lg: 'size-6' } as const;
export function Spinner({ size = 'md', className }: { size?: keyof typeof sizes; className?: string }) {
  return (
    <Loader2 role="status" aria-label="加载中" className={cn('animate-spin text-primary', sizes[size], className)} />
  );
}
