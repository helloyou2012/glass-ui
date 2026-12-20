import { ChevronRight } from 'lucide-react';
import { type KeyboardEvent, type ReactNode, useMemo, useRef, useState } from 'react';
import { cn } from '../../lib/cn';

export interface TreeNode {
  id: string;
  label: ReactNode;
  icon?: ReactNode;
  children?: TreeNode[];
}
export interface TreeProps {
  nodes: TreeNode[];
  defaultExpanded?: string[];
  selected?: string | null;
  onSelect?: (id: string) => void;
  className?: string;
}

interface Row {
  node: TreeNode;
  level: number;
  parent: string | null;
}

/** 树：↑↓ 移动，→ 展开 / 进入子节点，← 收起 / 回到父节点，Enter 或空格选择 */
export function Tree({ nodes, defaultExpanded = [], selected, onSelect, className }: TreeProps) {
  const [open, setOpen] = useState(() => new Set(defaultExpanded));
  const [active, setActive] = useState(nodes[0]?.id);
  const refs = useRef(new Map<string, HTMLElement>());

  const rows = useMemo(() => {
    const out: Row[] = [];
    const walk = (list: TreeNode[], level: number, parent: string | null) =>
      list.forEach((n) => {
        out.push({ node: n, level, parent });
        if (n.children?.length && open.has(n.id)) walk(n.children, level + 1, n.id);
      });
    walk(nodes, 0, null);
    return out;
  }, [nodes, open]);

  const focus = (id: string) => {
    setActive(id);
    refs.current.get(id)?.focus();
  };
  const toggle = (id: string, v?: boolean) =>
    setOpen((s) => {
      const n = new Set(s);
      (v ?? !n.has(id)) ? n.add(id) : n.delete(id);
      return n;
    });

  const onKey = (e: KeyboardEvent, i: number) => {
    const { node, parent } = rows[i];
    const has = !!node.children?.length;
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      rows[i + 1] && focus(rows[i + 1].node.id);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      rows[i - 1] && focus(rows[i - 1].node.id);
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      if (has && !open.has(node.id)) toggle(node.id, true);
      else {
        const first = node.children?.[0];
        if (first) focus(first.id);
      }
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      if (has && open.has(node.id)) toggle(node.id, false);
      else if (parent) focus(parent);
    } else if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      onSelect?.(node.id);
      if (has) toggle(node.id);
    }
  };

  return (
    <div role="tree" className={cn('text-[13px]', className)}>
      {rows.map(({ node, level }, i) => {
        const has = !!node.children?.length;
        const expanded = open.has(node.id);
        return (
          <div
            key={node.id}
            ref={(el) => {
              if (el) refs.current.set(node.id, el);
              else refs.current.delete(node.id);
            }}
            role="treeitem"
            aria-level={level + 1}
            aria-expanded={has ? expanded : undefined}
            aria-selected={selected === node.id}
            tabIndex={active === node.id ? 0 : -1}
            onKeyDown={(e) => onKey(e, i)}
            onFocus={() => setActive(node.id)}
            onClick={() => {
              onSelect?.(node.id);
              if (has) toggle(node.id);
            }}
            style={{ paddingLeft: 8 + level * 16 }}
            className={cn(
              'focus-ring flex h-8 cursor-default select-none items-center gap-1.5 rounded-md pr-2 [&_svg]:size-4',
              selected === node.id ? 'bg-active' : 'hover:bg-hover',
            )}
          >
            <ChevronRight
              className={cn(
                '!size-3.5 shrink-0 text-muted transition-transform',
                expanded && 'rotate-90',
                !has && 'invisible',
              )}
            />
            {node.icon && <span className="text-muted">{node.icon}</span>}
            <span className="truncate">{node.label}</span>
          </div>
        );
      })}
    </div>
  );
}
