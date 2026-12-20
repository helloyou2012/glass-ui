import { Badge, Timeline } from '../components/ui';

export default function ChangelogDoc() {
  return (
    <article className="mx-auto w-full max-w-3xl">
      <h1 className="text-2xl font-semibold tracking-tight">更新日志</h1>
      <p className="mt-2 text-muted">版本号遵循语义化版本。0.x 阶段，组件的属性可能调整。</p>
      <div className="mt-8">
        <Timeline
          items={[
            {
              title: (
                <>
                  v0.1.0{' '}
                  <Badge tone="blue" className="ml-1">
                    当前
                  </Badge>
                </>
              ),
              time: '首个版本',
              tone: 'primary',
              description: (
                <ul className="mt-1 list-disc space-y-1 pl-4">
                  <li>
                    59 个组件：基础、导航、表单、数据展示、反馈、浮层，以及 Typography、Stack / Grid /
                    Container、Resizable、Tree、OtpInput、Rating、Carousel，以及 ColorPicker、SortableList、Kanban。
                  </li>
                  <li>
                    DataTable：表格上方全局搜索、表头图标弹出的列筛选（文本 / 下拉）、排序、选择、分页（页码 +
                    可关闭的每页条数选择器），或虚拟滚动（5000 行只渲染十几行）。
                  </li>
                  <li>拖拽：基于 dnd-kit，支持鼠标、触屏长按与键盘操作，带中文屏幕阅读器播报。</li>
                  <li>文档站 Playground：在线改代码实时预览（需要允许 new Function 的环境）。</li>
                  <li>表单：FormField 对接 react-hook-form + zod。</li>
                  <li>主题：浅色 / 深色 / 跟随系统；扁平毛玻璃无投影；弹层使用不透明底色。</li>
                  <li>降级：降低透明度、不支持 backdrop-filter、手动关闭，三种情况退化为不透明底色；支持高对比度。</li>
                  <li>
                    CLI：<code className="font-mono text-primary">glass-ui add</code>{' '}
                    自动解析依赖并拷贝源码，已在全新项目里验证全部组件可拷贝并通过类型检查。
                  </li>
                  <li>测试：Vitest + Testing Library 覆盖主要交互，axe 检查基础无障碍。</li>
                  <li>文档站：每个组件的示例、用法（带语法高亮）与属性表，⌘K 搜索。</li>
                </ul>
              ),
            },
          ]}
        />
      </div>
    </article>
  );
}
