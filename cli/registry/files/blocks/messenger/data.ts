import dayjs from 'dayjs';

/** 相对今天的示例时间 */
const at = (daysAgo: number, time: string) => {
  const [h, m] = time.split(':').map(Number);
  return dayjs().subtract(daysAgo, 'day').hour(h).minute(m).second(0).valueOf();
};

export interface Msg {
  id: number;
  mine?: boolean;
  /** 群聊里的发送人 */
  from?: string;
  text: string;
  images?: { url: string; name: string }[];
  recalled?: boolean;
  status?: 'sending' | 'failed';
  forwarded?: boolean;
  file?: { name: string; size: string; url?: string };
  quote?: { name: string; text: string };
  reactions?: string[];
  /** 发送时间戳（毫秒） */
  at: number;
}
export interface Chat {
  id: string;
  name: string;
  role: string;
  unread: number;
  starred?: boolean;
  pinned?: boolean;
  muted?: boolean;
  notice?: string;
  /** 有成员列表即为群聊 */
  members?: { name: string; title: string; online?: boolean }[];
  messages: Msg[];
}

export const initial: Chat[] = [
  {
    id: 'design',
    name: '设计评审群',
    role: '群聊',
    pinned: true,
    notice: '周四 14:00 评审工具栏与深色模式，请提前看稿。',
    members: [
      { name: '我', title: '前端工程师', online: true },
      { name: '林晓', title: '产品经理', online: true },
      { name: '周远', title: '后端工程师' },
      { name: '陈可', title: '设计师', online: true },
      // 模拟大群
      ...Array.from({ length: 200 }, (_, i) => ({
        name: `成员${String(i + 1).padStart(3, '0')}`,
        title: ['前端', '后端', '测试', '产品'][i % 4],
        online: i % 3 === 0,
      })),
    ],
    unread: 2,
    starred: true,
    messages: [
      // 模拟历史记录与群文件
      ...Array.from({ length: 300 }, (_, i) => ({
        id: 1000 + i,
        from: ['陈可', '周远'][i % 2],
        at: at(40 - Math.floor(i / 10), '09:00') + i * 1000,
        text: `迭代记录 #${i + 1}：组件验收与问题跟进`,
      })),
      ...['迭代排期.xlsx', '周报.docx', '交互录屏.mp4', '图标资源.zip'].map((name, i) => ({
        id: 2000 + i,
        from: '周远',
        at: at(7, '17:30') + i * 1000,
        text: '',
        file: { name, size: `${i + 2} MB` },
      })),
      { id: 1, from: '陈可', text: '新版工具栏的间距已经调好了', at: at(1, '18:02') },
      { id: 4, from: '陈可', text: '', file: { name: '工具栏规范.pdf', size: '1.2 MB' }, at: at(1, '18:03') },
      { id: 2, mine: true, text: '收到，下午两点过一遍', reactions: ['👍'], at: at(0, '10:05') },
      { id: 3, from: '林晓', text: '好的，我把深色模式的稿子也带上', at: at(0, '10:06') },
    ],
  },
  {
    id: 'lin',
    name: '林晓',
    role: '产品经理',
    unread: 0,
    messages: [{ id: 1, text: '需求文档发你邮箱了', at: at(1, '16:20') }],
  },
  {
    id: 'zhou',
    name: '周远',
    role: '后端工程师',
    unread: 1,
    messages: [{ id: 1, text: '接口联调环境好了', at: at(3, '11:00') }],
  },
];

export interface Contact {
  name: string;
  title: string;
  online?: boolean;
  email?: string;
  dept?: string;
  phone?: string;
  city?: string;
  /** 有成员列表即为群组 */
  members?: Chat['members'];
}

// 通讯录独立于会话：删除会话不会删掉联系人
export const contacts: Contact[] = [
  { name: '设计评审群', title: '群聊', members: initial[0].members },
  {
    dept: '产品部',
    phone: '138 0000 0001',
    city: '上海',
    name: '林晓',
    title: '产品经理',
    online: true,
    email: 'linxiao@example.com',
  },
  {
    dept: '研发部',
    phone: '138 0000 0002',
    city: '杭州',
    name: '周远',
    title: '后端工程师',
    email: 'zhouyuan@example.com',
  },
  {
    dept: '设计部',
    phone: '138 0000 0003',
    city: '上海',
    name: '陈可',
    title: '设计师',
    online: true,
    email: 'chenke@example.com',
  },
];

export const preview = (m?: Msg) =>
  !m
    ? ''
    : m.recalled
      ? '消息已撤回'
      : `${m.from ? `${m.from}：` : ''}${m.images ? '[图片] ' : ''}${m.file ? `[文件] ${m.file.name} ` : ''}${m.text}`;

/** 消息分隔条：今天 / 昨天 / 具体日期 */
export const dayLabel = (t: number) => {
  const diff = dayjs().startOf('day').diff(dayjs(t).startOf('day'), 'day');
  return diff === 0 ? '今天' : diff === 1 ? '昨天' : dayjs(t).format('M月D日');
};
export const timeLabel = (t: number) => dayjs(t).format('HH:mm');
/** 会话列表：当天显示时间，否则显示日期 */
export const listTime = (t: number) => (dayjs(t).isSame(dayjs(), 'day') ? timeLabel(t) : dayLabel(t));

export const senderOf = (chat: Chat, m: Msg) => (m.mine ? '我' : (m.from ?? chat.name));
