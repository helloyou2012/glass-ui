import {
  closestCorners,
  DndContext,
  type DragEndEvent,
  type DragOverEvent,
  DragOverlay,
  type DragStartEvent,
  useDroppable,
} from '@dnd-kit/core';
import { arrayMove, SortableContext, useSortable, verticalListSortingStrategy } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { type ReactNode, useState } from 'react';
import { createPortal } from 'react-dom';
import { cn } from '../../lib/cn';
import { dndAccessibility, useDndSensors } from './sortable';

export interface KanbanCard {
  id: string;
  title: ReactNode;
  meta?: ReactNode;
}
export interface KanbanColumn {
  id: string;
  title: ReactNode;
}
export type KanbanItems = Record<string, KanbanCard[]>;

const findColumn = (items: KanbanItems, id: string) =>
  id in items ? id : Object.keys(items).find((k) => items[k].some((c) => c.id === id));

/** 把卡片移动到另一张卡片的位置，或另一列的末尾；同列时为重新排序。纯函数，可单测 */
export function moveCard(items: KanbanItems, activeId: string, overId: string): KanbanItems {
  const from = findColumn(items, activeId),
    to = findColumn(items, overId);
  if (!from || !to) return items;
  if (from === to) {
    const list = items[from];
    const a = list.findIndex((c) => c.id === activeId),
      b = list.findIndex((c) => c.id === overId);
    return b === -1 || a === b ? items : { ...items, [from]: arrayMove(list, a, b) };
  }
  const card = items[from].find((c) => c.id === activeId);
  if (!card) return items;
  const target = items[to];
  const at = target.findIndex((c) => c.id === overId);
  const i = at === -1 ? target.length : at;
  return {
    ...items,
    [from]: items[from].filter((c) => c.id !== activeId),
    [to]: [...target.slice(0, i), card, ...target.slice(i)],
  };
}

function Card({ card, overlay }: { card: KanbanCard; overlay?: boolean }) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: card.id });
  return (
    <div
      ref={overlay ? undefined : setNodeRef}
      style={overlay ? undefined : { transform: CSS.Transform.toString(transform), transition }}
      {...(overlay ? {} : { ...attributes, ...listeners })}
      className={cn(
        'surface focus-ring cursor-grab rounded-lg p-3 text-[13px] active:cursor-grabbing',
        isDragging && 'opacity-40',
        overlay && 'cursor-grabbing border-primary/60',
      )}
    >
      <div>{card.title}</div>
      {card.meta && <div className="mt-1.5 text-xs text-muted">{card.meta}</div>}
    </div>
  );
}

function Column({ column, cards }: { column: KanbanColumn; cards: KanbanCard[] }) {
  const { setNodeRef, isOver } = useDroppable({ id: column.id });
  return (
    <section
      aria-label={typeof column.title === 'string' ? column.title : undefined}
      className={cn(
        'glass flex w-72 shrink-0 flex-col rounded-xl p-2 transition-colors',
        isOver && 'border-primary/50',
      )}
    >
      <header className="flex items-center justify-between px-2 pb-2 pt-1 text-[13px] font-medium">
        {column.title}
        <span className="text-xs font-normal tabular-nums text-muted">{cards.length}</span>
      </header>
      <SortableContext items={cards.map((c) => c.id)} strategy={verticalListSortingStrategy}>
        <div ref={setNodeRef} className="flex min-h-16 flex-1 flex-col gap-2">
          {cards.map((c) => (
            <Card key={c.id} card={c} />
          ))}
          {cards.length === 0 && (
            <div className="flex flex-1 items-center justify-center rounded-lg border border-dashed border-line text-xs text-muted">
              拖到这里
            </div>
          )}
        </div>
      </SortableContext>
    </section>
  );
}

export interface KanbanProps {
  columns: KanbanColumn[];
  items: KanbanItems;
  onItemsChange: (items: KanbanItems) => void;
  className?: string;
}

/** 看板：卡片可在列内排序、跨列拖动。支持鼠标、触屏（长按）与键盘（空格拿起，方向键移动） */
export function Kanban({ columns, items, onItemsChange, className }: KanbanProps) {
  const sensors = useDndSensors();
  const [active, setActive] = useState<KanbanCard | null>(null);

  const start = ({ active: a }: DragStartEvent) =>
    setActive(
      Object.values(items)
        .flat()
        .find((c) => c.id === a.id) ?? null,
    );
  const over = ({ active: a, over: o }: DragOverEvent) => {
    if (!o) return;
    const from = findColumn(items, String(a.id)),
      to = findColumn(items, String(o.id));
    if (from && to && from !== to) onItemsChange(moveCard(items, String(a.id), String(o.id)));
  };
  const end = ({ active: a, over: o }: DragEndEvent) => {
    setActive(null);
    if (o && a.id !== o.id) onItemsChange(moveCard(items, String(a.id), String(o.id)));
  };

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCorners}
      onDragStart={start}
      onDragOver={over}
      onDragEnd={end}
      onDragCancel={() => setActive(null)}
      accessibility={dndAccessibility}
    >
      <div className={cn('flex gap-3 overflow-x-auto pb-2', className)}>
        {columns.map((c) => (
          <Column key={c.id} column={c} cards={items[c.id] ?? []} />
        ))}
      </div>
      {createPortal(<DragOverlay>{active ? <Card card={active} overlay /> : null}</DragOverlay>, document.body)}
    </DndContext>
  );
}
