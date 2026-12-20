import { FolderPlus, SearchX } from 'lucide-react';
import { Button, EmptyState } from '../components/ui';
import { DocPage } from './DocPage';

export default function EmptyStateDoc() {
  return (
    <DocPage
      title="EmptyState"
      description="空状态要说明现在没有什么，并给出下一步操作，而不只是“暂无数据”。"
      demo={
        <div className="grid w-full gap-4 sm:grid-cols-2">
          <EmptyState
            icon={<FolderPlus />}
            title="还没有项目"
            description="创建第一个项目，开始跟踪问题与进度。"
            action={<Button size="sm">新建项目</Button>}
          />
          <EmptyState
            icon={<SearchX />}
            title="没有找到结果"
            description="换个关键词，或清除筛选条件再试。"
            action={
              <Button size="sm" variant="glass">
                清除筛选
              </Button>
            }
          />
        </div>
      }
      demoCode={`<div className="grid w-full gap-4 sm:grid-cols-2">
  <EmptyState
    icon={<FolderPlus />}
    title="还没有项目"
    description="创建第一个项目，开始跟踪问题与进度。"
    action={<Button size="sm">新建项目</Button>}
  />
  <EmptyState
    icon={<SearchX />}
    title="没有找到结果"
    description="换个关键词，或清除筛选条件再试。"
    action={
      <Button size="sm" variant="glass">
        清除筛选
      </Button>
    }
  />
</div>`}
      code={`<EmptyState icon={<FolderPlus />} title="还没有项目"
  description="创建第一个项目，开始跟踪问题与进度。"
  action={<Button>新建项目</Button>} />`}
      props={[
        { name: 'title', type: 'ReactNode', desc: '标题' },
        { name: 'description', type: 'ReactNode', desc: '说明' },
        { name: 'icon', type: 'ReactNode', desc: '图标，默认收件箱' },
        { name: 'action', type: 'ReactNode', desc: '操作按钮' },
      ]}
    />
  );
}
