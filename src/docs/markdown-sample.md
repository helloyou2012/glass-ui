# Markdown 排版全览

这篇样例覆盖 **CommonMark**、**GFM** 扩展、公式与图表。长段落用来观察行高与中西文混排：Glass UI 是一套基于 React 19、Tailwind CSS 4 与 Base UI 的组件库，适合后台系统与 AI 产品界面。

## 标题层级

### 三级标题

#### 四级标题

##### 五级标题

###### 六级标题

## 文本样式

**粗体**、*斜体*、***粗斜体***、~~删除线~~、`行内代码`，以及转义字符 \*不是斜体\*。
行尾加反斜杠可以强制换行。\
这是换行后的内容。

链接有三种写法：[行内链接](https://github.com/helloyou2012/glass-ui "项目仓库")、[引用式链接][repo]、自动链接 <https://commonmark.org>。

[repo]: https://github.com/helloyou2012/glass-ui

脚注用于补充说明[^gfm]，可以出现多次[^math]。

[^gfm]: GFM 是 GitHub Flavored Markdown 的缩写。
[^math]: 公式由 KaTeX 排版。

## 引用

> 一级引用：好的排版让读者忘记排版。
>
> > 二级引用：嵌套引用用于回复链。
>
> - 引用里也能放列表
> - 以及 `代码`

## 列表

- 无序列表
  - 二级项目
    - 三级项目
- 另一项，带一段较长的说明文字，用来检查换行之后的缩进是否与首行文字对齐。

1. 安装依赖
2. 引入样式
   1. 复制 `glass.css`
   2. 在入口文件导入
3. 使用组件

任务列表：

- [x] 组件开发
- [x] 单元测试
- [ ] 视觉回归

## 表格

| 组件 | 说明 | 对齐示例 | 体积 |
| :--- | :---: | ---: | ---: |
| Button | 按钮与图标按钮 | **右对齐** | 1.2 KB |
| DataTable | 排序、固定列、行展开 | `virtual` | 8.4 KB |
| Markdown | 公式、图表、导出 | ~~旧版~~ | 3.1 KB |

## 代码

```tsx
import { Markdown } from './components/ui';

export function Answer({ text }: { text: string }) {
  return <Markdown className="text-sm">{text}</Markdown>;
}
```

```bash
npx glass-ui add markdown
```

```json
{ "name": "glass-ui", "sideEffects": ["**/*.css"] }
```

```python
def fib(n: int) -> int:
    return n if n < 2 else fib(n - 1) + fib(n - 2)
```

缩进四个空格同样是代码块：

    纯文本内容，没有语法高亮

## 公式

行内公式：质能方程 $E = mc^2$，欧拉恒等式 \(e^{i\pi} + 1 = 0\)。

$$
\int_{-\infty}^{\infty} e^{-x^2}\,dx = \sqrt{\pi}
$$

$$
A = \begin{pmatrix} a & b \\ c & d \end{pmatrix}, \quad \det A = ad - bc
$$

## 图表

流程图：

```mermaid
graph LR
  A[提问] --> B{需要检索?}
  B -->|是| C[检索] --> D[回答]
  B -->|否| D
```

时序图：

```mermaid
sequenceDiagram
  participant U as 用户
  participant A as 应用
  participant M as 模型
  U->>A: 发送消息
  A->>M: 流式请求
  M-->>A: 逐段返回
  A-->>U: 实时渲染
```

甘特图：

```mermaid
gantt
  title 发布计划
  dateFormat YYYY-MM-DD
  section 开发
  组件 :done, a1, 2027-01-04, 5d
  文档 :active, a2, after a1, 3d
  section 发布
  验收 :a3, after a2, 2d
```

## 图片

![示例横幅](__IMAGE__)

## 分隔线

---

原始 HTML 不会被解析，可以放心渲染用户输入与模型输出。
