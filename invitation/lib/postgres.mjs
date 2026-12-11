import pg from 'pg';

let pool;
export async function savePostgres({token, guest, attendance, guests, events}) {
  if (!process.env.DATABASE_URL) throw new Error('Missing RSVP database configuration');
  if (!pool) {
    pool = new pg.Pool({connectionString:process.env.DATABASE_URL, max:2,
      connectionTimeoutMillis:5000, idleTimeoutMillis:10000, allowExitOnIdle:true});
    pool.on('error', error => console.error('RSVP database connection closed:',error.code || error.name));
  }
  const result = await pool.query(
    'INSERT INTO invitation.replies (token,guest,attendance,guests,events) VALUES ($1,$2,$3,$4,$5::jsonb) ON CONFLICT (token) DO NOTHING',
    [token, guest, attendance, guests, events]);
  if (result.rowCount) return null;
  const prior = await pool.query(
    'SELECT guest,attendance,guests,events FROM invitation.replies WHERE token=$1', [token]);
  if (!prior.rowCount) throw new Error('Unable to verify earlier reply');
  return {...prior.rows[0], events:JSON.stringify(prior.rows[0].events)};
}
