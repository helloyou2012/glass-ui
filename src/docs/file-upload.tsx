import { useState } from 'react';
import { FileUpload } from '../components/ui';
import { DocPage } from './DocPage';

export default function FileUploadDoc() {
  const [f, setF] = useState<File[]>([]);
  return (
    <DocPage
      title="FileUpload"
      description="拖拽或点击选择文件，显示文件列表并可移除，支持大小上限。组件只管理文件列表，上传请求由你自己发起。"
      demo={
        <div className="w-full max-w-md">
          <FileUpload value={f} onValueChange={setF} maxSize={5 * 1024 * 1024} />
        </div>
      }
      demoCode={`const [f, setF] = useState<File[]>([]);

<div className="w-full max-w-md">
  <FileUpload value={f} onValueChange={setF} maxSize={5 * 1024 * 1024} />
</div>`}
      code={`const [files, setFiles] = useState<File[]>([]);
<FileUpload value={files} onValueChange={setFiles} accept="image/*" maxSize={5 * 1024 * 1024} />`}
      props={[
        { name: 'value / onValueChange', type: 'File[] / fn', desc: '受控文件列表' },
        { name: 'accept', type: 'string', desc: '允许的类型，如 image/*' },
        { name: 'multiple', type: 'boolean', def: 'true', desc: '是否多选' },
        { name: 'maxSize', type: 'number', desc: '单个文件上限（字节），超出的会被忽略并提示' },
      ]}
    />
  );
}
