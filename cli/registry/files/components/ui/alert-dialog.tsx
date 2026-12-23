import { AlertDialog as BaseAlertDialog } from '@base-ui/react/alert-dialog';
import { AnimatePresence, motion } from 'motion/react';
import { type ReactElement, type ReactNode, useState } from 'react';
import { Button } from './button';

export interface AlertDialogProps {
  trigger: ReactElement;
  title: ReactNode;
  description?: ReactNode;
  confirmText?: string;
  cancelText?: string;
  /** 危险操作：确认按钮为红色 */
  danger?: boolean;
  /** 返回 Promise 时，确认按钮显示加载中，成功后才关闭；抛出异常则保持打开 */
  onConfirm?: () => unknown;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
}

/** 确认类对话框：必须明确选择，点击遮罩不会关闭（与 Dialog 的区别） */
export function AlertDialog({
  trigger,
  title,
  description,
  confirmText = '确认',
  cancelText = '取消',
  danger,
  onConfirm,
  open: o,
  onOpenChange,
}: AlertDialogProps) {
  const [inner, setInner] = useState(false);
  const [busy, setBusy] = useState(false);
  const open = o ?? inner;
  const setOpen = (v: boolean) => {
    setInner(v);
    onOpenChange?.(v);
  };

  const confirm = async () => {
    setBusy(true);
    try {
      await onConfirm?.();
      setOpen(false);
    } catch {
      /* 保持打开，由调用方处理错误 */
    } finally {
      setBusy(false);
    }
  };

  return (
    <BaseAlertDialog.Root open={open} onOpenChange={(v) => !busy && setOpen(v)}>
      <BaseAlertDialog.Trigger render={trigger} />
      <AnimatePresence>
        {open && (
          <BaseAlertDialog.Portal keepMounted>
            <BaseAlertDialog.Backdrop
              render={<motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} />}
              className="fixed inset-0 z-40 bg-[#0a1424]/35 backdrop-blur-[4px]"
            />
            <BaseAlertDialog.Popup
              render={
                <motion.div
                  style={{ x: '-50%', y: '-50%' }}
                  initial={{ opacity: 0, scale: 0.96, y: '-46%' }}
                  animate={{ opacity: 1, scale: 1, y: '-50%' }}
                  exit={{ opacity: 0, scale: 0.97, y: '-48%' }}
                  transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                />
              }
              className="surface fixed left-1/2 top-1/2 z-50 w-[min(400px,calc(100vw-32px))] rounded-2xl p-5 outline-none"
            >
              <BaseAlertDialog.Title className="text-[15px] font-semibold tracking-tight">
                {title}
              </BaseAlertDialog.Title>
              {description && (
                <BaseAlertDialog.Description className="mt-1.5 text-[13px] text-muted">
                  {description}
                </BaseAlertDialog.Description>
              )}
              <div className="mt-5 flex justify-end gap-2">
                <BaseAlertDialog.Close render={<Button variant="ghost" disabled={busy} />}>
                  {cancelText}
                </BaseAlertDialog.Close>
                <Button variant={danger ? 'danger' : 'primary'} loading={busy} onClick={confirm}>
                  {confirmText}
                </Button>
              </div>
            </BaseAlertDialog.Popup>
          </BaseAlertDialog.Portal>
        )}
      </AnimatePresence>
    </BaseAlertDialog.Root>
  );
}
