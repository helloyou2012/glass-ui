import { Dialog as BaseDialog } from '@base-ui/react/dialog';
import { X } from 'lucide-react';
import { AnimatePresence, motion, useDragControls } from 'motion/react';
import { type ReactElement, type ReactNode, useState } from 'react';

export interface DrawerProps {
  trigger: ReactElement;
  title: ReactNode;
  description?: ReactNode;
  children?: ReactNode;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
}

/** 底部抽屉：手机上的主要浮层。按住顶部的横条向下拖动即可关闭（拖过 100px 或快速下滑）；也可点遮罩、按 Esc 或点关闭按钮 */
export function Drawer({ trigger, title, description, children, open: o, onOpenChange }: DrawerProps) {
  const [inner, setInner] = useState(false);
  const open = o ?? inner;
  const setOpen = (v: boolean) => {
    setInner(v);
    onOpenChange?.(v);
  };
  const controls = useDragControls();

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
                  drag="y"
                  dragControls={controls}
                  dragListener={false}
                  dragConstraints={{ top: 0, bottom: 0 }}
                  dragElastic={{ top: 0, bottom: 0.7 }}
                  onDragEnd={(_, info) => {
                    if (info.offset.y > 100 || info.velocity.y > 500) setOpen(false);
                  }}
                  initial={{ y: '100%' }}
                  animate={{ y: 0 }}
                  exit={{ y: '100%' }}
                  transition={{ type: 'spring', stiffness: 420, damping: 40 }}
                />
              }
              className="surface fixed inset-x-0 bottom-0 z-50 mx-auto flex max-h-[88dvh] max-w-xl flex-col rounded-t-2xl outline-none"
            >
              <div
                onPointerDown={(e) => controls.start(e)}
                data-testid="drawer-handle"
                className="flex shrink-0 cursor-grab touch-none justify-center pb-2 pt-3 active:cursor-grabbing"
              >
                <span aria-hidden className="h-1 w-10 rounded-full bg-muted/40" />
              </div>
              <div className="relative px-5 pb-1">
                <BaseDialog.Title className="pr-8 text-[15px] font-semibold tracking-tight">{title}</BaseDialog.Title>
                {description && (
                  <BaseDialog.Description className="mt-1 text-[13px] text-muted">{description}</BaseDialog.Description>
                )}
                <BaseDialog.Close
                  aria-label="关闭"
                  className="focus-ring absolute right-3 top-0 rounded-md p-1 text-muted hover:bg-hover hover:text-fg"
                >
                  <X className="size-4" />
                </BaseDialog.Close>
              </div>
              <div className="min-h-0 flex-1 overflow-y-auto px-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] pt-3">
                {children}
              </div>
            </BaseDialog.Popup>
          </BaseDialog.Portal>
        )}
      </AnimatePresence>
    </BaseDialog.Root>
  );
}
export const DrawerClose = BaseDialog.Close;
