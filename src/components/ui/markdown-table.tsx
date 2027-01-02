import { Download } from 'lucide-react';
import { type ComponentProps, useContext, useRef, useState } from 'react';
import { download, toCsv, toTsv } from '../../lib/markdown-utils';
import { CopyButton } from './copy-button';
import { BlockAction, BlockPending, MarkdownBlock } from './markdown-block';
import { Tooltip } from './tooltip';

/** Markdown 表格：支持复制（可直接粘贴到表格软件）和下载 CSV */
export function MarkdownTable(props: ComponentProps<'table'>) {
  const ref = useRef<HTMLTableElement>(null);
  const busy = useContext(BlockPending);
  const [tsv, setTsv] = useState('');
  const rows = () =>
    Array.from(ref.current?.rows ?? [], (r) => Array.from(r.cells, (c) => c.textContent?.trim() ?? ''));
  const prepare = () => setTsv(toTsv(rows()));
  return (
    <MarkdownBlock
      title="表格"
      actions={
        // 悬停或聚焦时先取好内容，点击复制时即可使用
        <div role="toolbar" aria-label="表格操作" className="flex gap-0.5" onPointerEnter={prepare} onFocus={prepare}>
          <Tooltip content="复制表格">
            <CopyButton value={tsv} label="复制表格" disabled={busy} />
          </Tooltip>
          <BlockAction
            label="下载 CSV"
            disabled={busy}
            icon={<Download className="size-3.5" />}
            // BOM 让 Excel 按 UTF-8 打开中文
            onClick={() =>
              download('table.csv', new Blob([`\uFEFF${toCsv(rows())}`], { type: 'text/csv;charset=utf-8' }))
            }
          />
        </div>
      }
    >
      <div className="overflow-x-auto">
        <table ref={ref} {...props} />
      </div>
    </MarkdownBlock>
  );
}
