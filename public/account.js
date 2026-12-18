import {bindings, settingsDefaults, initialRules} from './cloud.js';

const REGISTRY_KEY = 'chibiblast.accounts.v2';
const SESSION_KEY = 'chibiblast.session.v2';
const DATA_PREFIX = 'chibiblast.acc.v2.';

export function cleanUsername(raw){
 return String(raw||'').trim().toLowerCase().replace(/[^a-z0-9._-]/g,'').slice(0,18);
}

export function cleanDisplayName(raw){
 return String(raw||'').trim().replace(/[<>]/g,'').slice(0,14);
}

export function hashPassword(username, password){
 const str = 'cb::' + cleanUsername(username) + '::' + String(password||'');
 let h1 = 0x811c9dc5, h2 = 0x9e3779b9;
 for(let i=0;i<str.length;i++){
  const c = str.charCodeAt(i);
  h1 = Math.imul(h1 ^ c, 0x01000193) >>> 0;
  h2 = Math.imul(h2 ^ (c + i), 0x85ebca6b) >>> 0;
 }
 return h1.toString(16).padStart(8,'0') + h2.toString(16).padStart(8,'0');
}

export function createFreshUser(displayName='Tân Binh', hero=0, reducedMotion=false){
 return {
  name: cleanDisplayName(displayName) || 'Tân Binh',
  hero: Math.min(3, Math.max(0, hero|0)),
  xp: 0,
  coins: 0,
  gems: 0,
  gun: [[0,0,0],[0,0,0],[0,0,0],[0,0,0]],
  owned: [0,0,0,0,0,0,0],
  sound: true,
  assist: true,
  rounds: 0,
  kills: 0,
  wins: 0,
  duelWins: 0,
  missionsDone: 0,
  book: [],
  served: [0,0,0,0],
  followName: false,
  pov: '3rd',
  threeD: true,
  ...settingsDefaults,
  effects: !reducedMotion,
  keys: {...bindings},
  rules: {...initialRules}
 };
}

function readRegistry(storage){
 try{
  const parsed = JSON.parse(storage.getItem(REGISTRY_KEY));
  return parsed && typeof parsed === 'object' ? parsed : {};
 }catch{return {}}
}

function writeRegistry(storage, reg){
 storage.setItem(REGISTRY_KEY, JSON.stringify(reg));
}

export function listAccounts(storage){
 const reg = readRegistry(storage);
 return Object.entries(reg).map(([username, meta])=>({
  username,
  displayName: meta.displayName || username,
  hero: meta.hero|0,
  xp: meta.xp|0,
  updatedAt: meta.updatedAt||0
 })).sort((a,b)=>b.updatedAt-a.updatedAt);
}

export function getActiveSession(storage){
 try{
  const u = cleanUsername(storage.getItem(SESSION_KEY));
  if(!u) return '';
  const reg = readRegistry(storage);
  return reg[u] ? u : '';
 }catch{return ''}
}

export function setActiveSession(storage, username){
 const u = cleanUsername(username);
 if(u) storage.setItem(SESSION_KEY, u);
 else storage.removeItem(SESSION_KEY);
}

export function loadAccountData(storage, username){
 const u = cleanUsername(username);
 if(!u) return null;
 try{
  const raw = storage.getItem(DATA_PREFIX + u);
  return raw ? JSON.parse(raw) : null;
 }catch{return null}
}

export function saveAccountData(storage, username, userData){
 const u = cleanUsername(username);
 if(!u) return false;
 const reg = readRegistry(storage);
 if(!reg[u]) return false;
 reg[u].displayName = cleanDisplayName(userData.name) || reg[u].displayName || u;
 reg[u].hero = userData.hero|0;
 reg[u].xp = userData.xp|0;
 reg[u].updatedAt = Date.now();
 writeRegistry(storage, reg);
 storage.setItem(DATA_PREFIX + u, JSON.stringify(userData));
 return true;
}

export function registerAccount(storage, {username, password, displayName, hero=0, reducedMotion=false}){
 const u = cleanUsername(username);
 if(u.length < 3) return {ok:false, error:'Tên tài khoản cần ít nhất 3 ký tự (chữ không dấu, số).'};
 if(String(password||'').length < 4) return {ok:false, error:'Mật khẩu cần ít nhất 4 ký tự.'};
 const reg = readRegistry(storage);
 if(reg[u]) return {ok:false, error:'Tên tài khoản này đã tồn tại trên thiết bị. Hãy chọn Đăng nhập!'};
 const name = cleanDisplayName(displayName) || u;
 const data = createFreshUser(name, hero, reducedMotion);
 reg[u] = {
  hash: hashPassword(u, password),
  displayName: name,
  hero: data.hero,
  xp: 0,
  createdAt: Date.now(),
  updatedAt: Date.now()
 };
 writeRegistry(storage, reg);
 storage.setItem(DATA_PREFIX + u, JSON.stringify(data));
 setActiveSession(storage, u);
 return {ok:true, username:u, data};
}

export function loginAccount(storage, {username, password}){
 const u = cleanUsername(username);
 const reg = readRegistry(storage);
 const entry = reg[u];
 if(!entry) return {ok:false, error:'Không tìm thấy tài khoản “'+u+'” trên thiết bị này.'};
 if(entry.hash !== hashPassword(u, password)) return {ok:false, error:'Mật khẩu chưa đúng.'};
 const data = loadAccountData(storage, u) || createFreshUser(entry.displayName, entry.hero);
 setActiveSession(storage, u);
 return {ok:true, username:u, data};
}
