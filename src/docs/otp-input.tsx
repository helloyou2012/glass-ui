import { useState } from 'react';
import { OtpInput } from '../components/ui';
import { DocPage } from './DocPage';

export default function OtpInputDoc() {
  const [v, setV] = useState('');
  const [done, setDone] = useState<string | null>(null);
  return (
    <DocPage
      title="OtpInput"
      description="验证码输入：输入自动跳格，Backspace 回退，支持粘贴整串，自动过滤非数字，并带 autocomplete=one-time-code 以便短信自动填充。"
      demo={
        <div>
          <OtpInput
            value={v}
            onValueChange={(x) => {
              setV(x);
              setDone(null);
            }}
            onComplete={setDone}
          />
          <p className="mt-3 text-xs text-muted">{done ? `已输入：${done}` : '请输入 6 位验证码'}</p>
        </div>
      }
      demoCode={`const [v, setV] = useState("");
const [done, setDone] = useState<string | null>(null);

<div>
  <OtpInput
    value={v}
    onValueChange={(x) => {
      setV(x);
      setDone(null);
    }}
    onComplete={setDone}
  />
  <p className="mt-3 text-xs text-muted">{done ? \`已输入：\${done}\` : "请输入 6 位验证码"}</p>
</div>`}
      code={`<OtpInput length={6} value={code} onValueChange={setCode} onComplete={verify} />`}
      props={[
        { name: 'length', type: 'number', def: '6', desc: '位数' },
        { name: 'value / onValueChange', type: 'string / fn', desc: '受控值' },
        { name: 'onComplete', type: '(value: string) => void', desc: '填满时触发' },
        { name: 'invalid', type: 'boolean', def: 'false', desc: '错误态' },
      ]}
    />
  );
}
