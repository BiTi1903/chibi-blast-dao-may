import {parseArgs} from 'node:util';

// The same HTTP handler and migrations as production, with a private local database.
const {values}=parseArgs({options:{port:{type:'string'}}});
process.env.PORT=values.port||process.env.PORT||'3000';
delete process.env.DB_PATH;
await import('../server.mjs');
