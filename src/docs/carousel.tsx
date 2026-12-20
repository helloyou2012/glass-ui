import { Carousel } from '../components/ui';
import { DocPage } from './DocPage';

const Slide = ({ n, tone }: { n: number; tone: string }) => (
  <div
    className="flex h-40 items-center justify-center rounded-xl text-2xl font-semibold"
    style={{ background: `color-mix(in srgb, ${tone} 22%, var(--surface))` }}
  >
    {n}
  </div>
);

export default function CarouselDoc() {
  return (
    <DocPage
      title="Carousel"
      description="基于 CSS scroll-snap：触屏滑动、左右按钮、底部圆点三种方式切换，没有 JS 动画依赖。"
      demo={
        <Carousel className="w-full max-w-md">
          <Slide n={1} tone="var(--primary)" />
          <Slide n={2} tone="#38bdf8" />
          <Slide n={3} tone="#818cf8" />
          <Slide n={4} tone="#2dd4bf" />
        </Carousel>
      }
      demoCode={`const Slide = ({ n, tone }: { n: number; tone: string }) => (
  <div
    className="flex h-40 items-center justify-center rounded-xl text-2xl font-semibold"
    style={{ background: \`color-mix(in srgb, \${tone} 22%, var(--surface))\` }}
  >
    {n}
  </div>
);

<Carousel className="w-full max-w-md">
  <Slide n={1} tone="var(--primary)" />
  <Slide n={2} tone="#38bdf8" />
  <Slide n={3} tone="#818cf8" />
  <Slide n={4} tone="#2dd4bf" />
</Carousel>`}
      code={`<Carousel>
  <Slide /> <Slide /> <Slide />
</Carousel>`}
      props={[{ name: 'children', type: 'ReactNode[]', desc: '每个子元素是一张幻灯片，宽度占满容器' }]}
    />
  );
}
