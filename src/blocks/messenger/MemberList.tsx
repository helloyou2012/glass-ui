import { useState } from 'react';
import { Avatar } from '../../components/ui/avatar';
import { SearchList } from '../../components/ui/search-list';
import { Segmented } from '../../components/ui/segmented';
import { cn } from '../../lib/cn';
import type { Chat } from './data';

type Member = NonNullable<Chat['members']>[number];

/** 群成员列表：搜索、按在线状态筛选，在线的排前面。群详情页与会话信息侧栏共用 */
export function MemberList({ members, onTalk }: { members: Member[]; onTalk: (member: Member) => void }) {
  const [filter, setFilter] = useState('all');
  const online = members.filter((m) => m.online);
  // sort 是稳定的：自己最前，其次在线，组内保持入群顺序
  const sorted = [...(filter === 'online' ? online : members)].sort(
    (a, b) => Number(b.name === '我') - Number(a.name === '我') || Number(!!b.online) - Number(!!a.online),
  );
  return (
    <div className="space-y-2">
      <Segmented
        size="sm"
        aria-label="成员筛选"
        value={filter}
        onValueChange={setFilter}
        options={[
          { value: 'all', label: `全部 ${members.length}` },
          { value: 'online', label: `在线 ${online.length}` },
        ]}
      />
      <SearchList key={filter} label="群成员" items={sorted} getKey={(m) => m.name} getText={(m) => m.name + m.title}>
        {(m) => (
          <button
            type="button"
            disabled={m.name === '我'}
            title={m.name === '我' ? undefined : `给${m.name}发消息`}
            onClick={() => onTalk(m)}
            className="focus-ring flex w-full items-center gap-2.5 rounded-lg p-1.5 text-left enabled:hover:bg-hover"
          >
            <span className="relative shrink-0">
              <Avatar name={m.name} />
              <span
                role="img"
                aria-label={m.online ? '在线' : '离线'}
                className={cn(
                  'absolute -right-0.5 -bottom-0.5 size-2.5 rounded-full ring-2 ring-surface',
                  m.online ? 'bg-success' : 'bg-muted',
                )}
              />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block truncate">{m.name}</span>
              <span className="block truncate text-xs text-muted">{m.title}</span>
            </span>
          </button>
        )}
      </SearchList>
    </div>
  );
}
