import { useState } from 'react';
import { Rating } from '../components/ui';
import { DocPage } from './DocPage';

export default function RatingDoc() {
  const [v, setV] = useState(3);
  return (
    <DocPage
      title="Rating"
      description="星级评分，悬停预览，再次点击同一颗可取消。语义是 radiogroup，每颗星有“N 星”的可访问名称。"
      demo={
        <>
          <Rating value={v} onValueChange={setV} />
          <Rating value={4} readOnly />
        </>
      }
      demoCode={`const [v, setV] = useState(3);

<>
  <Rating value={v} onValueChange={setV} />
  <Rating value={4} readOnly />
</>`}
      code={`<Rating value={score} onValueChange={setScore} />
<Rating value={4} readOnly />`}
      props={[
        { name: 'value / onValueChange', type: 'number / fn', desc: '受控值，0 表示未评分' },
        { name: 'max', type: 'number', def: '5', desc: '星数' },
        { name: 'readOnly', type: 'boolean', def: 'false', desc: '只读展示' },
      ]}
    />
  );
}
