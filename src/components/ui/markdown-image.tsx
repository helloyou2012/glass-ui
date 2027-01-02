import { type ComponentProps, useState } from 'react';
import { cn } from '../../lib/cn';

/** 加载过的地址：重新挂载时不再出现骨架 */
const loaded = new Set<string>();

/** 图片从生成中到加载完成用同一个占位框，避免跳动 */
export function MarkdownImage({ src, alt, ...props }: ComponentProps<'img'>) {
  const url = typeof src === 'string' && !src.startsWith('streamdown:') ? src : undefined;
  const [done, setDone] = useState<string>();
  const ready = !!url && (done === url || loaded.has(url));
  return (
    <span className={cn('block max-w-full', !ready && 'min-h-36 w-full max-w-lg animate-pulse rounded-lg bg-fill')}>
      {url ? (
        <img
          {...props}
          src={url}
          alt={alt ?? ''}
          decoding="async"
          className={cn('transition-opacity duration-200', !ready && 'opacity-0')}
          onLoad={() => {
            loaded.add(url);
            setDone(url);
          }}
          onError={() => setDone(url)}
        />
      ) : (
        <span role="img" aria-label="图片加载中" className="block min-h-36" />
      )}
    </span>
  );
}
