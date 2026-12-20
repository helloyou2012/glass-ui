import { ArrowRight, Code2, FormInput, Layers, Moon, Search, ShieldCheck, Sparkles, Zap } from 'lucide-react';
import { motion } from 'motion/react';
import { type ReactNode, useState } from 'react';
import { Link, useNavigate } from 'react-router';
import {
  Avatar,
  Badge,
  Button,
  Card,
  Checkbox,
  Dialog,
  DialogClose,
  Input,
  Progress,
  Segmented,
  Slider,
  Sparkline,
  Stat,
  Switch,
  Tabs,
  ThemeToggle,
  useToast,
} from './components/ui';

const reveal = {
  initial: { opacity: 0, y: 16 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: '-60px' },
  transition: { duration: 0.5, ease: 'easeOut' as const },
};

/* ───── 首屏的产品预览面板 ───── */
function ProductPreview() {
  const [range, setRange] = useState('7d');
  const data = {
    '7d': [12, 18, 14, 22, 19, 27, 31],
    '30d': [8, 12, 11, 16, 15, 21, 19, 24, 22, 28, 26, 33, 30, 36],
    '90d': [5, 9, 7, 12, 14, 13, 18, 20, 19, 25, 24, 29, 31, 30, 38, 41],
  }[range as '7d'];
  return (
    <div className="glass mx-auto w-full max-w-4xl rounded-2xl p-3 md:p-4">
      <div className="mb-3 flex items-center gap-1.5 px-1">
        <i className="size-2.5 rounded-full bg-danger/70" />
        <i className="size-2.5 rounded-full bg-amber-400/80" />
        <i className="size-2.5 rounded-full bg-success/70" />
        <span className="ml-3 text-xs text-muted">本周概览</span>
      </div>
      <div className="grid gap-3 md:grid-cols-[1.4fr_1fr]">
        <Card strong className="p-4">
          <div className="flex items-start justify-between">
            <Stat label="已完成问题" value="128" unit="个" size="lg" />
            <Segmented
              size="sm"
              value={range}
              onValueChange={setRange}
              options={[
                { value: '7d', label: '7天' },
                { value: '30d', label: '30天' },
                { value: '90d', label: '90天' },
              ]}
            />
          </div>
          <Sparkline data={data} height={96} className="mt-3" />
        </Card>
        <Card strong className="flex flex-col gap-3 p-4">
          {[
            ['林晓', '重构登录流程', '进行中', 'blue'],
            ['陈默', '修复暗色对比度', '已完成', 'green'],
            ['王岚', '新增导出 CSV', '待处理', 'neutral'],
          ].map(([n, t, s, tone]) => (
            <div key={t} className="flex items-center gap-2.5">
              <Avatar size="sm" name={n} />
              <span className="min-w-0 flex-1 truncate text-[13px]">{t}</span>
              <Badge tone={tone as 'blue'}>{s}</Badge>
            </div>
          ))}
          <div className="mt-auto">
            <Progress value={72} label="迭代进度" />
          </div>
        </Card>
      </div>
    </div>
  );
}

function Tile({
  title,
  desc,
  children,
  className,
}: {
  title: string;
  desc: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <motion.div {...reveal} className={className}>
      <Card className="flex h-full flex-col gap-4 p-5">
        <div>
          <div className="text-sm font-semibold">{title}</div>
          <div className="mt-0.5 text-[13px] text-muted">{desc}</div>
        </div>
        <div className="flex flex-1 flex-col justify-center gap-3">{children}</div>
      </Card>
    </motion.div>
  );
}

const features = [
  {
    icon: ShieldCheck,
    title: '无障碍基础',
    desc: '交互行为来自 Base UI：焦点管理、键盘操作、ARIA 开箱即用，本库只负责样式与动效。',
  },
  {
    icon: Layers,
    title: '毛玻璃，无投影',
    desc: '层次靠模糊、半透明和发丝边框建立。浮层使用不透明底色，不会透出背后内容。',
  },
  { icon: Moon, title: '浅色 / 深色', desc: '深色是灰蓝而不是纯黑。所有颜色都是 CSS 变量，换一个主色只需改两行。' },
  { icon: Zap, title: '克制的动效', desc: '弹簧动画只用在有意义的地方：选中块滑动、弹层出入场；尊重“减少动态效果”。' },
  {
    icon: FormInput,
    title: '表单与校验',
    desc: 'FormField 对接 react-hook-form 和 zod，错误提示带高度动画，一套写法覆盖所有输入组件。',
  },
  {
    icon: Code2,
    title: '源码即组件',
    desc: '没有黑盒依赖，把需要的文件拷进项目就能改。每个组件都有示例、用法和属性表。',
  },
];

export default function Landing({ onSearch }: { onSearch: () => void }) {
  const navigate = useNavigate();
  const go = (id: string) => navigate(id === 'home' ? '/' : `/${id}`);
  const { toast } = useToast();
  const [v, setV] = useState<number | readonly number[]>(64);
  const num = Array.isArray(v) ? v[0] : (v as number);

  return (
    <div className="min-h-dvh">
      <nav className="glass sticky top-0 z-30 rounded-none border-x-0 border-t-0">
        <div className="mx-auto flex h-12 max-w-6xl items-center gap-2 px-4">
          <Link to="/" className="flex items-center gap-2 font-semibold tracking-tight">
            <span className="flex size-6 items-center justify-center rounded-md bg-solid text-primary-fg">
              <Sparkles className="size-3.5" />
            </span>
            Glass UI
          </Link>
          <div className="ml-6 hidden gap-1 text-[13px] text-muted md:flex">
            {[
              ['组件', 'button'],
              ['主题', 'theme'],
              ['无障碍', 'a11y'],
              ['示例', 'dashboard'],
            ].map(([l, id]) => (
              <button
                type="button"
                key={id}
                onClick={() => go(id)}
                className="focus-ring rounded-md px-2.5 py-1 hover:bg-hover hover:text-fg"
              >
                {l}
              </button>
            ))}
          </div>
          <div className="ml-auto flex items-center gap-2">
            <button
              type="button"
              onClick={onSearch}
              aria-label="搜索"
              className="focus-ring glass flex h-8 items-center gap-2 rounded-lg px-2.5 text-[13px] text-muted hover:text-fg"
            >
              <Search className="size-3.5" />
              <span className="hidden sm:inline">搜索</span>
            </button>
            <ThemeToggle />
          </div>
        </div>
      </nav>

      <header className="mx-auto max-w-6xl px-4 pb-16 pt-16 text-center md:pt-24">
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
          <Badge tone="blue" className="mb-5">
            Base UI · Tailwind v4 · motion · lucide
          </Badge>
          <h1 className="text-4xl font-semibold leading-[1.1] tracking-tight md:text-6xl">
            为产品界面而生的
            <br />
            <span className="text-primary">毛玻璃组件库</span>
          </h1>
          <p className="mx-auto mt-5 max-w-xl text-base text-muted md:text-lg">
            50
            多个组件，统一的毛玻璃视觉语言，支持雾蓝与石墨两套配色。没有投影，浅色深色都好看，每个组件都有可运行的文档。
          </p>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <Button size="lg" icon={<ArrowRight className="size-4" />} onClick={() => go('start')}>
              开始使用
            </Button>
            <Button size="lg" variant="glass" onClick={() => go('button')}>
              浏览组件
            </Button>
          </div>
        </motion.div>
        <motion.div
          className="mt-14"
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.15 }}
        >
          <ProductPreview />
        </motion.div>
      </header>

      <section className="mx-auto max-w-6xl px-4 py-12">
        <motion.div {...reveal} className="mb-8 text-center">
          <h2 className="text-2xl font-semibold tracking-tight md:text-3xl">真的能用，不是截图</h2>
          <p className="mt-2 text-muted">下面每一个都是实际渲染的组件，可以直接操作。</p>
        </motion.div>
        <div className="grid gap-3 md:grid-cols-3">
          <Tile title="表单控件" desc="Input、Switch、Checkbox">
            <Input icon={<Search />} placeholder="搜索成员…" />
            <Switch label="接收邮件通知" defaultChecked />
            <Checkbox label="记住我" defaultChecked />
          </Tile>
          <Tile title="按钮与徽标" desc="四种变体，按压有弹性">
            <div className="flex flex-wrap gap-2">
              <Button size="sm">主要</Button>
              <Button size="sm" variant="glass">
                玻璃
              </Button>
              <Button size="sm" variant="ghost">
                幽灵
              </Button>
              <Button size="sm" variant="danger">
                删除
              </Button>
            </div>
            <div className="flex flex-wrap gap-1.5">
              <Badge>草稿</Badge>
              <Badge tone="blue">进行中</Badge>
              <Badge tone="green">已完成</Badge>
              <Badge tone="red">已阻塞</Badge>
            </div>
          </Tile>
          <Tile title="导航" desc="选中块沿水平方向滑动">
            <Tabs
              items={[
                { value: 'a', label: '概览', content: '项目整体进度。' },
                { value: 'b', label: '问题', content: '12 个未解决问题。' },
                { value: 'c', label: '设置', content: '管理成员与权限。' },
              ]}
            />
          </Tile>
          <Tile title="滑块与进度" desc="拖动滑块，进度条跟随">
            <Slider value={v} onValueChange={setV} />
            <Progress value={num} label="上传中" />
          </Tile>
          <Tile title="反馈与浮层" desc="Toast、Dialog，弹层不透明">
            <div className="flex flex-wrap gap-2">
              <Button
                size="sm"
                variant="glass"
                onClick={() => toast({ title: '已保存', description: '更改已同步到所有设备。', type: 'success' })}
              >
                弹出通知
              </Button>
              <Dialog
                trigger={
                  <Button size="sm" variant="glass">
                    打开对话框
                  </Button>
                }
                title="删除这个项目？"
                description="此操作无法撤销。"
                footer={
                  <>
                    <DialogClose render={<Button variant="ghost" />}>取消</DialogClose>
                    <DialogClose render={<Button variant="danger" />}>删除</DialogClose>
                  </>
                }
              />
            </div>
          </Tile>
          <Tile title="命令面板与主题" desc="按 ⌘K 或点击按钮搜索任意文档">
            <Button variant="glass" onClick={onSearch} icon={<Search className="size-3.5" />}>
              搜索文档
            </Button>
            <div>
              <ThemeToggle />
            </div>
          </Tile>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-12">
        <motion.h2 {...reveal} className="mb-8 text-center text-2xl font-semibold tracking-tight md:text-3xl">
          设计取舍
        </motion.h2>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {features.map(({ icon: Icon, title, desc }, i) => (
            <motion.div key={title} {...reveal} transition={{ ...reveal.transition, delay: (i % 3) * 0.06 }}>
              <Card className="h-full p-5">
                <span className="glass mb-3 flex size-8 items-center justify-center rounded-lg text-primary">
                  <Icon className="size-4" />
                </span>
                <div className="text-sm font-semibold">{title}</div>
                <p className="mt-1 text-[13px] text-muted">{desc}</p>
              </Card>
            </motion.div>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-12">
        <motion.div {...reveal} className="glass rounded-2xl px-6 py-12 text-center">
          <h2 className="text-2xl font-semibold tracking-tight md:text-3xl">从文档站开始</h2>
          <p className="mx-auto mt-2 max-w-md text-muted">安装、主题、每个组件的用法与属性表都在里面。</p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Button size="lg" onClick={() => go('start')}>
              快速开始
            </Button>
            <Button size="lg" variant="glass" onClick={() => go('a11y')}>
              无障碍与键盘
            </Button>
          </div>
        </motion.div>
      </section>

      <footer className="mx-auto max-w-6xl px-4 pb-10 pt-4 text-center text-xs text-muted">
        Glass UI · 基于 Base UI、Tailwind CSS v4、motion 与 lucide 构建
      </footer>
    </div>
  );
}
