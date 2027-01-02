import { Code, Download, FileCode, Image } from 'lucide-react';
import { useEffect, useId, useState } from 'react';
import { download } from '../../lib/markdown-utils';
import { useTheme } from '../../lib/theme';
import { CodeBlock } from './code-block';
import { CopyButton } from './copy-button';
import { BlockAction, MarkdownBlock } from './markdown-block';
import { Menu } from './menu';
import { Tooltip } from './tooltip';

/** 渲染结果缓存：组件重新挂载时直接显示，不会先闪一下源码 */
const cache = new Map<string, string>();
const remember = (key: string, svg: string) => {
  cache.set(key, svg);
  if (cache.size > 50) cache.delete(cache.keys().next().value ?? '');
};

/** SVG 转 2 倍清晰度的 PNG */
async function toPng(svg: string, background: string) {
  const el = new DOMParser().parseFromString(svg, 'image/svg+xml').documentElement;
  const [, , w = 800, h = 600] = (el.getAttribute('viewBox') ?? '').split(/\s+/).map(Number);
  el.setAttribute('width', String(w));
  el.setAttribute('height', String(h));
  const img = new window.Image();
  img.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(new XMLSerializer().serializeToString(el))}`;
  await img.decode();
  const canvas = document.createElement('canvas');
  canvas.width = w * 2;
  canvas.height = h * 2;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('canvas 不可用');
  ctx.fillStyle = background;
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
  return new Promise<Blob>((resolve, reject) => canvas.toBlob((b) => (b ? resolve(b) : reject(new Error('导出失败')))));
}

/** Mermaid 图表：按需加载，可复制源码、下载 SVG / PNG */
export function Mermaid({ code }: { code: string }) {
  const id = `mmd-${useId().replace(/[^a-zA-Z0-9]/g, '')}`;
  const dark = useTheme().resolved === 'dark';
  const key = `${dark}\n${code}`;
  const [svg, setSvg] = useState(() => cache.get(key) ?? '');
  const [failed, setFailed] = useState(false);
  const [source, setSource] = useState(false);
  const [notice, setNotice] = useState('');

  useEffect(() => {
    let alive = true;
    const cached = cache.get(key);
    if (cached) {
      setSvg(cached);
      setFailed(false);
      return;
    }
    // 流式输出时源码频繁变化，稍等再渲染
    const timer = setTimeout(async () => {
      try {
        const { default: mermaid } = await import('mermaid');
        // htmlLabels 不在类型声明里，所以先赋给变量再传入
        const config = {
          startOnLoad: false,
          securityLevel: 'strict' as const,
          theme: dark ? ('dark' as const) : ('default' as const),
          // 不用 HTML 标签：foreignObject 会让导出 PNG 失败
          htmlLabels: false,
        };
        mermaid.initialize(config);
        await mermaid.parse(code);
        const result = await mermaid.render(id, code);
        remember(key, result.svg);
        if (alive) {
          setSvg(result.svg);
          setFailed(false);
        }
      } catch {
        if (alive) setFailed(true);
      }
    }, 250);
    return () => {
      alive = false;
      clearTimeout(timer);
    };
  }, [code, dark, id, key]);

  const png = () =>
    toPng(svg, dark ? '#1b2130' : '#ffffff')
      .then((blob) => download('diagram.png', blob))
      .catch(() => setNotice('PNG 导出失败，请下载 SVG'));

  return (
    <MarkdownBlock
      title={notice || 'mermaid'}
      actions={
        <>
          <BlockAction
            label={source ? '查看图表' : '查看源码'}
            aria-pressed={source}
            icon={<Code className="size-3.5" />}
            onClick={() => setSource((v) => !v)}
          />
          <Tooltip content="复制图表源码">
            <CopyButton value={code} label="复制图表源码" />
          </Tooltip>
          <Menu
            trigger={
              <BlockAction label="下载图表" disabled={!svg || failed} icon={<Download className="size-3.5" />} />
            }
            items={[
              {
                label: '下载 SVG',
                icon: <FileCode />,
                onSelect: () => download('diagram.svg', new Blob([svg], { type: 'image/svg+xml' })),
              },
              { label: '下载 PNG', icon: <Image />, onSelect: () => void png() },
            ]}
          />
        </>
      }
    >
      {failed && <p className="px-3 pt-2 text-xs text-danger">图表语法有误，显示源码</p>}
      {source || failed || !svg ? (
        <CodeBlock code={code} copyable={false} />
      ) : (
        // securityLevel: strict 下 mermaid 会清洗输出
        <div
          role="img"
          aria-label="mermaid 图表"
          className="flex justify-center overflow-x-auto p-3 [&>svg]:max-w-full"
          // biome-ignore lint/security/noDangerouslySetInnerHtml: 内容来自 mermaid 的清洗结果
          dangerouslySetInnerHTML={{ __html: svg }}
        />
      )}
    </MarkdownBlock>
  );
}
