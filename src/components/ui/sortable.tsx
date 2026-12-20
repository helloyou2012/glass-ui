import {
  type Announcements,
  closestCenter,
  DndContext,
  type DragEndEvent,
  KeyboardSensor,
  MouseSensor,
  TouchSensor,
  useSensor,
  useSensors,
} from '@dnd-kit/core';
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { GripVertical } from 'lucide-react';
import type { ReactNode } from 'react';
import { cn } from '../../lib/cn';

const pos = (o: { data: { current?: { sortable?: { index: number } } } } | null) =>
  (o?.data.current?.sortable?.index ?? 0) + 1;
/** 中文的屏幕阅读器播报与操作说明，SortableList 与 Kanban 共用 */
export const dndAccessibility = {
  screenReaderInstructions: { draggable: '按空格键拿起，用方向键移动，再按空格键放下，按 Esc 取消。' },
  announcements: {
    onDragStart: () => '已拿起项目',
    onDragOver: ({ over }) => (over ? `项目已移动到第 ${pos(over)} 位` : '项目不在可放置区域'),
    onDragEnd: ({ over }) => (over ? `项目已放到第 ${pos(over)} 位` : '已放下项目'),
    onDragCancel: () => '已取消拖动',
  } satisfies Announcements,
};

export function useDndSensors() {
  return useSensors(
    useSensor(MouseSensor, { activationConstraint: { distance: 4 } }),
    useSensor(TouchSensor, { activationConstraint: { delay: 200, tolerance: 6 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  );
}

export interface SortableItem {
  id: string;
  content: ReactNode;
}
export interface SortableListProps {
  items: SortableItem[];
  onItemsChange: (items: SortableItem[]) => void;
  className?: string;
}

function Row({ item }: { item: SortableItem }) {
  const { attributes, listeners, setNodeRef, setActivatorNodeRef, transform, transition, isDragging } = useSortable({
    id: item.id,
  });
  return (
    <li
      ref={setNodeRef}
      style={{ transform: CSS.Transform.toString(transform), transition }}
      className={cn(
        'glass flex items-center gap-2 rounded-lg px-2 py-1.5 text-[13px]',
        isDragging && 'relative z-10 border-primary/60 bg-glass-strong',
      )}
    >
      <button
        type="button"
        ref={setActivatorNodeRef}
        {...attributes}
        {...listeners}
        aria-label="拖动排序"
        className="focus-ring touch-none cursor-grab rounded p-1 text-muted hover:text-fg active:cursor-grabbing"
      >
        <GripVertical className="size-4" />
      </button>
      <div className="min-w-0 flex-1">{item.content}</div>
    </li>
  );
}

/** 可拖拽排序的列表：拖动手柄，或聚焦手柄后按空格 + 方向键 */
export function SortableList({ items, onItemsChange, className }: SortableListProps) {
  const sensors = useDndSensors();
  const end = ({ active, over }: DragEndEvent) => {
    if (!over || active.id === over.id) return;
    onItemsChange(
      arrayMove(
        items,
        items.findIndex((i) => i.id === active.id),
        items.findIndex((i) => i.id === over.id),
      ),
    );
  };
  return (
    <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={end} accessibility={dndAccessibility}>
      <SortableContext items={items.map((i) => i.id)} strategy={verticalListSortingStrategy}>
        <ul className={cn('flex flex-col gap-1.5', className)}>
          {items.map((i) => (
            <Row key={i.id} item={i} />
          ))}
        </ul>
      </SortableContext>
    </DndContext>
  );
}
