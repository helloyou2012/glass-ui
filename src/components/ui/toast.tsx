import { Toast } from '@base-ui/react/toast';
import { AlertTriangle, CheckCircle2, Info, X, XCircle } from 'lucide-react';
import type { ReactNode } from 'react';

const icons = {
  success: <CheckCircle2 className="size-4 text-success" />,
  error: <XCircle className="size-4 text-danger" />,
  warning: <AlertTriangle className="size-4 text-warning" />,
  info: <Info className="size-4 text-primary" />,
} as const;
type ToastType = keyof typeof icons;

function List() {
  const { toasts } = Toast.useToastManager();
  return toasts.map((t) => (
    <Toast.Root
      key={t.id}
      toast={t}
      className="surface pointer-events-auto flex w-[min(360px,calc(100vw-32px))] items-start gap-2.5 rounded-xl p-3 transition-[opacity,transform] duration-200 data-[ending-style]:translate-x-4 data-[starting-style]:translate-y-3 data-[ending-style]:opacity-0 data-[starting-style]:opacity-0"
    >
      <span className="mt-0.5">{icons[(t.type as ToastType) in icons ? (t.type as ToastType) : 'info']}</span>
      <Toast.Content className="min-w-0 flex-1">
        <Toast.Title className="text-[13px] font-medium" />
        <Toast.Description className="mt-0.5 text-[13px] text-muted" />
      </Toast.Content>
      <Toast.Close aria-label="关闭" className="focus-ring rounded-md p-1 text-muted hover:bg-hover hover:text-fg">
        <X className="size-3.5" />
      </Toast.Close>
    </Toast.Root>
  ));
}

/** 放在应用根部，渲染右下角的通知队列 */
export function ToastProvider({ children, timeout = 4000 }: { children: ReactNode; timeout?: number }) {
  return (
    <Toast.Provider timeout={timeout} limit={4}>
      {children}
      <Toast.Portal>
        <Toast.Viewport className="pointer-events-none fixed bottom-4 right-4 z-[60] flex flex-col gap-2">
          <List />
        </Toast.Viewport>
      </Toast.Portal>
    </Toast.Provider>
  );
}

export interface ToastOptions {
  title: ReactNode;
  description?: ReactNode;
  type?: ToastType;
  timeout?: number;
}

export function useToast() {
  const m = Toast.useToastManager();
  return { toast: (o: ToastOptions) => m.add(o), close: m.close };
}
