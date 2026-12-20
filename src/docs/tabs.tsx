import { Tabs } from '../components/ui';
import { DocPage } from './DocPage';

export default function TabsDoc() {
  return (
    <DocPage
      title="Tabs"
      description="基于 Base UI Tabs，选中背景用 motion 弹簧动画沿水平方向滑到目标标签。支持键盘方向键切换。"
      demo={
        <Tabs
          items={[
            { value: 'overview', label: '概览', content: '项目整体进度与关键指标。' },
            { value: 'issues', label: '问题', content: '12 个未解决问题。' },
            { value: 'settings', label: '设置', content: '管理成员与权限。' },
          ]}
        />
      }
      demoCode={`<Tabs
  items={[
    { value: "overview", label: "概览", content: "项目整体进度与关键指标。" },
    { value: "issues", label: "问题", content: "12 个未解决问题。" },
    { value: "settings", label: "设置", content: "管理成员与权限。" },
  ]}
/>`}
      code={`<Tabs items={[
  { value: "overview", label: "概览", content: "…" },
  { value: "issues", label: "问题", content: "…" },
]} />`}
      props={[
        { name: 'items', type: '{ value; label; content }[]', desc: '标签配置' },
        { name: 'defaultValue', type: 'string', def: '第一项', desc: '默认选中项' },
      ]}
    />
  );
}
