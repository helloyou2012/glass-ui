import { Children, isValidElement, type ReactNode } from 'react';

/** 子节点只有一个不带内容的组件（如 <Bold />）时视为纯图标；文字或 <span>文字</span> 不算 */
export function isIconOnly(children: ReactNode): boolean {
  const list = Children.toArray(children);
  const [only] = list;
  return (
    list.length === 1 &&
    isValidElement<{ children?: ReactNode }>(only) &&
    typeof only.type !== 'string' &&
    only.props.children == null
  );
}
