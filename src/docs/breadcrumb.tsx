import { Breadcrumb } from '../components/ui';
import { DocPage } from './DocPage';

export default function BreadcrumbDoc() {
  return (
    <DocPage
      title="Breadcrumb"
      description="面包屑导航，最后一项为当前页。"
      demo={
        <Breadcrumb
          items={[{ label: '工作区', href: '#start' }, { label: '项目', href: '#start' }, { label: '官网改版' }]}
        />
      }
      demoCode={`<Breadcrumb
  items={[
    { label: "工作区", href: "#start" },
    { label: "项目", href: "#start" },
    { label: "官网改版" },
  ]}
/>`}
      code={`<Breadcrumb items={[
  { label: "工作区", href: "/" },
  { label: "项目", href: "/projects" },
  { label: "官网改版" },
]} />`}
      props={[{ name: 'items', type: '{ label; href? }[]', desc: '路径，最后一项不可点击' }]}
    />
  );
}
