import { listTemplates } from 'gh-profile';
import { Editor } from '@/components/Editor';
import { getPluginOptions } from '@/lib/catalog';

export default function EditorPage() {
  const templates = listTemplates().map(({ id, name }) => ({ id, name }));
  return <Editor templates={templates} plugins={getPluginOptions()} />;
}
