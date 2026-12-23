import { Popover as BasePopover } from '@base-ui/react/popover';
import { type KeyboardEvent, type PointerEvent, useEffect, useRef, useState } from 'react';
import { cn } from '../../lib/cn';
import { type HSV, hexToHsv, hsvToHex, isHex, normalizeHex } from '../../lib/color';
import { popupCls } from '../../lib/styles';
import { Input } from './input';

const clamp = (n: number, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, n));
export const defaultPresets = ['#3d6bf5', '#0a8fb3', '#7c5cf5', '#1f9d55', '#e5484d', '#f59e0b', '#ec4899', '#64748b'];

function useDrag(onMove: (x: number, y: number) => void) {
  const ref = useRef<HTMLDivElement>(null);
  const handle = (e: PointerEvent) => {
    const el = ref.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    onMove(clamp((e.clientX - r.left) / r.width), clamp((e.clientY - r.top) / r.height));
  };
  return {
    ref,
    onPointerDown: (e: PointerEvent) => {
      e.currentTarget.setPointerCapture(e.pointerId);
      handle(e);
    },
    onPointerMove: (e: PointerEvent) => {
      if (e.buttons & 1) handle(e);
    },
  };
}

export interface ColorPickerProps {
  /** 十六进制颜色，如 #3d6bf5 */
  value: string;
  onValueChange?: (hex: string) => void;
  presets?: string[];
  className?: string;
}

/** 取色面板（可内嵌使用）：饱和度/明度区域 + 色相条 + 十六进制输入 + 预设色 */
export function ColorPickerPanel({ value, onValueChange, presets = defaultPresets, className }: ColorPickerProps) {
  const [hsv, setHsv] = useState<HSV>(() => hexToHsv(value));
  const [text, setText] = useState(value);

  useEffect(() => {
    setHsv((cur) => (hsvToHex(cur).toLowerCase() === value.toLowerCase() ? cur : hexToHsv(value)));
    setText((t) => (isHex(t) && normalizeHex(t) === value.toLowerCase() ? t : value));
  }, [value]);

  const update = (n: HSV, hex = hsvToHex(n), syncText = true) => {
    setHsv(n);
    if (syncText) setText(hex);
    onValueChange?.(hex);
  };
  const area = useDrag((x, y) => update({ ...hsv, s: x, v: 1 - y }));
  const hue = useDrag((x) => update({ ...hsv, h: Math.round(x * 360) }));

  const onAreaKey = (e: KeyboardEvent) => {
    const step = e.shiftKey ? 0.1 : 0.01;
    const d: Record<string, Partial<HSV>> = {
      ArrowLeft: { s: clamp(hsv.s - step) },
      ArrowRight: { s: clamp(hsv.s + step) },
      ArrowUp: { v: clamp(hsv.v + step) },
      ArrowDown: { v: clamp(hsv.v - step) },
    };
    if (d[e.key]) {
      e.preventDefault();
      update({ ...hsv, ...d[e.key] });
    }
  };
  const onHueKey = (e: KeyboardEvent) => {
    const step = e.shiftKey ? 15 : 1;
    if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
      e.preventDefault();
      update({ ...hsv, h: clamp(hsv.h + (e.key === 'ArrowRight' ? step : -step), 0, 360) });
    }
  };

  return (
    <div className={cn('w-60 select-none', className)}>
      <div
        {...area}
        role="slider"
        tabIndex={0}
        aria-label="饱和度与明度"
        aria-valuetext={`饱和度 ${Math.round(hsv.s * 100)}%，明度 ${Math.round(hsv.v * 100)}%`}
        aria-valuenow={Math.round(hsv.s * 100)}
        onKeyDown={onAreaKey}
        className="focus-ring relative h-36 w-full cursor-crosshair touch-none rounded-lg"
        style={{
          background: `linear-gradient(to top, #000, transparent), linear-gradient(to right, #fff, hsl(${hsv.h} 100% 50%))`,
        }}
      >
        <i
          className="pointer-events-none absolute size-3.5 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white"
          style={{
            left: `${hsv.s * 100}%`,
            top: `${(1 - hsv.v) * 100}%`,
            background: hsvToHex(hsv),
            outline: '1px solid rgba(0,0,0,.35)',
          }}
        />
      </div>
      <div
        {...hue}
        role="slider"
        tabIndex={0}
        aria-label="色相"
        aria-valuemin={0}
        aria-valuemax={360}
        aria-valuenow={hsv.h}
        onKeyDown={onHueKey}
        className="focus-ring relative mt-3 h-3 w-full cursor-pointer touch-none rounded-full"
        style={{ background: 'linear-gradient(to right, #f00, #ff0, #0f0, #0ff, #00f, #f0f, #f00)' }}
      >
        <i
          className="pointer-events-none absolute top-1/2 size-4 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white"
          style={{
            left: `${(hsv.h / 360) * 100}%`,
            background: `hsl(${hsv.h} 100% 50%)`,
            outline: '1px solid rgba(0,0,0,.35)',
          }}
        />
      </div>
      <div className="mt-3 flex items-center gap-2">
        <i className="size-8 shrink-0 rounded-lg border border-line" style={{ background: hsvToHex(hsv) }} />
        <Input
          aria-label="十六进制颜色"
          value={text}
          invalid={!isHex(text)}
          onChange={(e) => {
            const v = e.target.value;
            setText(v);
            if (/^#[0-9a-f]{6}$/i.test(v)) update(hexToHsv(v), normalizeHex(v), false); // 输入中不改写文本
          }}
          onBlur={() => {
            if (isHex(text)) update(hexToHsv(text), normalizeHex(text));
            else setText(value);
          }}
          className="flex-1 font-mono"
        />
      </div>
      {presets.length > 0 && (
        <div className="mt-3 flex flex-wrap gap-1.5">
          {presets.map((c) => (
            <button
              key={c}
              type="button"
              aria-label={c}
              onClick={() => update(hexToHsv(c), normalizeHex(c))}
              className={cn(
                'focus-ring size-6 rounded-md border',
                c.toLowerCase() === value.toLowerCase() ? 'border-fg' : 'border-line',
              )}
              style={{ background: c }}
            />
          ))}
        </div>
      )}
    </div>
  );
}

/** 点击色块弹出取色面板 */
export function ColorPicker({ id, ...props }: ColorPickerProps & { id?: string }) {
  return (
    <BasePopover.Root>
      <BasePopover.Trigger
        id={id}
        className="focus-ring glass inline-flex h-(--control-md) items-center gap-2 rounded-lg px-2.5 text-[13px]"
      >
        <i className="size-4 rounded border border-line" style={{ background: props.value }} />
        <span className="font-mono">{props.value}</span>
      </BasePopover.Trigger>
      <BasePopover.Portal>
        <BasePopover.Positioner sideOffset={6} align="start" className="z-50">
          <BasePopover.Popup className={cn(popupCls, 'rounded-xl p-3')}>
            <ColorPickerPanel {...props} />
          </BasePopover.Popup>
        </BasePopover.Positioner>
      </BasePopover.Portal>
    </BasePopover.Root>
  );
}
