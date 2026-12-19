import { Pool } from "pg";

const connectionString = process.env.DATABASE_URL?.trim();
const connection = connectionString
  ? { connectionString, ssl: true, enableChannelBinding: true }
  : {
      host: process.env.POSTGRES_HOST,
      port: process.env.POSTGRES_PORT,
      database: process.env.POSTGRES_DB,
      user: process.env.POSTGRES_USER,
      password: process.env.POSTGRES_PASSWORD,
    };

const database = new Pool({
  ...connection,
  connectionTimeoutMillis: 2_000,
  query_timeout: 3_000,
});

function logDatabaseError(error) {
  console.error("Falha ao consultar o PostgreSQL.", error.code ?? error.name);
}

database.on("error", logDatabaseError);

const headers = { "Cache-Control": "no-store" };

export async function GET() {
  try {
    const {
      rows: [status],
    } = await database.query(`
      SELECT statement_timestamp() AS "timestamp",
             current_setting('server_version') AS "databaseVersion",
             current_setting('max_connections')::int AS "maxConnections",
             count(*)::int AS "openConnections"
      FROM pg_catalog.pg_stat_activity
      WHERE backend_type = 'client backend'
      HAVING pg_has_role(current_user, 'pg_read_all_stats', 'USAGE')
    `);

    if (!status) {
      const error = new Error(
        "O usuário do banco precisa de acesso a pg_read_all_stats.",
      );
      error.code = "42501";
      throw error;
    }

    return Response.json(status, { headers });
  } catch (error) {
    logDatabaseError(error);
    return Response.json(
      { error: "Banco de dados indisponível." },
      { status: 503, headers },
    );
  }
}
