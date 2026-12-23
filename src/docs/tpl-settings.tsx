import Settings from '../blocks/settings';
import src from '../blocks/settings.tsx?raw';
import { BlockPage } from './BlockPage';

export default function SettingsBlock() {
  return (
    <BlockPage
      title="设置页"
      name="settings"
      source={src}
      description="个人资料、通知、外观、账号四个分区。“外观”直接调用主题定制，改主色、圆角、密度会立刻作用在整个页面；“账号”里的删除操作用 AlertDialog 二次确认。"
      highlights={[
        'Fieldset 给表单分组，读屏会先读组名',
        '通知开关每一项都有无障碍名称',
        '外观分区的改动会真实改变当前文档站的主题，可在“主题定制”页恢复默认',
        '危险操作放在单独的红色区域',
      ]}
    >
      <Settings />
    </BlockPage>
  );
}
