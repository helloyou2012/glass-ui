import { Dialog as BaseDialog } from '@base-ui/react/dialog';
import { X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { type ReactElement, type ReactNode, useState } from 'react';
import { cn } from '../../lib/cn';

const sides = {
  right: { cls: 'inset-y-0 right-0 w-[min(420px,100vw)] rounded-l-2xl', from: { x: '100%' } },
  left: { cls: 'inset-y-0 left-0 w-[min(420px,100vw)] rounded-r-2xl', from: { x: '-100%' } },
  bottom: { cls: 'inset-x-0 bottom-0 max-h-[85dvh] rounded-t-2xl', from: { y: '100%' } },
} as const;

export interface SheetProps {
  trigger: ReactElement;
  title: ReactNode;
  description?: ReactNode;
  children?: ReactNode;
  footer?: ReactNode;
  side?: keyof typeof sides;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
}

/** 侧边抽屉：从边缘滑入，用于详情、编辑等次级任务 */
export function Sheet({
  trigger,
  title,
  description,
  children,
  footer,
  side = 'right',
  open: o,
  onOpenChange,
}: SheetProps) {
  const [inner, setInner] = useState(false);
  const open = o ?? inner;
  const setOpen = (v: boolean) => {
    setInner(v);
    onOpenChange?.(v);
  };
  const s = sides[side];
  return (
    <BaseDialog.Root open={open} onOpenChange={setOpen}>
      <BaseDialog.Trigger render={trigger} />
      <AnimatePresence>
        {open && (
          <BaseDialog.Portal keepMounted>
            <BaseDialog.Backdrop
              render={<motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} />}
              className="fixed inset-0 z-40 bg-[#0a1424]/35 backdrop-blur-[3px]"
            />
            <BaseDialog.Popup
              render={
                <motion.div
                  initial={s.from}
                  animate={{ x: 0, y: 0 }}
                  exit={s.from}
                  transition={{ type: 'spring', stiffness: 420, damping: 40 }}
                />
              }
              className={cn('surface fixed z-50 flex flex-col p-5 outline-none', s.cls)}
            >
              <div className="flex items-start justify-between gap-4">
                <div>
                  <BaseDialog.Title className="text-[15px] font-semibold tracking-tight">{title}</BaseDialog.Title>
                  {description && (
                    <BaseDialog.Description className="mt-1 text-[13px] text-muted">
                      {description}
                    </BaseDialog.Description>
                  )}
                </div>
                <BaseDialog.Close
                  aria-label="关闭"
                  className="focus-ring rounded-md p-1 text-muted hover:bg-hover hover:text-fg"
                >
                  <X className="size-4" />
                </BaseDialog.Close>
              </div>
              <div className="mt-4 flex-1 overflow-y-auto">{children}</div>
              {footer && <div className="mt-4 flex justify-end gap-2 border-t border-line pt-4">{footer}</div>}
            </BaseDialog.Popup>
          </BaseDialog.Portal>
        )}
      </AnimatePresence>
    </BaseDialog.Root>
  );
}
export const SheetClose = BaseDialog.Close;
