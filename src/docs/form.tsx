import { zodResolver } from '@hookform/resolvers/zod';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import {
  Alert,
  Button,
  Checkbox,
  DatePicker,
  FormField,
  Input,
  RadioGroup,
  Select,
  Switch,
  TagInput,
  Textarea,
  useToast,
} from '../components/ui';
import { DocPage } from './DocPage';

const schema = z.object({
  name: z.string().min(2, '姓名至少 2 个字符'),
  email: z.email('请输入有效的邮箱地址'),
  role: z.string({ error: '请选择职能' }).min(1, '请选择职能'),
  plan: z.enum(['free', 'pro', 'team']),
  due: z.date({ error: '请选择截止日期' }),
  tags: z.array(z.string()).min(1, '至少添加一个标签'),
  bio: z.string().max(80, '简介不超过 80 字').optional(),
  notify: z.boolean(),
  terms: z.literal(true, { error: '请先同意服务条款' }),
});
type Values = z.infer<typeof schema>;

const roles = [
  { value: 'design', label: '设计' },
  { value: 'frontend', label: '前端工程' },
  { value: 'pm', label: '产品' },
];

function Demo() {
  const [result, setResult] = useState<Values | null>(null);
  const { toast } = useToast();
  const {
    control,
    handleSubmit,
    reset,
    formState: { isSubmitting },
  } = useForm<Values>({
    resolver: zodResolver(schema),
    defaultValues: {
      name: '',
      email: '',
      role: '',
      plan: 'pro',
      tags: [],
      bio: '',
      notify: true,
      terms: false as unknown as true,
    },
  });

  const onSubmit = async (v: Values) => {
    await new Promise((r) => setTimeout(r, 700));
    setResult(v);
    toast({ title: '账号已创建', description: v.email, type: 'success' });
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="flex w-full max-w-md flex-col gap-4">
      <FormField control={control} name="name" label="姓名">
        {({ field, invalid, id }) => <Input id={id} placeholder="张三" invalid={invalid} {...field} />}
      </FormField>
      <FormField control={control} name="email" label="邮箱" description="用于接收通知">
        {({ field, invalid, id }) => (
          <Input id={id} type="email" placeholder="you@company.com" invalid={invalid} {...field} />
        )}
      </FormField>
      <FormField control={control} name="role" label="职能">
        {({ field, invalid, id }) => (
          <Select
            id={id}
            options={roles}
            value={field.value || null}
            onValueChange={(v) => field.onChange(v ?? '')}
            invalid={invalid}
          />
        )}
      </FormField>
      <FormField control={control} name="plan" label="套餐">
        {({ field }) => (
          <RadioGroup
            value={field.value}
            onValueChange={field.onChange}
            options={[
              { value: 'free', label: '免费版' },
              { value: 'pro', label: '专业版' },
              { value: 'team', label: '团队版' },
            ]}
          />
        )}
      </FormField>
      <FormField control={control} name="due" label="截止日期">
        {({ field, invalid, id }) => (
          <DatePicker id={id} value={field.value} onValueChange={field.onChange} invalid={invalid} />
        )}
      </FormField>
      <FormField control={control} name="tags" label="标签" description="回车添加">
        {({ field, invalid, id }) => (
          <TagInput id={id} value={field.value} onValueChange={field.onChange} invalid={invalid} />
        )}
      </FormField>
      <FormField control={control} name="bio" label="个人简介">
        {({ field, invalid, id }) => <Textarea id={id} invalid={invalid} {...field} />}
      </FormField>
      <FormField control={control} name="notify">
        {({ field }) => <Switch label="开启产品动态通知" checked={field.value} onCheckedChange={field.onChange} />}
      </FormField>
      <FormField control={control} name="terms">
        {({ field }) => (
          <Checkbox label="我已阅读并同意服务条款" checked={!!field.value} onCheckedChange={field.onChange} />
        )}
      </FormField>
      <div className="flex gap-2">
        <Button type="submit" loading={isSubmitting}>
          创建账号
        </Button>
        <Button
          type="button"
          variant="ghost"
          onClick={() => {
            reset();
            setResult(null);
          }}
        >
          重置
        </Button>
      </div>
      {result && (
        <Alert tone="success" title="提交成功">
          <pre className="mt-1 overflow-x-auto font-mono text-xs">{JSON.stringify(result, null, 2)}</pre>
        </Alert>
      )}
    </form>
  );
}

export default function FormDoc() {
  return (
    <DocPage
      title="Form"
      description="FormField 把 react-hook-form 的 Controller 与标签、描述、错误提示（带高度动画）组合在一起，配合 zod 做校验。请尝试直接提交空表单。"
      demo={<Demo />}
      demoCode={`const schema = z.object({
  name: z.string().min(2, "姓名至少 2 个字符"),
  email: z.email("请输入有效的邮箱地址"),
  role: z.string({ error: "请选择职能" }).min(1, "请选择职能"),
  plan: z.enum(["free", "pro", "team"]),
  due: z.date({ error: "请选择截止日期" }),
  tags: z.array(z.string()).min(1, "至少添加一个标签"),
  bio: z.string().max(80, "简介不超过 80 字").optional(),
  notify: z.boolean(),
  terms: z.literal(true, { error: "请先同意服务条款" }),
});
type Values = z.infer<typeof schema>;

const roles = [
  { value: "design", label: "设计" },
  { value: "frontend", label: "前端工程" },
  { value: "pm", label: "产品" },
];

function Demo() {
  const [result, setResult] = useState<Values | null>(null);
  const { toast } = useToast();
  const {
    control,
    handleSubmit,
    reset,
    formState: { isSubmitting },
  } = useForm<Values>({
    resolver: zodResolver(schema),
    defaultValues: {
      name: "",
      email: "",
      role: "",
      plan: "pro",
      tags: [],
      bio: "",
      notify: true,
      terms: false as unknown as true,
    },
  });

  const onSubmit = async (v: Values) => {
    await new Promise((r) => setTimeout(r, 700));
    setResult(v);
    toast({ title: "账号已创建", description: v.email, type: "success" });
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="flex w-full max-w-md flex-col gap-4">
      <FormField control={control} name="name" label="姓名">
        {({ field, invalid, id }) => <Input id={id} placeholder="张三" invalid={invalid} {...field} />}
      </FormField>
      <FormField control={control} name="email" label="邮箱" description="用于接收通知">
        {({ field, invalid, id }) => (
          <Input id={id} type="email" placeholder="you@company.com" invalid={invalid} {...field} />
        )}
      </FormField>
      <FormField control={control} name="role" label="职能">
        {({ field, invalid, id }) => (
          <Select
            id={id}
            options={roles}
            value={field.value || null}
            onValueChange={(v) => field.onChange(v ?? "")}
            invalid={invalid}
          />
        )}
      </FormField>
      <FormField control={control} name="plan" label="套餐">
        {({ field }) => (
          <RadioGroup
            value={field.value}
            onValueChange={field.onChange}
            options={[
              { value: "free", label: "免费版" },
              { value: "pro", label: "专业版" },
              { value: "team", label: "团队版" },
            ]}
          />
        )}
      </FormField>
      <FormField control={control} name="due" label="截止日期">
        {({ field, invalid, id }) => (
          <DatePicker id={id} value={field.value} onValueChange={field.onChange} invalid={invalid} />
        )}
      </FormField>
      <FormField control={control} name="tags" label="标签" description="回车添加">
        {({ field, invalid, id }) => (
          <TagInput id={id} value={field.value} onValueChange={field.onChange} invalid={invalid} />
        )}
      </FormField>
      <FormField control={control} name="bio" label="个人简介">
        {({ field, invalid, id }) => <Textarea id={id} invalid={invalid} {...field} />}
      </FormField>
      <FormField control={control} name="notify">
        {({ field }) => <Switch label="开启产品动态通知" checked={field.value} onCheckedChange={field.onChange} />}
      </FormField>
      <FormField control={control} name="terms">
        {({ field }) => (
          <Checkbox label="我已阅读并同意服务条款" checked={!!field.value} onCheckedChange={field.onChange} />
        )}
      </FormField>
      <div className="flex gap-2">
        <Button type="submit" loading={isSubmitting}>
          创建账号
        </Button>
        <Button
          type="button"
          variant="ghost"
          onClick={() => {
            reset();
            setResult(null);
          }}
        >
          重置
        </Button>
      </div>
      {result && (
        <Alert tone="success" title="提交成功">
          <pre className="mt-1 overflow-x-auto font-mono text-xs">{JSON.stringify(result, null, 2)}</pre>
        </Alert>
      )}
    </form>
  );
}`}
      code={`const schema = z.object({
  email: z.string().email("请输入有效的邮箱地址"),
});
const { control, handleSubmit } = useForm({ resolver: zodResolver(schema) });

<form onSubmit={handleSubmit(onSubmit)}>
  <FormField control={control} name="email" label="邮箱">
    {({ field, invalid, id }) => (
      <Input id={id} invalid={invalid} {...field} />
    )}
  </FormField>
  <Button type="submit">提交</Button>
</form>

// Select / Switch / Checkbox / RadioGroup 使用受控写法：
// value={field.value} onValueChange={field.onChange}`}
      props={[
        { name: 'control', type: 'Control<T>', desc: 'useForm 返回的 control' },
        { name: 'name', type: 'Path<T>', desc: '字段路径' },
        { name: 'label / description', type: 'ReactNode', desc: '标签与辅助说明' },
        {
          name: 'children',
          type: '({ field, invalid, id }) => ReactNode',
          desc: 'render prop：field 为 RHF 绑定，id 与 label 关联',
        },
      ]}
    />
  );
}
