import { useState } from 'react';
import { AlertDialog } from '../components/ui/alert-dialog';
import { Avatar } from '../components/ui/avatar';
import { Button } from '../components/ui/button';
import { Fieldset } from '../components/ui/fieldset';
import { Input } from '../components/ui/input';
import { Segmented } from '../components/ui/segmented';
import { Select } from '../components/ui/select';
import { Switch } from '../components/ui/switch';
import { Tabs } from '../components/ui/tabs';
import { Textarea } from '../components/ui/textarea';
import { ThemeToggle } from '../components/ui/theme-toggle';
import { useToast } from '../components/ui/toast';
import { accentPresets } from '../lib/accent';
import { cn } from '../lib/cn';
import type { DensityKey, RadiusKey } from '../lib/customize';
import { useTheme } from '../lib/theme';

const Row = ({ title, desc, children }: { title: string; desc?: string; children: React.ReactNode }) => (
  <div className="flex items-center justify-between gap-4 py-3">
    <div className="min-w-0">
      <div className="text-[13px] font-medium">{title}</div>
      {desc && <div className="mt-0.5 text-xs text-muted">{desc}</div>}
    </div>
    <div className="shrink-0">{children}</div>
  </div>
);

function Profile() {
  const { toast } = useToast();
  const [lang, setLang] = useState<string | null>('zh');
  return (
    <form
      className="flex max-w-xl flex-col gap-5"
      onSubmit={(e) => {
        e.preventDefault();
        toast({ title: '资料已保存', type: 'success' });
      }}
    >
      <div className="flex items-center gap-4">
        <Avatar name="林晓" size="lg" />
        <div>
          <Button type="button" variant="glass" size="sm">
            更换头像
          </Button>
          <p className="mt-1 text-xs text-muted">支持 PNG、JPG，不超过 2 MB</p>
        </div>
      </div>
      <Fieldset legend="基本信息" description="这些信息会显示在你的公开主页上。">
        <label htmlFor="profile-name" className="flex flex-col gap-1.5 text-xs font-medium">
          姓名
          <Input id="profile-name" defaultValue="林晓" />
        </label>
        <label htmlFor="profile-email" className="flex flex-col gap-1.5 text-xs font-medium">
          邮箱
          <Input id="profile-email" type="email" defaultValue="linxiao@company.com" disabled />
        </label>
        <label htmlFor="profile-bio" className="flex flex-col gap-1.5 text-xs font-medium">
          个人简介
          <Textarea id="profile-bio" defaultValue="专注于设计系统与前端工程。" />
        </label>
        <label htmlFor="profile-language" className="flex flex-col gap-1.5 text-xs font-medium">
          语言
          <Select
            id="profile-language"
            value={lang}
            onValueChange={setLang}
            options={[
              { value: 'zh', label: '简体中文' },
              { value: 'en', label: 'English' },
            ]}
          />
        </label>
      </Fieldset>
      <div>
        <Button type="submit">保存更改</Button>
      </div>
    </form>
  );
}

function Notifications() {
  const [v, setV] = useState({ mention: true, digest: false, product: true });
  const set = (k: keyof typeof v) => (on: boolean) => setV((s) => ({ ...s, [k]: on }));
  return (
    <div className="glass max-w-xl divide-y divide-line rounded-xl px-4">
      <Row title="@ 提及我" desc="有人在评论里提到你时通知">
        <Switch aria-label="@ 提及我" checked={v.mention} onCheckedChange={set('mention')} />
      </Row>
      <Row title="每日摘要" desc="每天早上 9 点发送昨日动态">
        <Switch aria-label="每日摘要" checked={v.digest} onCheckedChange={set('digest')} />
      </Row>
      <Row title="产品更新" desc="新功能与改进的发布说明">
        <Switch aria-label="产品更新" checked={v.product} onCheckedChange={set('product')} />
      </Row>
    </div>
  );
}

function Appearance() {
  const { custom, setCustom } = useTheme();
  const accent = (custom.accent ?? accentPresets[0].hex).toLowerCase();
  return (
    <div className="glass max-w-xl divide-y divide-line rounded-xl px-4">
      <Row title="主题" desc="外观模式与七套完整配色">
        <ThemeToggle />
      </Row>
      <Row title="主色">
        <div className="flex gap-1.5">
          {accentPresets.map((p) => (
            <button
              type="button"
              key={p.id}
              aria-label={p.label}
              aria-pressed={accent === p.hex.toLowerCase()}
              onClick={() => setCustom({ accent: p.id === 'blue' ? null : p.hex })}
              className={cn(
                'focus-ring size-6 rounded-full border-2',
                accent === p.hex.toLowerCase() ? 'border-fg' : 'border-transparent',
              )}
              style={{ background: p.hex }}
            />
          ))}
        </div>
      </Row>
      <Row title="圆角">
        <Segmented
          size="sm"
          value={custom.radius}
          onValueChange={(v) => setCustom({ radius: v as RadiusKey })}
          options={[
            { value: 'sharp', label: '锐利' },
            { value: 'default', label: '默认' },
            { value: 'round', label: '圆润' },
          ]}
        />
      </Row>
      <Row title="密度" desc="宽松更适合触屏">
        <Segmented
          size="sm"
          value={custom.density}
          onValueChange={(v) => setCustom({ density: v as DensityKey })}
          options={[
            { value: 'compact', label: '紧凑' },
            { value: 'default', label: '默认' },
            { value: 'comfortable', label: '宽松' },
          ]}
        />
      </Row>
    </div>
  );
}

function Account() {
  const { toast } = useToast();
  return (
    <div className="max-w-xl rounded-xl border border-danger/40 bg-danger/5 p-4">
      <div className="text-sm font-semibold text-danger">危险区域</div>
      <p className="mt-1 text-[13px] text-muted">删除账号会永久移除你的所有数据，无法恢复。</p>
      <div className="mt-3">
        <AlertDialog
          trigger={
            <Button variant="danger" size="sm">
              删除账号
            </Button>
          }
          title="确定删除账号？"
          description="你的项目、评论和设置都会被永久删除。"
          confirmText="永久删除"
          danger
          onConfirm={async () => {
            await new Promise((r) => setTimeout(r, 600));
            toast({ title: '账号已删除', type: 'info' });
          }}
        />
      </div>
    </div>
  );
}

/** 设置页：个人资料 / 通知 / 外观（直接调用主题定制）/ 账号，含危险操作二次确认 */
export default function SettingsPage() {
  return (
    <div className="mx-auto max-w-3xl p-4 sm:p-8">
      <h1 className="text-2xl font-semibold tracking-tight">设置</h1>
      <p className="mb-6 mt-1 text-[13px] text-muted">管理你的资料、通知与界面偏好</p>
      <Tabs
        items={[
          { value: 'profile', label: '个人资料', content: <Profile /> },
          { value: 'notify', label: '通知', content: <Notifications /> },
          { value: 'look', label: '外观', content: <Appearance /> },
          { value: 'account', label: '账号', content: <Account /> },
        ]}
      />
    </div>
  );
}
