/** 浮层（Select / Menu / Popover）共享的玻璃弹出样式，进出场用 Base UI 的 data-*-style 驱动 */
export const popupCls =
  'surface rounded-xl p-1 outline-none origin-[var(--transform-origin)] transition-[opacity,transform] duration-150 data-[starting-style]:scale-95 data-[starting-style]:opacity-0 data-[ending-style]:scale-95 data-[ending-style]:opacity-0';
export const itemCls =
  'flex h-8 cursor-default select-none items-center gap-2 rounded-md px-2 text-[13px] outline-none data-[highlighted]:bg-active data-[highlighted]:text-fg';
/** 表单控件错误态：实色红边框 + 淡红描边，聚焦时保持红色 */
export const invalidCls = 'border-danger ring-1 ring-danger/20 focus-within:border-danger focus-within:ring-danger/25';
