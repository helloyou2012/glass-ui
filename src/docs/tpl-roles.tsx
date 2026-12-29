import Roles from '../blocks/roles';
import src from '../blocks/roles.tsx?raw';
import { BlockPage } from './BlockPage';

export default function RolesBlock() {
  return (
    <BlockPage
      title="角色权限"
      name="roles"
      source={src}
      description="左侧选择角色，右侧按内容管理、用户管理、系统设置三个模块勾选权限；实时显示已选权限数量，支持重置为默认权限并保存。"
      highlights={[
        '权限分组使用 Fieldset，读屏会先朗读模块名称',
        '每个权限项的说明文字与复选框关联',
        '切换角色时勾选状态互不影响，保存后给出 Toast 反馈',
      ]}
    >
      <Roles />
    </BlockPage>
  );
}
