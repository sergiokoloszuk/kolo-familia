export async function createClient(){if(!globalThis.__PACOTE_DB)throw Error('Banco de QA ausente');return globalThis.__PACOTE_DB}
export function createServiceRoleClient(){if(!globalThis.__PACOTE_DB)throw Error('Banco de QA ausente');return globalThis.__PACOTE_DB}
export function cookies(){throw Error('Cookies reais proibidos no laboratório')}
export function headers(){throw Error('Headers reais proibidos no laboratório')}
export function revalidatePath(){}
export function revalidateTag(){}
