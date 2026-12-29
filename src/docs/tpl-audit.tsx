import Audit from '../blocks/audit';
import src from '../blocks/audit.tsx?raw';
import { BlockPage } from './BlockPage';

export default function AuditBlock() {
  return (
    <BlockPage
      title="审计日志"
      name="audit"
      source={src}
      description="管理端操作审计：按时间排序、搜索操作人 / 对象 / IP，按动作与结果列筛选，展开行查看变更详情与请求 ID，右上角可导出日志。"
      highlights={[
        '动作与结果用不同语义色徽标区分',
        '行展开显示变更详情与请求 ID',
        '搜索与列筛选可组合使用',
        '导出日志给出 Toast 反馈',
      ]}
    >
      <Audit />
    </BlockPage>
  );
}
