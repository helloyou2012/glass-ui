import { NavigationMenu, NavigationMenuLink } from '../components/ui';
import { DocPage } from './DocPage';

export default function NavigationMenuDoc() {
  return (
    <DocPage
      title="NavigationMenu"
      description="站点顶部导航：既有普通链接，也有点击或悬停展开的面板。面板之间切换时，弹层的宽高会平滑过渡而不是闪烁；← → 在导航项之间移动。"
      demo={
        <NavigationMenu
          items={[
            {
              label: '产品',
              content: (
                <div className="flex flex-col">
                  <NavigationMenuLink href="#button" title="组件库" description="70 多个组件，每个都有文档和示例" />
                  <NavigationMenuLink href="#tpl-login" title="页面模板" description="登录、设置、仪表盘、列表详情" />
                </div>
              ),
            },
            {
              label: '开发者',
              content: (
                <div className="flex flex-col">
                  <NavigationMenuLink href="#start" title="快速开始" description="五分钟接入" />
                  <NavigationMenuLink href="#theme" title="主题定制" description="换主色、圆角、密度" />
                </div>
              ),
            },
            { label: '更新日志', href: '#changelog' },
          ]}
        />
      }
      demoCode={`<NavigationMenu
          items={[
            { label: "产品", content: <div className="flex flex-col"><NavigationMenuLink href="#button" title="组件库" description="70 多个组件，每个都有文档和示例" /><NavigationMenuLink href="#tpl-login" title="页面模板" description="登录、设置、仪表盘、列表详情" /></div> },
            { label: "开发者", content: <div className="flex flex-col"><NavigationMenuLink href="#start" title="快速开始" description="五分钟接入" /><NavigationMenuLink href="#theme" title="主题定制" description="换主色、圆角、密度" /></div> },
            { label: "更新日志", href: "#changelog" },
          ]}
        />`}
      code={`<NavigationMenu items={[
  { label: "产品", content: <NavigationMenuLink href="/a" title="组件库" description="…" /> },
  { label: "更新日志", href: "/changelog" },
]} />`}
      props={[
        { name: 'items', type: '{ label; href?; content? }[]', desc: '有 content 为展开面板，只有 href 为普通链接' },
        { name: 'NavigationMenuLink', type: '{ href; title; description? }', desc: '面板里的链接项' },
      ]}
    />
  );
}
