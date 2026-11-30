/** Leitura de respostas já marcadas como história; não envia nem altera dados. */
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { registerHooks } from 'node:module';
import { createClient } from '@supabase/supabase-js';

const web = resolve(process.cwd(), 'apps/web');
registerHooks({ resolve(specifier, context, nextResolve) {
  if (specifier.startsWith('.') && !/\.[a-z]+$/i.test(specifier) && context.parentURL?.includes('/apps/web/src/'))
    return nextResolve(`${specifier}.ts`, context);
  return nextResolve(specifier, context);
} });
const { respostaPareceHistoria } = await import(pathToFileURL(resolve(web, 'src/lib/ayla/historia-whatsapp.ts')).href);
const db = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY,
  { auth: { persistSession: false, autoRefreshToken: false } });
const { data, error } = await db.from('ayla_messages').select('id,created_at,texto,metadata')
  .eq('direcao', 'outbound').not('metadata->historia_whatsapp', 'is', null)
  .order('created_at', { ascending: false }).limit(60);
if (error) throw error;
const linhas = (data ?? []).map((m) => ({ id: m.id, data: m.created_at,
  origem: m.metadata?.historia_whatsapp?.origem, passa: respostaPareceHistoria(m.texto ?? ''),
  tamanho: m.texto?.length ?? 0 }));
console.log(JSON.stringify({ total: linhas.length, passam: linhas.filter((l) => l.passa).length,
  rejeitadas: linhas.filter((l) => !l.passa) }, null, 2));
