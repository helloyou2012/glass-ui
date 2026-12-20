import { Button, Spinner } from '../components/ui';
import { DocPage } from './DocPage';

export default function SpinnerDoc() {
  return (
    <DocPage
      title="Spinner"
      description="加载指示。按钮的 loading 属性已内置它，独立使用时用于区块或页面加载。"
      demo={
        <>
          <Spinner size="sm" />
          <Spinner />
          <Spinner size="lg" />
          <Button loading>保存中</Button>
        </>
      }
      demoCode={`<Spinner size="sm" />
<Spinner />
<Spinner size="lg" />
<Button loading>保存中</Button>`}
      code={`<Spinner size="lg" />`}
      props={[{ name: 'size', type: '"sm" | "md" | "lg"', def: '"md"', desc: '尺寸' }]}
    />
  );
}
