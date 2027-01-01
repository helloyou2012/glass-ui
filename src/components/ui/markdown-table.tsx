import { Download } from 'lucide-react';
import { type ComponentProps, useRef, useState } from 'react';
import { download, toCsv, toTsv } from '../../lib/markdown-utils';
import { Button } from './button';
import { CopyButton } from './copy-button';

/** Markdown 表格：支持复制（可直接粘贴到表格软件）和下载 CSV */
export function MarkdownTable(props: ComponentProps<'table'>) {
  const ref = useRef<HTMLTableElement>(null);
  const [tsv, setTsv] = useState('');
  const rows = () =>
    Array.from(ref.current?.rows ?? [], (r) => Array.from(r.cells, (c) => c.textContent?.trim() ?? ''));
  return (
    <div className="gl-block">
      {/* 悬停或聚焦时先取好内容，点击复制时即可使用 */}
      <div
        role="toolbar"
        aria-label="表格操作"
        className="flex justify-end gap-1"
        onPointerEnter={() => setTsv(toTsv(rows()))}
        onFocus={() => setTsv(toTsv(rows()))}
      >
        <CopyButton value={tsv} label="复制表格" />
        <Button
          variant="ghost"
          size="sm"
          aria-label="下载 CSV"
          title="下载 CSV"
          icon={<Download className="size-3.5" />}
          // BOM 让 Excel 按 UTF-8 打开中文
          onClick={() =>
            download('table.csv', new Blob([`\uFEFF${toCsv(rows())}`], { type: 'text/csv;charset=utf-8' }))
          }
        />
      </div>
      <div className="overflow-x-auto">
        <table ref={ref} {...props} />
      </div>
    </div>
  );
}
