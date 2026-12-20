import { CheckCircle2, GitCommit, MessageSquare, XCircle } from 'lucide-react';
import { Timeline } from '../components/ui';
import { DocPage } from './DocPage';

export default function TimelineDoc() {
  return (
    <DocPage
      title="Timeline"
      description="垂直时间线，用于活动记录、变更历史。每个节点可自定义图标与语义色。"
      demo={
        <Timeline
          items={[
            {
              title: '发布 v1.5.2',
              time: '刚刚',
              description: '所有检查已通过。',
              icon: <CheckCircle2 />,
              tone: 'success',
            },
            {
              title: '林晓 评论了',
              time: '10 分钟前',
              description: '登录流程的错误提示需要更明确。',
              icon: <MessageSquare />,
              tone: 'primary',
            },
            {
              title: '构建失败',
              time: '1 小时前',
              description: '测试 auth.spec 未通过。',
              icon: <XCircle />,
              tone: 'danger',
            },
            { title: '提交代码', time: '昨天', icon: <GitCommit /> },
          ]}
        />
      }
      demoCode={`<Timeline
  items={[
    {
      title: "发布 v1.5.2",
      time: "刚刚",
      description: "所有检查已通过。",
      icon: <CheckCircle2 />,
      tone: "success",
    },
    {
      title: "林晓 评论了",
      time: "10 分钟前",
      description: "登录流程的错误提示需要更明确。",
      icon: <MessageSquare />,
      tone: "primary",
    },
    {
      title: "构建失败",
      time: "1 小时前",
      description: "测试 auth.spec 未通过。",
      icon: <XCircle />,
      tone: "danger",
    },
    { title: "提交代码", time: "昨天", icon: <GitCommit /> },
  ]}
/>`}
      code={`<Timeline items={[
  { title: "发布 v1.5.2", time: "刚刚", icon: <CheckCircle2 />, tone: "success" },
  { title: "提交代码", time: "昨天" },
]} />`}
      props={[
        { name: 'items', type: 'TimelineItem[]', desc: 'title / time / description / icon / tone' },
        { name: 'tone', type: '"default" | "primary" | "success" | "danger"', def: '"default"', desc: '节点图标颜色' },
      ]}
    />
  );
}
