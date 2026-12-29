import Users from '../blocks/users';
import src from '../blocks/users.tsx?raw';
import { BlockPage } from './BlockPage';

export default function UsersBlock() {
  return (
    <BlockPage
      title="用户管理"
      name="users"
      source={src}
      description="管理端成员列表：搜索姓名或邮箱、按角色 / 状态列筛选、多选、分页，行内开关直接启用 / 停用账号；右上角“邀请用户”打开弹窗填写邮箱与角色，提交后新成员以“待接受”状态加入列表。"
      highlights={[
        'DataTable 搜索、列筛选、选择与分页',
        '启用 / 停用开关带无障碍名称，切换后状态徽标同步变化',
        '邀请用户使用 Dialog，邮箱为空时提交按钮禁用',
        '邀请与启停操作都会给出 Toast 反馈',
      ]}
    >
      <Users />
    </BlockPage>
  );
}
