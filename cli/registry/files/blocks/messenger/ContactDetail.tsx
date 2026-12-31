import { ArrowLeft, Copy, MessagesSquare } from 'lucide-react';
import { Fragment } from 'react';
import { Avatar } from '../../components/ui/avatar';
import { Button } from '../../components/ui/button';
import { EmptyState } from '../../components/ui/empty-state';
import { Input } from '../../components/ui/input';
import { cn } from '../../lib/cn';
import { type Contact, contacts } from './data';
import { MemberList } from './MemberList';

interface Props {
  contact?: Contact;
  note: string;
  onNote: (note: string) => void;
  onView: (name: string | null) => void;
  onTalk: (target: Pick<Contact, 'name' | 'title' | 'members'>) => void;
}

export function ContactDetail({ contact, note, onNote, onView, onTalk }: Props) {
  return (
    <section aria-label="联系人详情" className={cn('flex min-w-0 flex-1 flex-col', !contact && 'max-sm:hidden')}>
      {contact ? (
        <>
          <button
            type="button"
            aria-label="返回列表"
            className="focus-ring m-3 self-start rounded sm:hidden"
            onClick={() => onView(null)}
          >
            <ArrowLeft className="size-4" />
          </button>
          <div className="min-h-0 flex-1 overflow-y-auto p-6">
            <div className="mx-auto max-w-lg space-y-5">
              <div className="flex items-center gap-4">
                <Avatar name={contact.name} size="lg" className="size-20 text-2xl" />
                <div className="min-w-0">
                  <h2 className="text-xl font-semibold">{contact.name}</h2>
                  <p className="text-muted">
                    {contact.members
                      ? `${contact.title} · ${contact.members.length} 位成员`
                      : [contact.dept, contact.title].filter(Boolean).join(' · ')}
                  </p>
                  {!contact.members && (
                    <p className={cn('text-xs', contact.online ? 'text-success' : 'text-muted')}>
                      ● {contact.online ? '在线' : '离线'}
                    </p>
                  )}
                </div>
              </div>
              <div className="flex gap-2">
                <Button icon={<MessagesSquare className="size-4" />} onClick={() => onTalk(contact)}>
                  发消息
                </Button>
                {contact.email && (
                  <Button
                    variant="glass"
                    icon={<Copy className="size-4" />}
                    onClick={() => void navigator.clipboard?.writeText(contact.email ?? '')}
                  >
                    复制邮箱
                  </Button>
                )}
              </div>
              {contact.members ? (
                <section aria-label="成员" className="rounded-xl border border-line p-3">
                  <MemberList key={contact.name} members={contact.members} onTalk={onTalk} />
                </section>
              ) : (
                <dl className="grid grid-cols-[5rem_1fr] gap-y-3 rounded-xl border border-line p-4">
                  {[
                    ['邮箱', contact.email],
                    ['手机', contact.phone],
                    ['部门', contact.dept],
                    ['所在地', contact.city],
                  ].map(([k, v]) => (
                    <Fragment key={k}>
                      <dt className="text-muted">{k}</dt>
                      <dd className="break-all">{v}</dd>
                    </Fragment>
                  ))}
                </dl>
              )}
              <Input aria-label="备注" placeholder="添加备注" value={note} onChange={(e) => onNote(e.target.value)} />
              {!contact.members && (
                <div>
                  <h3 className="mb-2 text-xs text-muted">共同群组</h3>
                  {contacts
                    .filter((g) => g.members?.some((m) => m.name === contact.name))
                    .map((g) => (
                      <button
                        key={g.name}
                        type="button"
                        onClick={() => onView(g.name)}
                        className="focus-ring flex w-full items-center gap-2 rounded-lg p-2 text-left hover:bg-hover"
                      >
                        <Avatar name={g.name} />
                        {g.name}
                      </button>
                    ))}
                </div>
              )}
            </div>
          </div>
        </>
      ) : (
        <EmptyState className="my-auto" title="选择一位联系人" />
      )}
    </section>
  );
}
