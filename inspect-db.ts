import { Pool } from 'pg';
import * as dotenv from 'dotenv';
dotenv.config();

async function main() {
  const pool = new Pool({ connectionString: process.env.DATABASE_URL });
  try {
    console.log('--- Column Types for "users", "roles", "roles_users" ---');
    const cols = await pool.query(`
      SELECT table_name, column_name, data_type, udt_name
      FROM information_schema.columns 
      WHERE table_name IN ('users', 'roles', 'roles_users');
    `);
    console.table(cols.rows);

    console.log('\n--- Sequence Detailed Information ---');
    const sequences = await pool.query(`
      SELECT sequence_name, data_type, start_value, minimum_value, maximum_value, increment_by, cycle
      FROM information_schema.sequences;
    `);
    console.table(sequences.rows);

    console.log('\n--- Current Sequence Values ---');
    const seqNames = ['users_id_seq', 'roles_id_seq'];
    for (const name of seqNames) {
      try {
        const val = await pool.query(`SELECT last_value FROM ${name}`);
        console.log(`${name} last_value:`, val.rows[0].last_value);
      } catch (e) {
        console.log(`${name} error or no last_value access:`, e.message);
      }
    }
  } catch (error) {
    console.error('Execution error:', error);
  } finally {
    await pool.end();
  }
}

main();
