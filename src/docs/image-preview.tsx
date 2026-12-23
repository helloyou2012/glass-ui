import { ImagePreview } from '../components/ui';
import { DocPage } from './DocPage';

const svg = (a: string, b: string, t: string) =>
  `data:image/svg+xml;utf8,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' width='800' height='500'><defs><linearGradient id='g' x1='0' y1='0' x2='1' y2='1'><stop offset='0' stop-color='${a}'/><stop offset='1' stop-color='${b}'/></linearGradient></defs><rect width='800' height='500' fill='url(#g)'/><text x='400' y='270' font-size='64' text-anchor='middle' fill='white' font-family='sans-serif'>${t}</text></svg>`)}`;

export default function ImagePreviewDoc() {
  return (
    <DocPage
      title="ImagePreview"
      description="点击缩略图打开大图：深色模糊遮罩，点击大图或右上角按钮放大 / 还原，Esc 关闭。缩略图是一个带“预览图片：…”名称的按钮，键盘可达。"
      demo={
        <div className="flex gap-3">
          {[
            ['#3d6bf5', '#38bdf8', '封面'],
            ['#7c5cf5', '#f472b6', '设计稿'],
            ['#1f9d55', '#2dd4bf', '截图'],
          ].map(([a, b, t]) => (
            <ImagePreview key={t} src={svg(a, b, t)} alt={t} className="size-24" />
          ))}
        </div>
      }
      demoCode={`const svg = (a: string, b: string, t: string) => \`data:image/svg+xml;utf8,\${encodeURIComponent(\`<svg xmlns='http://www.w3.org/2000/svg' width='800' height='500'><defs><linearGradient id='g' x1='0' y1='0' x2='1' y2='1'><stop offset='0' stop-color='\${a}'/><stop offset='1' stop-color='\${b}'/></linearGradient></defs><rect width='800' height='500' fill='url(#g)'/><text x='400' y='270' font-size='64' text-anchor='middle' fill='white' font-family='sans-serif'>\${t}</text></svg>\`)}\`;

<div className="flex gap-3">{[["#3d6bf5", "#38bdf8", "封面"], ["#7c5cf5", "#f472b6", "设计稿"], ["#1f9d55", "#2dd4bf", "截图"]].map(([a, b, t]) => <ImagePreview key={t} src={svg(a, b, t)} alt={t} className="size-24" />)}</div>`}
      code={`<ImagePreview src="/cover.png" alt="封面" className="size-24" />`}
      props={[
        { name: 'src / alt', type: 'string', desc: '图片地址与替代文本（同时用作预览按钮的名称）' },
        { name: 'className / imgClassName', type: 'string', desc: '缩略图容器与图片的样式' },
        { name: 'children', type: 'ReactNode', desc: '自定义缩略图内容，替代默认的 img' },
      ]}
    />
  );
}
