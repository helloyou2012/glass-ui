import { Card, Container, Grid, Stack } from '../components/ui';
import { DocPage } from './DocPage';

const Box = ({ n }: { n: number }) => (
  <Card className="flex h-12 items-center justify-center text-[13px] text-muted">{n}</Card>
);

export default function LayoutDoc() {
  return (
    <DocPage
      title="Layout"
      description="三个布局原语。间距单位是 4px：gap={3} 即 12px。Stack 做一维排布，Grid 做二维，Container 限制内容最大宽度并居中。"
      demo={
        <div className="flex w-full flex-col gap-6">
          <div>
            <div className="mb-2 text-xs text-muted">Stack · row · gap 2</div>
            <Stack direction="row" gap={2}>
              <Box n={1} />
              <Box n={2} />
              <Box n={3} />
            </Stack>
          </div>
          <div>
            <div className="mb-2 text-xs text-muted">Grid · cols 3</div>
            <Grid cols={3}>
              {[1, 2, 3, 4, 5, 6].map((n) => (
                <Box key={n} n={n} />
              ))}
            </Grid>
          </div>
          <div>
            <div className="mb-2 text-xs text-muted">Grid · minChildWidth 120（自动换行）</div>
            <Grid minChildWidth={120}>
              {[1, 2, 3, 4, 5].map((n) => (
                <Box key={n} n={n} />
              ))}
            </Grid>
          </div>
          <div>
            <div className="mb-2 text-xs text-muted">Container · size sm</div>
            <Container size="sm" className="glass rounded-xl py-3 text-center text-[13px] text-muted">
              内容最大 672px，水平居中
            </Container>
          </div>
        </div>
      }
      demoCode={`const Box = ({ n }: { n: number }) => (
  <Card className="flex h-12 items-center justify-center text-[13px] text-muted">{n}</Card>
);

<div className="flex w-full flex-col gap-6">
  <div>
    <div className="mb-2 text-xs text-muted">Stack · row · gap 2</div>
    <Stack direction="row" gap={2}>
      <Box n={1} />
      <Box n={2} />
      <Box n={3} />
    </Stack>
  </div>
  <div>
    <div className="mb-2 text-xs text-muted">Grid · cols 3</div>
    <Grid cols={3}>
      {[1, 2, 3, 4, 5, 6].map((n) => (
        <Box key={n} n={n} />
      ))}
    </Grid>
  </div>
  <div>
    <div className="mb-2 text-xs text-muted">Grid · minChildWidth 120（自动换行）</div>
    <Grid minChildWidth={120}>
      {[1, 2, 3, 4, 5].map((n) => (
        <Box key={n} n={n} />
      ))}
    </Grid>
  </div>
  <div>
    <div className="mb-2 text-xs text-muted">Container · size sm</div>
    <Container size="sm" className="glass rounded-xl py-3 text-center text-[13px] text-muted">
      内容最大 672px，水平居中
    </Container>
  </div>
</div>`}
      code={`<Stack direction="row" gap={2} align="center" justify="between">…</Stack>
<Grid cols={3} gap={4}>…</Grid>
<Grid minChildWidth={240}>…</Grid>
<Container size="lg">…</Container>`}
      props={[
        {
          name: 'Stack.direction / gap',
          type: '"row" | "column" / number',
          def: '"column" / 3',
          desc: '方向与间距（×4px）',
        },
        { name: 'Stack.align / justify / wrap', type: '见源码', desc: '对齐、分布与换行' },
        { name: 'Grid.cols', type: 'number', desc: '固定列数' },
        { name: 'Grid.minChildWidth', type: 'number', desc: '每列最小宽度（px），自动按容器宽度换行' },
        {
          name: 'Container.size',
          type: '"sm" | "md" | "lg" | "xl"',
          def: '"lg"',
          desc: '最大宽度 672 / 896 / 1152 / 1280px',
        },
      ]}
    />
  );
}
