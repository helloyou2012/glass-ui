import dayjs from 'dayjs';
import { fileKind } from '../../components/ui/file-card';
import type { Msg } from './data';

export interface MessageQuery {
  keyword?: string;
  /** 发送人；「我」表示自己发的 */
  sender?: string;
  from?: Date | null;
  to?: Date | null;
  /** 只查某一类文件 */
  kind?: string;
  cursor?: number;
  limit?: number;
}

const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

/** 模拟服务端检索：新消息在前，游标分页。接入后端时替换这个函数 */
export async function searchMessages(all: Msg[], peer: string, q: MessageQuery) {
  await delay(200);
  const { keyword = '', sender, from, to, kind, cursor = 0, limit = 30 } = q;
  const found = all
    .filter((m) => {
      if (m.recalled) return false;
      if (sender && (m.mine ? '我' : (m.from ?? peer)) !== sender) return false;
      if (from && dayjs(m.at).isBefore(from, 'day')) return false;
      if (to && dayjs(m.at).isAfter(to, 'day')) return false;
      if (kind && !(m.file && fileKind(m.file.name) === kind)) return false;
      return (m.text + (m.file?.name ?? '')).toLowerCase().includes(keyword);
    })
    .sort((a, b) => b.at - a.at);
  const next = cursor + limit;
  return { items: found.slice(cursor, next), total: found.length, next: next < found.length ? next : undefined };
}
