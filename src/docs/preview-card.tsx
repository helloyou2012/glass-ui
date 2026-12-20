import { Avatar, PreviewCard } from '../components/ui';
import { DocPage } from './DocPage';

export default function PreviewCardDoc() {
  return (
    <DocPage
      title="PreviewCard"
      description="悬停在链接上稍等片刻，弹出内容预览。基于 Base UI PreviewCard，仅鼠标悬停触发，触屏设备不会出现。"
      demo={
        <p className="text-[13px]">
          这个问题由{' '}
          <PreviewCard
            trigger={
              <a href="#preview-card" className="text-primary underline-offset-2 hover:underline">
                林晓
              </a>
            }
          >
            <div className="flex items-center gap-3">
              <Avatar name="林晓" size="lg" />
              <div>
                <div className="font-medium">林晓</div>
                <div className="text-xs text-muted">前端工程 · 负责 12 个问题</div>
              </div>
            </div>
          </PreviewCard>{' '}
          负责。
        </p>
      }
      demoCode={`<p className="text-[13px]">
  这个问题由{' '}
  <PreviewCard
    trigger={
      <a href="#preview-card" className="text-primary underline-offset-2 hover:underline">
        林晓
      </a>
    }
  >
    <div className="flex items-center gap-3">
      <Avatar name="林晓" size="lg" />
      <div>
        <div className="font-medium">林晓</div>
        <div className="text-xs text-muted">前端工程 · 负责 12 个问题</div>
      </div>
    </div>
  </PreviewCard>{' '}
  负责。
</p>`}
      code={`<PreviewCard trigger={<a href="/u/linxiao">林晓</a>}>
  <UserSummary />
</PreviewCard>`}
      props={[
        { name: 'trigger', type: 'ReactElement', desc: '触发的链接元素（<a>）' },
        { name: 'children', type: 'ReactNode', desc: '预览内容' },
      ]}
    />
  );
}
