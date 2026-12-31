import { useState } from 'react';
import { Button } from '../../components/ui/button';
import { Checkbox } from '../../components/ui/checkbox';
import { Dialog } from '../../components/ui/dialog';
import { Input } from '../../components/ui/input';
import { SearchList } from '../../components/ui/search-list';
import { contacts } from './data';

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onCreate: (name: string, picked: string[]) => void;
}

export function GroupDialog({ open, onOpenChange, onCreate }: Props) {
  const [name, setName] = useState('');
  const [picked, setPicked] = useState<string[]>([]);
  const create = () => {
    onCreate(name.trim() || ['我', ...picked].join('、'), picked);
    setName('');
    setPicked([]);
  };
  return (
    <Dialog
      trigger={<button type="button" hidden />}
      title="发起群聊"
      open={open}
      onOpenChange={onOpenChange}
      footer={
        <Button disabled={picked.length < 2} onClick={create}>
          创建（{picked.length}）
        </Button>
      }
    >
      <div className="space-y-3">
        <Input
          aria-label="群名称"
          placeholder="群名称（选填）"
          value={name}
          onChange={(e) => setName(e.target.value)}
        />
        <p className="text-xs text-muted">至少选择 2 位联系人</p>
        <SearchList
          label="联系人"
          items={contacts.filter((c) => !c.members)}
          getKey={(c) => c.name}
          getText={(c) => c.name + c.title}
        >
          {(c) => (
            <div className="py-1">
              <Checkbox
                label={c.name}
                checked={picked.includes(c.name)}
                onCheckedChange={(v) => setPicked((p) => (v ? [...p, c.name] : p.filter((n) => n !== c.name)))}
              />
            </div>
          )}
        </SearchList>
      </div>
    </Dialog>
  );
}
