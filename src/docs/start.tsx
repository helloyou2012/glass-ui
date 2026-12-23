import { Card, CardDescription, CardTitle } from '../components/ui';
import { DocPage } from './DocPage';

export default function StartDoc() {
  return (
    <DocPage
      title="快速开始"
      description="Glass UI 基于 Base UI（无样式行为层）、Tailwind CSS v4、motion 与 lucide 构建，视觉为统一的毛玻璃质感，内置雾蓝、青、紫、绿、橙、玫红、石墨七套配色主题。"
      demo={
        <div className="grid w-full gap-3 sm:grid-cols-3">
          {[
            ['Base UI', '无障碍与交互行为'],
            ['Tailwind v4', 'CSS 变量驱动的主题'],
            ['motion', '弹簧动效'],
          ].map(([t, d]) => (
            <Card key={t} strong>
              <CardTitle>{t}</CardTitle>
              <CardDescription>{d}</CardDescription>
            </Card>
          ))}
        </div>
      }
      demoCode={`<div className="grid w-full gap-3 sm:grid-cols-3">
  {[
    ["Base UI", "无障碍与交互行为"],
    ["Tailwind v4", "CSS 变量驱动的主题"],
    ["motion", "弹簧动效"],
  ].map(([t, d]) => (
    <Card key={t} strong>
      <CardTitle>{t}</CardTitle>
      <CardDescription>{d}</CardDescription>
    </Card>
  ))}
</div>`}
      code={`// main.tsx
import { ThemeProvider } from "./lib/theme";
import { TooltipProvider } from "./components/ui";
import "./styles.css";

<ThemeProvider>
  <TooltipProvider>
    <App />
  </TooltipProvider>
</ThemeProvider>

// 主题：给 <html> 加 .dark 即切换深色。
// 令牌：--bg --fg --primary --glass --line 等定义在 styles.css。
// 工具类：.glass  .glass-strong  .focus-ring`}
    />
  );
}
