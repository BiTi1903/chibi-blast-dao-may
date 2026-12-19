import {openVoice} from './voice.js';
export {RoomVoice} from './voice.js';
export {ArenaLive} from './live.js';
import game from './index.js';
import {ready} from './bootstrap.js';
import rooms from '../drizzle/0000_rooms.sql';
import profiles from '../drizzle/0001_profiles.sql';
import codes from '../drizzle/0002_game_codes.sql';
import maze from '../drizzle/0003_maze.sql';
import password from '../drizzle/0004_password.sql';
import ranked from '../drizzle/0005_ranked.sql';

import resilience from '../drizzle/0006_resilience.sql';
import scores from '../drizzle/0007_scores.sql';
const schema = [
  ['0000_rooms.sql', rooms], ['0001_profiles.sql', profiles],
  ['0002_game_codes.sql', codes], ['0003_maze.sql', maze],
  ['0004_password.sql', password], ['0005_ranked.sql', ranked], ['0006_resilience.sql', resilience], ['0007_scores.sql', scores]
];
const routes = new Set(['/api/profile', '/api/duel', '/api/room']);
export default {
  async fetch(request, env) {
    const url=new URL(request.url),path=url.pathname;
    const voice=/^\/api\/voice\/(arena|kitchen|caro)\/([A-Z0-9]{6})$/.exec(path);
    if (voice||/^\/api\/live\/[A-Z0-9]{6}$/.test(path)) {
      const origin=request.headers.get('Origin');
      const local=url.hostname==='127.0.0.1'&&origin===url.origin;
      if(request.headers.get('Upgrade')?.toLowerCase()!=='websocket'||!local&&origin!=='https://biti1903.github.io')
        return new Response(null,{status:403});
      if(voice)return openVoice(request,env,voice[1],voice[2]);
      return env.ARENAS.getByName(path.slice(-6)).fetch(request)
    }
    if (!routes.has(path)) {
      return new Response(null, {status:404});
    }
    if (request.method === 'OPTIONS') return game.fetch(request, env);
    if (request.method !== 'POST') return new Response(null, {status:405, headers:{Allow:'POST, OPTIONS'}});
    try {
      await ready(env.DB, schema);
    } catch {
      return Response.json({error:'Chưa kết nối được dữ liệu game.'},
        {status:503, headers:{'cache-control':'no-store'}});
    }
    const response=await game.fetch(request,{DB:env.DB,D1_FRESH:true});
    response.headers.set('X-Chibi-Release',env.CHIBI_RELEASE||'local');
    return response;
  }
};
