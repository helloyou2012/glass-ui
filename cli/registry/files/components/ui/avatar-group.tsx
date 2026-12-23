import { cn } from '../../lib/cn';
import { Avatar } from './avatar';

export interface AvatarGroupProps {
  people: { name: string; src?: string }[];
  /** 最多显示几个，其余折叠为 +N */
  max?: number;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

export function AvatarGroup({ people, max = 4, size = 'md', className }: AvatarGroupProps) {
  const shown = people.slice(0, max),
    rest = people.length - shown.length;
  const ring = 'rounded-full bg-surface ring-2 ring-bg';
  const dim = { sm: 'size-6 text-[10px]', md: 'size-8 text-xs', lg: 'size-10 text-sm' }[size];
  return (
    <ul
      aria-label={`${people.length} 位成员：${people.map((p) => p.name).join('、')}`}
      className={cn('m-0 flex list-none items-center -space-x-2 p-0', className)}
    >
      {shown.map((p) => (
        <li key={p.name} className={ring}>
          <Avatar name={p.name} src={p.src} size={size} />
        </li>
      ))}
      {rest > 0 && (
        <li className={cn(ring, 'flex items-center justify-center font-medium text-muted', dim)}>+{rest}</li>
      )}
    </ul>
  );
}
