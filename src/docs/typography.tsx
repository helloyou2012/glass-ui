import { Code, Heading, Text } from '../components/ui';
import { DocPage } from './DocPage';

export default function TypographyDoc() {
  return (
    <DocPage
      title="Typography"
      description="标题、正文、行内代码三个排版组件，字号与全站一致（正文 13.5px，系统字体栈）。"
      demo={
        <div className="flex flex-col gap-2">
          <Heading level={1}>一级标题</Heading>
          <Heading level={2}>二级标题</Heading>
          <Heading level={3}>三级标题</Heading>
          <Heading level={4}>四级标题</Heading>
          <Text>正文：Glass UI 的层次靠模糊、半透明和发丝边框建立。</Text>
          <Text muted>次要文字：用于说明、占位和辅助信息。</Text>
          <Text size="sm" muted>
            小号文字，适合表格脚注。
          </Text>
          <Text>
            行内代码：<Code>--primary</Code> 与 <Code>.glass</Code>
          </Text>
        </div>
      }
      demoCode={`<div className="flex flex-col gap-2">
  <Heading level={1}>一级标题</Heading>
  <Heading level={2}>二级标题</Heading>
  <Heading level={3}>三级标题</Heading>
  <Heading level={4}>四级标题</Heading>
  <Text>正文：Glass UI 的层次靠模糊、半透明和发丝边框建立。</Text>
  <Text muted>次要文字：用于说明、占位和辅助信息。</Text>
  <Text size="sm" muted>
    小号文字，适合表格脚注。
  </Text>
  <Text>
    行内代码：<Code>--primary</Code> 与 <Code>.glass</Code>
  </Text>
</div>`}
      code={`<Heading level={2}>二级标题</Heading>
<Text muted>次要文字</Text>
<Text>使用 <Code>--primary</Code> 变量</Text>`}
      props={[
        { name: 'Heading.level', type: '1 | 2 | 3 | 4', def: '2', desc: '渲染 h1–h4，并应用对应字号' },
        { name: 'Text.size', type: '"sm" | "md" | "lg"', def: '"md"', desc: '12 / 13.5 / 16px' },
        { name: 'Text.muted', type: 'boolean', def: 'false', desc: '使用次要文字颜色' },
      ]}
    />
  );
}
