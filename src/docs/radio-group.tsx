import { RadioGroup } from '../components/ui';
import { DocPage } from './DocPage';

export default function RadioGroupDoc() {
  return (
    <DocPage
      title="RadioGroup"
      description="基于 Base UI RadioGroup，方向键切换选项，选中圆点带弹入动效。"
      demo={
        <RadioGroup
          defaultValue="pro"
          options={[
            { value: 'free', label: '免费版', description: '适合个人试用' },
            { value: 'pro', label: '专业版', description: '无限项目与协作' },
            { value: 'team', label: '团队版', description: 'SSO 与审计日志' },
          ]}
        />
      }
      demoCode={`<RadioGroup
  defaultValue="pro"
  options={[
    { value: "free", label: "免费版", description: "适合个人试用" },
    { value: "pro", label: "专业版", description: "无限项目与协作" },
    { value: "team", label: "团队版", description: "SSO 与审计日志" },
  ]}
/>`}
      code={`<RadioGroup
  defaultValue="pro"
  options={[{ value: "free", label: "免费版", description: "适合个人试用" }, …]}
  onValueChange={console.log}
/>`}
      props={[
        { name: 'options', type: '{ value; label; description? }[]', desc: '选项' },
        { name: 'value / defaultValue', type: 'string', desc: '受控 / 非受控' },
        { name: 'onValueChange', type: '(value: string) => void', desc: '变化回调' },
      ]}
    />
  );
}
