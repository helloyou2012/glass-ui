import { CitationList, useToast } from '../components/ui';
import { DocPage } from './DocPage';

const citations = [
  {
    id: '1',
    title: '毛玻璃降级与性能',
    url: 'https://glass-ui.dev/glass-fallback',
    source: 'glass-ui.dev',
    logo: 'https://glass-ui.dev/favicon.ico',
    snippet: '系统开启“降低透明度”或不支持 backdrop-filter 时，会去掉模糊并换成不透明底色。',
  },
  {
    id: '2',
    title: 'backdrop-filter - CSS',
    url: 'https://developer.mozilla.org/docs/Web/CSS/backdrop-filter',
    source: 'MDN Web Docs',
    logo: 'https://developer.mozilla.org/favicon.ico',
    snippet: 'backdrop-filter 属性用于对元素背后的区域应用图形效果，如模糊或颜色偏移。',
  },
  {
    id: '3',
    title: '设计令牌',
    source: 'Glass UI 文档',
    snippet: '颜色全部是 CSS 变量：浅色定义在 :root，深色定义在 .dark。',
  },
];

function Demo() {
  const { toast } = useToast();
  return (
    <div className="flex flex-col gap-3">
      <CitationList items={citations} onSelect={(c) => toast({ title: `打开引用 ${c.title}`, type: 'info' })} />
      <CitationList items={citations.map((c) => ({ ...c, id: `link-${c.id}` }))} title="外部来源" maxIcons={2} />
    </div>
  );
}

export default function CitationListDoc() {
  return (
    <DocPage
      title="CitationList"
      description="AI 回答的引用来源：圆形网站 logo 紧挨着展示，旁边显示来源数量，超出 maxIcons 时以 +N 收起；悬停或键盘聚焦弹出详细列表（标题、来源、摘要）。传 onSelect 时列表项渲染为按钮，否则有 url 的项渲染为外链。"
      demo={<Demo />}
      demoCode={`const citations = [
  { id: "1", title: "毛玻璃降级与性能", url: "https://glass-ui.dev/glass-fallback", source: "glass-ui.dev", logo: "https://glass-ui.dev/favicon.ico", snippet: "系统开启“降低透明度”时……" },
  { id: "2", title: "backdrop-filter - CSS", url: "https://developer.mozilla.org/docs/Web/CSS/backdrop-filter", source: "MDN Web Docs", logo: "https://developer.mozilla.org/favicon.ico" },
];

<CitationList items={citations} onSelect={(c) => openSource(c)} />`}
      code={`<CitationList
  items={answer.citations}
  title="引用来源"
  maxIcons={4}
  onSelect={(c) => openPreview(c)}
/>`}
      props={[
        { name: 'items', type: 'CitationItem[]', desc: 'id、title，可选 url、source、snippet、logo' },
        { name: 'title', type: 'ReactNode', def: '"引用来源"', desc: '弹出列表标题，也是触发器无障碍名称前缀' },
        { name: 'onSelect', type: '(item) => void', desc: '传了则列表项渲染为按钮；否则有 url 时渲染为外链' },
        { name: 'maxIcons', type: 'number', def: '4', desc: '触发器最多展示的 logo 数量，超出显示 +N' },
        { name: 'className', type: 'string', desc: '弹出列表的额外样式' },
      ]}
    />
  );
}
