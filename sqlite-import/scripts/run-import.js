// Reads the DB password from terraform/secrets.tfvars and hands it to the import only through its environment.
const fs = require('fs');
const path = require('path');
const { spawnSync } = require('child_process');
const root = path.resolve(__dirname, '..');
const text = fs.readFileSync(path.join(root, '../terraform/secrets.tfvars'), 'utf8');
const match = text.match(/^[ \t]*db_user_password[ \t]*=[ \t]*("(?:[^"\\]|\\.)*")/m);
if (!match) throw new Error('db_user_password not found as a quoted string');
const { status, signal } = spawnSync(process.execPath, [path.join(__dirname, 'import-from-postgres.js')], {
  stdio: 'inherit',
  timeout: 540000,
  env: {
    ...process.env,
    SQLITE_PATH: path.join(root, 'whoishiring.db'),
    PGHOST: 'whoishiring.crn760xthcj6.us-west-1.rds.amazonaws.com',
    PGPORT: '5432',
    PGDATABASE: 'whoishiring',
    PGUSER: 'whoishiring',
    PGPASSWORD: JSON.parse(match[1]),
    PGSSLMODE: 'verify-full',
    PGCONNECT_TIMEOUT: '20',
    NODE_EXTRA_CA_CERTS: path.join(root, 'certs/global-bundle.pem'),
  },
});
if (signal) console.error(`Import stopped by ${signal}`);
process.exitCode = status === null ? 1 : status;
