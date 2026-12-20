import { Kbd } from '../components/ui';
import { DocPage } from './DocPage';

export default function KbdDoc() {
  return (
    <DocPage
      title="Kbd"
      description="键盘快捷键标签。"
      demo={
        <>
          <Kbd>⌘</Kbd>
          <Kbd>K</Kbd>
          <Kbd>Esc</Kbd>
          <span className="flex gap-1">
            <Kbd>Ctrl</Kbd>
            <Kbd>Shift</Kbd>
            <Kbd>P</Kbd>
          </span>
        </>
      }
      demoCode={`<Kbd>⌘</Kbd>
<Kbd>K</Kbd>
<Kbd>Esc</Kbd>
<span className="flex gap-1">
  <Kbd>Ctrl</Kbd>
  <Kbd>Shift</Kbd>
  <Kbd>P</Kbd>
</span>`}
      code={`<Kbd>⌘</Kbd><Kbd>K</Kbd>`}
    />
  );
}
