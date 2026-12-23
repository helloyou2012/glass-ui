import { Dialog as BaseDialog } from '@base-ui/react/dialog';
import { X, ZoomIn, ZoomOut } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { type ReactNode, useState } from 'react';
import { cn } from '../../lib/cn';

export interface ImagePreviewProps {
  src: string;
  alt: string;
  className?: string;
  imgClassName?: string;
  children?: ReactNode;
}

/** 点击缩略图打开大图；在大图上点击或按钮可放大 / 还原，Esc 关闭 */
export function ImagePreview({ src, alt, className, imgClassName, children }: ImagePreviewProps) {
  const [open, setOpen] = useState(false);
  const [zoom, setZoom] = useState(false);
  return (
    <BaseDialog.Root
      open={open}
      onOpenChange={(v) => {
        setOpen(v);
        if (!v) setZoom(false);
      }}
    >
      <BaseDialog.Trigger
        aria-label={`预览图片：${alt}`}
        className={cn('focus-ring block cursor-zoom-in overflow-hidden rounded-lg', className)}
      >
        {children ?? <img src={src} alt={alt} className={cn('size-full object-cover', imgClassName)} />}
      </BaseDialog.Trigger>
      <AnimatePresence>
        {open && (
          <BaseDialog.Portal keepMounted>
            <BaseDialog.Backdrop
              render={<motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} />}
              className="fixed inset-0 z-40 bg-[#050b18]/80 backdrop-blur-[6px]"
            />
            <BaseDialog.Popup
              render={
                <motion.div
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.97 }}
                  transition={{ type: 'spring', stiffness: 380, damping: 34 }}
                />
              }
              className="fixed inset-0 z-50 flex items-center justify-center overflow-auto p-4 outline-none"
            >
              <BaseDialog.Title className="sr-only">{alt}</BaseDialog.Title>
              <button
                type="button"
                aria-label={zoom ? '还原图片' : '放大图片'}
                onClick={() => setZoom((z) => !z)}
                className="focus-ring border-0 bg-transparent p-0"
              >
                <img
                  src={src}
                  alt={alt}
                  className={cn(
                    'max-h-full max-w-full rounded-lg object-contain transition-transform duration-200',
                    zoom ? 'scale-150 cursor-zoom-out' : 'cursor-zoom-in',
                  )}
                />
              </button>
              <div className="fixed right-4 top-4 flex gap-2">
                <button
                  type="button"
                  aria-label={zoom ? '还原' : '放大'}
                  onClick={() => setZoom((z) => !z)}
                  className="focus-ring surface rounded-full p-2"
                >
                  {zoom ? <ZoomOut className="size-4" /> : <ZoomIn className="size-4" />}
                </button>
                <BaseDialog.Close aria-label="关闭" className="focus-ring surface rounded-full p-2">
                  <X className="size-4" />
                </BaseDialog.Close>
              </div>
            </BaseDialog.Popup>
          </BaseDialog.Portal>
        )}
      </AnimatePresence>
    </BaseDialog.Root>
  );
}
