import ListDetail from '../blocks/list-detail';
import src from '../blocks/list-detail.tsx?raw';
import { BlockPage } from './BlockPage';

export default function ListDetailBlock() {
  return (
    <BlockPage
      title="列表详情页"
      name="list-detail"
      source={src}
      description="左侧可搜索的问题列表，右侧详情：修改状态、指派负责人（Combobox）、查看描述、发表评论。列表里的状态徽标与详情同步。宽屏左右分栏，窄屏上下排列。"
      highlights={[
        '列表是带 aria-current 的按钮列表，避免“选项里套按钮”的无障碍问题',
        '评论使用 Timeline 展示，计数同步更新',
        '没有选中项和搜索无结果都有空状态',
      ]}
    >
      <ListDetail />
    </BlockPage>
  );
}
