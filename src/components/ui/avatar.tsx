import { Avatar as BaseAvatar } from '@base-ui/react/avatar';
import { cn } from '../../lib/cn';

const sizes = { sm: 'size-6 text-[10px]', md: 'size-8 text-xs', lg: 'size-10 text-sm' } as const;
export interface AvatarProps {
  src?: string;
  name: string;
  size?: keyof typeof sizes;
  className?: string;
}

export function Avatar({ src, name, size = 'md', className }: AvatarProps) {
  return (
    <BaseAvatar.Root
      className={cn(
        'glass inline-flex shrink-0 select-none items-center justify-center overflow-hidden rounded-full font-medium',
        sizes[size],
        className,
      )}
    >
      {src && <BaseAvatar.Image src={src} alt={name} className="size-full object-cover" />}
      <BaseAvatar.Fallback className="text-primary">{name.slice(0, 1).toUpperCase()}</BaseAvatar.Fallback>
    </BaseAvatar.Root>
  );
}
