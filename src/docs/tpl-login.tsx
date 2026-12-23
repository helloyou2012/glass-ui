import Login from '../blocks/login';
import src from '../blocks/login.tsx?raw';
import { BlockPage } from './BlockPage';

export default function LoginBlock() {
  return (
    <BlockPage
      title="登录页"
      name="login"
      source={src}
      description="左侧品牌区 + 右侧表单的经典登录页。表单用 react-hook-form + zod 校验，提交时按钮显示加载，失败时在表单上方显示错误并保留已输入的内容。"
      highlights={[
        '邮箱与密码校验，错误提示带高度动画',
        '显示 / 隐藏密码（InputGroup 的后缀按钮）',
        '“记住我”、忘记密码、第三方登录',
        '试一试：邮箱输入 error@demo.com 会模拟登录失败',
      ]}
    >
      <Login />
    </BlockPage>
  );
}
