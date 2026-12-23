import { type ReactNode, useState } from 'react';
import { CopyButton, Segmented } from '../components/ui';
import { Highlight } from './Highlight';

export interface BlockPageProps {
  title: string;
  description: string;
  /** glass-ui add-block 使用的名称 */
  name: string;
  /** 模板源码（import xxx?raw） */
  source: string;
  highlights?: string[];
  children: ReactNode;
}

/** 页面模板的展示框：预览 / 源码切换，附 CLI 安装命令 */
export function BlockPage({ title, description, name, source, highlights, children }: BlockPageProps) {
  const [view, setView] = useState('preview');
  const cmd = `npx glass-ui add-block ${name}`;
  return (
    <article>
      <h1 className="text-2xl font-semibold tracking-tight">{title}</h1>
      <p className="mt-2 max-w-3xl text-muted">{description}</p>
      {highlights && (
        <ul className="mt-3 flex max-w-3xl list-disc flex-col gap-1 pl-5 text-[13px] text-muted">
          {highlights.map((h) => (
            <li key={h}>{h}</li>
          ))}
        </ul>
      )}

      <div className="mt-5 flex flex-wrap items-center gap-3">
        <div className="glass flex items-center gap-1 rounded-lg py-0.5 pl-3 pr-0.5 font-mono text-xs">
          {cmd}
          <CopyButton value={cmd} />
        </div>
        <Segmented
          size="sm"
          value={view}
          onValueChange={setView}
          options={[
            { value: 'preview', label: '预览' },
            { value: 'source', label: '源码' },
          ]}
        />
      </div>

      <div className="glass mt-4 overflow-hidden rounded-xl">
        {view === 'preview' ? (
          <div data-testid="block-preview">{children}</div>
        ) : (
          <div data-testid="block-source">
            <Highlight code={source} className="max-h-[620px] overflow-auto" />
          </div>
        )}
      </div>
      <p className="mt-3 text-xs text-muted">
        模板的响应式布局按浏览器窗口宽度切换；想看手机效果，请在手机上打开这个页面，或缩窄浏览器窗口。
      </p>
    </article>
  );
}
