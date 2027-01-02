import { ImageOff } from 'lucide-react';
import { type ComponentProps, createContext, useContext, useState } from 'react';
import { cn } from '../../lib/cn';
import { ImagePreview } from './image-preview';

/** 图片在链接里时点击应跳转，不做预览 */
export const InLink = createContext(false);

/** 加载过的图片尺寸：重新挂载时直接占好位置，不再出现骨架和跳动 */
const sizes = new Map<string, { width: number; height: number }>();

/** 加载中、完成、失败用同一个容器；完成后点击可看大图 */
export function MarkdownImage({ src, alt = '', ...props }: ComponentProps<'img'>) {
  const url = typeof src === 'string' && !src.startsWith('streamdown:') ? src : undefined;
  const inLink = useContext(InLink);
  const [status, setStatus] = useState<{ url?: string; ok: boolean }>({ ok: false });
  const [attempt, setAttempt] = useState(0);
  const size = url ? sizes.get(url) : undefined;
  const failed = !!url && status.url === url && !status.ok;
  const ready = !!size || (!!url && status.url === url && status.ok);

  if (failed) {
    return (
      <span className="flex min-h-36 w-full max-w-lg flex-col items-center justify-center gap-2 rounded-lg bg-fill text-xs text-muted">
        <ImageOff aria-hidden className="size-5" />
        {alt || '图片'}加载失败
        <button
          type="button"
          className="focus-ring rounded text-primary"
          onClick={() => {
            setStatus({ ok: false });
            setAttempt((n) => n + 1);
          }}
        >
          重试
        </button>
      </span>
    );
  }

  const img = url && (
    <img
      {...props}
      key={attempt}
      {...size}
      src={url}
      alt={alt}
      decoding="async"
      loading="lazy"
      className={cn('h-auto transition-opacity duration-200', !ready && 'opacity-0')}
      onLoad={(e) => {
        const { naturalWidth: width, naturalHeight: height } = e.currentTarget;
        if (width && height) sizes.set(url, { width, height });
        setStatus({ url, ok: true });
      }}
      onError={() => setStatus({ url, ok: false })}
    />
  );

  return (
    <span className={cn('block max-w-full', !ready && 'min-h-36 w-full max-w-lg animate-pulse rounded-lg bg-fill')}>
      {!img ? (
        <span role="img" aria-label="图片加载中" className="block min-h-36" />
      ) : inLink ? (
        img
      ) : (
        <ImagePreview src={url} alt={alt} className="w-fit max-w-full">
          {img}
        </ImagePreview>
      )}
    </span>
  );
}
