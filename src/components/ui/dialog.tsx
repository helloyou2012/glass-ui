import { Dialog as BaseDialog } from '@base-ui/react/dialog';
import { X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { type ReactNode, useState } from 'react';

export interface DialogProps {
  trigger: ReactNode;
  title: ReactNode;
  description?: ReactNode;
  children?: ReactNode;
  footer?: ReactNode;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
}

export function Dialog({ trigger, title, description, children, footer, open: o, onOpenChange }: DialogProps) {
  const [inner, setInner] = useState(false);
  const open = o ?? inner;
  const setOpen = (v: boolean) => {
    setInner(v);
    onOpenChange?.(v);
  };
  return (
    <BaseDialog.Root open={open} onOpenChange={setOpen}>
      <BaseDialog.Trigger render={trigger as React.ReactElement} />
      <AnimatePresence>
        {open && (
          <BaseDialog.Portal keepMounted>
            <BaseDialog.Backdrop
              render={<motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} />}
              className="fixed inset-0 z-40 bg-[#0a1424]/35 backdrop-blur-[4px]"
            />
            <BaseDialog.Popup
              render={
                <motion.div
                  style={{ x: '-50%', y: '-50%' }}
                  initial={{ opacity: 0, scale: 0.96, y: '-46%' }}
                  animate={{ opacity: 1, scale: 1, y: '-50%' }}
                  exit={{ opacity: 0, scale: 0.97, y: '-48%' }}
                  transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                />
              }
              className="surface fixed left-1/2 top-1/2 z-50 w-[min(420px,calc(100vw-32px))] rounded-2xl p-5 outline-none"
            >
              <BaseDialog.Close
                className="focus-ring absolute right-3 top-3 rounded-md p-1 text-muted hover:bg-hover hover:text-fg"
                aria-label="关闭"
              >
                <X className="size-4" />
              </BaseDialog.Close>
              <BaseDialog.Title className="text-[15px] font-semibold tracking-tight">{title}</BaseDialog.Title>
              {description && (
                <BaseDialog.Description className="mt-1 text-[13px] text-muted">{description}</BaseDialog.Description>
              )}
              {children && <div className="mt-4">{children}</div>}
              {footer && <div className="mt-5 flex justify-end gap-2">{footer}</div>}
            </BaseDialog.Popup>
          </BaseDialog.Portal>
        )}
      </AnimatePresence>
    </BaseDialog.Root>
  );
}
export const DialogClose = BaseDialog.Close;
