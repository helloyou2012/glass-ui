import Messenger from '../blocks/messenger';
import src from '../blocks/messenger.tsx?raw';
import { BlockPage } from './BlockPage';

export default function MessengerBlock() {
  return (
    <BlockPage
      title="桌面即时通讯"
      name="messenger"
      source={src}
      description="三栏布局：导航栏、可搜索的会话列表、聊天窗口。支持通讯录与星标视图、未读计数和发送消息。"
      highlights={['跟随主题与深色模式', '窄屏下列表与聊天窗口单栏切换']}
    >
      <Messenger />
    </BlockPage>
  );
}
