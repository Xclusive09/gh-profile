import { Home } from '@/components/Home';
import { getTemplateOptions } from '@/lib/catalog';

export default async function HomePage() {
  return <Home templates={await getTemplateOptions()} />;
}
