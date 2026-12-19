import {parseArgs} from 'node:util';

// The same HTTP handler and migrations as production, with a private local database.
const {values}=parseArgs({options:{port:{type:'string'}}});
process.env.PORT=values.port||process.env.PORT||'3000';
process.env.CHIBI_LOCAL_DEV='1';
await import('../server.mjs');
