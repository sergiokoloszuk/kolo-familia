import {defineConfig} from "vitest/config";
import {fileURLToPath} from "node:url";
export default defineConfig({root:fileURLToPath(new URL("../../../",import.meta.url)),resolve:{alias:{"@":fileURLToPath(new URL("../../../apps/web/src/",import.meta.url))}},test:{include:["scripts/bancada/ayla-referencias/g02-wa-fontes-depois.test.mts","apps/web/src/lib/ayla/extrator-sombra.test.ts","apps/web/src/lib/ayla/extrator-escrita.test.ts","apps/web/src/lib/conhecimento/fronteira-do-fato.test.ts","apps/web/src/lib/ayla/perfil-marcos.test.ts"],environment:"node"}});
