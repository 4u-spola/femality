import { readFile } from 'node:fs/promises';
import path from 'node:path';
import postgres from 'postgres';

const isOptional = process.argv.includes('--optional');

async function main() {
  if (process.env.SKIP_DB_MIGRATE === 'true') {
    console.log('[predeploy] SKIP_DB_MIGRATE=true — omitiendo migraciones.');
    return;
  }

  const databaseUrl = (
    process.env.DATABASE_URL ||
    process.env.SUPABASE_DB_URL ||
    process.env.POSTGRES_URL ||
    ''
  ).trim();

  if (!databaseUrl) {
    const msg =
      '[predeploy] Falta DATABASE_URL (o SUPABASE_DB_URL). Copia el Connection String (Session/Transaction Pooler) desde Supabase > Connect.';
    if (isOptional) {
      console.warn(`${msg} Continuando porque se ejecutó en modo --optional.`);
      return;
    }
    console.error(msg);
    process.exit(1);
  }

  const schemaPath = path.resolve(process.cwd(), 'supabase', 'schema.sql');
  const schemaSql = await readFile(schemaPath, 'utf8');

  const isLocal =
    databaseUrl.includes('localhost') || databaseUrl.includes('127.0.0.1');

  const sql = postgres(databaseUrl, {
    prepare: false,
    max: 1,
    ssl: isLocal ? false : 'require',
    connect_timeout: 15,
  });

  try {
    console.log('[predeploy] Aplicando migraciones desde supabase/schema.sql...');
    await sql.begin(async (tx) => {
      await tx.unsafe(schemaSql);
    });
    console.log('[predeploy] Migraciones completadas correctamente.');
  } catch (err) {
    console.error('[predeploy] Error ejecutando migraciones:', err);
    process.exitCode = 1;
  } finally {
    await sql.end({ timeout: 5 });
  }
}

main();
