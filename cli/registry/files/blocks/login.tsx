import { zodResolver } from '@hookform/resolvers/zod';
import { Eye, EyeClosed, LogIn, Mail, Sparkles } from 'lucide-react';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { Alert } from '../components/ui/alert';
import { Button } from '../components/ui/button';
import { Checkbox } from '../components/ui/checkbox';
import { FormField } from '../components/ui/form';
import { Input } from '../components/ui/input';
import { InputGroup } from '../components/ui/input-group';
import { Separator } from '../components/ui/separator';
import { useToast } from '../components/ui/toast';

const schema = z.object({
  email: z.string().min(1, '请输入邮箱').email('请输入有效的邮箱地址'),
  password: z.string().min(6, '密码至少 6 位'),
  remember: z.boolean(),
});
type Values = z.infer<typeof schema>;

export interface LoginPageProps {
  /** 登录请求；抛出异常时在表单上方显示错误 */
  onLogin?: (values: Values) => Promise<void>;
}

/** 登录页：左侧品牌区（窄屏隐藏）+ 右侧表单，邮箱 / 密码校验、显示密码、记住我、第三方登录 */
export default function LoginPage({ onLogin }: LoginPageProps) {
  const { toast } = useToast();
  const [show, setShow] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const {
    control,
    handleSubmit,
    formState: { isSubmitting },
  } = useForm<Values>({ resolver: zodResolver(schema), defaultValues: { email: '', password: '', remember: true } });

  const submit = async (v: Values) => {
    setError(null);
    try {
      await (
        onLogin ??
        (async (x) => {
          await new Promise((r) => setTimeout(r, 700));
          if (x.email.startsWith('error@')) throw new Error('邮箱或密码不正确');
        })
      )(v);
      toast({ title: '登录成功', description: v.email, type: 'success' });
    } catch (e) {
      setError((e as Error).message);
    }
  };

  return (
    <div className="grid min-h-[560px] lg:grid-cols-2">
      <aside className="relative hidden flex-col justify-between overflow-hidden bg-[linear-gradient(135deg,var(--solid),var(--primary-hi))] p-10 text-white lg:flex">
        <div className="flex items-center gap-2 font-semibold">
          <Sparkles className="size-5" />
          Glass UI
        </div>
        <figure>
          <blockquote className="text-xl font-medium leading-snug tracking-tight">
            “把界面做得安静一点，用户才会注意到真正重要的东西。”
          </blockquote>
          <figcaption className="mt-3 text-sm text-white/80">林晓 · 产品设计负责人</figcaption>
        </figure>
      </aside>

      <main className="flex items-center justify-center p-6 sm:p-10">
        <form onSubmit={handleSubmit(submit)} noValidate className="flex w-full max-w-sm flex-col gap-4">
          <div>
            <h1 className="text-2xl font-semibold tracking-tight">欢迎回来</h1>
            <p className="mt-1 text-[13px] text-muted">登录你的账号以继续</p>
          </div>
          {error && (
            <Alert tone="danger" title="登录失败">
              {error}
            </Alert>
          )}

          <FormField control={control} name="email" label="邮箱">
            {({ field, invalid, id }) => (
              <Input
                id={id}
                type="email"
                autoComplete="email"
                placeholder="you@company.com"
                icon={<Mail />}
                invalid={invalid}
                {...field}
              />
            )}
          </FormField>
          <FormField control={control} name="password" label="密码">
            {({ field, invalid, id }) => (
              <InputGroup
                id={id}
                type={show ? 'text' : 'password'}
                autoComplete="current-password"
                invalid={invalid}
                suffix={
                  <button
                    type="button"
                    aria-label={show ? '隐藏密码' : '显示密码'}
                    onClick={() => setShow((s) => !s)}
                    className="focus-ring flex items-center justify-center rounded text-muted transition-colors hover:text-fg [&>svg]:size-3.5"
                  >
                    {show ? <EyeClosed strokeWidth={1.75} /> : <Eye strokeWidth={1.75} />}
                  </button>
                }
                {...field}
              />
            )}
          </FormField>

          <div className="flex items-center justify-between">
            <FormField control={control} name="remember">
              {({ field }) => <Checkbox label="记住我" checked={field.value} onCheckedChange={field.onChange} />}
            </FormField>
            <a href="#forgot" className="text-[13px] text-primary hover:underline">
              忘记密码？
            </a>
          </div>

          <Button type="submit" size="lg" loading={isSubmitting}>
            登录
          </Button>
          <div className="flex items-center gap-3 text-xs text-muted">
            <Separator className="h-px w-auto flex-1" />或<Separator className="h-px w-auto flex-1" />
          </div>
          <Button type="button" variant="glass" size="lg" icon={<LogIn className="size-4" />}>
            使用 GitHub 继续
          </Button>
          <p className="text-center text-[13px] text-muted">
            还没有账号？
            <a href="#signup" className="text-primary hover:underline">
              立即注册
            </a>
          </p>
        </form>
      </main>
    </div>
  );
}
