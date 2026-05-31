import { useState, useEffect } from 'react';
import { Trophy, Crown, RotateCcw, ChevronLeft, ChevronRight, Check, ArrowRight, Pencil } from 'lucide-react';

const FLAG = {
  'México':'🇲🇽','Corea del Sur':'🇰🇷','Sudáfrica':'🇿🇦','República Checa':'🇨🇿',
  'Canadá':'🇨🇦','Suiza':'🇨🇭','Catar':'🇶🇦','Bosnia y Herzegovina':'🇧🇦',
  'Brasil':'🇧🇷','Marruecos':'🇲🇦','Escocia':'🏴󠁧󠁢󠁳󠁣󠁴󠁿','Haití':'🇭🇹',
  'Estados Unidos':'🇺🇸','Australia':'🇦🇺','Paraguay':'🇵🇾','Turquía':'🇹🇷',
  'Alemania':'🇩🇪','Ecuador':'🇪🇨','Costa de Marfil':'🇨🇮','Curazao':'🇨🇼',
  'Países Bajos':'🇳🇱','Japón':'🇯🇵','Túnez':'🇹🇳','Suecia':'🇸🇪',
  'Bélgica':'🇧🇪','Irán':'🇮🇷','Egipto':'🇪🇬','Nueva Zelanda':'🇳🇿',
  'España':'🇪🇸','Uruguay':'🇺🇾','Arabia Saudí':'🇸🇦','Cabo Verde':'🇨🇻',
  'Francia':'🇫🇷','Senegal':'🇸🇳','Noruega':'🇳🇴','Irak':'🇮🇶',
  'Argentina':'🇦🇷','Austria':'🇦🇹','Argelia':'🇩🇿','Jordania':'🇯🇴',
  'Portugal':'🇵🇹','Colombia':'🇨🇴','Uzbekistán':'🇺🇿','R.D. del Congo':'🇨🇩',
  'Inglaterra':'🏴󠁧󠁢󠁥󠁮󠁧󠁿','Croacia':'🇭🇷','Panamá':'🇵🇦','Ghana':'🇬🇭',
};

const GROUPS = {
  A:['México','Corea del Sur','Sudáfrica','República Checa'],
  B:['Canadá','Suiza','Catar','Bosnia y Herzegovina'],
  C:['Brasil','Marruecos','Escocia','Haití'],
  D:['Estados Unidos','Australia','Paraguay','Turquía'],
  E:['Alemania','Ecuador','Costa de Marfil','Curazao'],
  F:['Países Bajos','Japón','Túnez','Suecia'],
  G:['Bélgica','Irán','Egipto','Nueva Zelanda'],
  H:['España','Uruguay','Arabia Saudí','Cabo Verde'],
  I:['Francia','Senegal','Noruega','Irak'],
  J:['Argentina','Austria','Argelia','Jordania'],
  K:['Portugal','Colombia','Uzbekistán','R.D. del Congo'],
  L:['Inglaterra','Croacia','Panamá','Ghana'],
};
const LETTERS = Object.keys(GROUPS);
const STORE_KEY = 'pronostico-wc2026-v1';

// ---- Official knockout structure (matches 73–104) ----
// pos: group position (1=winner, 2=runner-up). third: best-3rd slot. win/lose: feeder match.
const MATCHES = {
  73:{a:{pos:2,g:'A'}, b:{pos:2,g:'B'}},
  74:{a:{pos:1,g:'E'}, b:{third:true}},
  75:{a:{pos:1,g:'F'}, b:{pos:2,g:'C'}},
  76:{a:{pos:1,g:'C'}, b:{pos:2,g:'F'}},
  77:{a:{pos:1,g:'I'}, b:{third:true}},
  78:{a:{pos:2,g:'E'}, b:{pos:2,g:'I'}},
  79:{a:{pos:1,g:'A'}, b:{third:true}},
  80:{a:{pos:1,g:'L'}, b:{third:true}},
  81:{a:{pos:1,g:'D'}, b:{third:true}},
  82:{a:{pos:1,g:'G'}, b:{third:true}},
  83:{a:{pos:2,g:'K'}, b:{pos:2,g:'L'}},
  84:{a:{pos:1,g:'H'}, b:{pos:2,g:'J'}},
  85:{a:{pos:1,g:'B'}, b:{third:true}},
  86:{a:{pos:1,g:'J'}, b:{pos:2,g:'H'}},
  87:{a:{pos:1,g:'K'}, b:{third:true}},
  88:{a:{pos:2,g:'D'}, b:{pos:2,g:'G'}},
  89:{a:{win:74}, b:{win:77}},
  90:{a:{win:73}, b:{win:75}},
  91:{a:{win:76}, b:{win:78}},
  92:{a:{win:79}, b:{win:80}},
  93:{a:{win:83}, b:{win:84}},
  94:{a:{win:81}, b:{win:82}},
  95:{a:{win:86}, b:{win:88}},
  96:{a:{win:85}, b:{win:87}},
  97:{a:{win:89}, b:{win:90}},
  98:{a:{win:93}, b:{win:94}},
  99:{a:{win:91}, b:{win:92}},
  100:{a:{win:95}, b:{win:96}},
  101:{a:{win:97}, b:{win:98}},
  102:{a:{win:99}, b:{win:100}},
  103:{a:{lose:101}, b:{lose:102}},
  104:{a:{win:101}, b:{win:102}},
};
// Allowed source groups for each best-3rd slot (FIFA rotation ranges)
const THIRD_SLOTS = {
  74:['A','B','C','D','F'], 77:['C','D','F','G','H'], 79:['C','E','F','H','I'],
  80:['E','H','I','J','K'], 81:['B','E','F','I','J'], 82:['A','E','H','I','J'],
  85:['E','F','G','I','J'], 87:['D','E','I','J','L'],
};
const ROUNDS = [
  {key:'r32', name:'Dieciseisavos', short:'16vos', matches:[73,74,75,76,77,78,79,80,81,82,83,84,85,86,87,88]},
  {key:'r16', name:'Octavos', short:'8vos', matches:[89,90,91,92,93,94,95,96]},
  {key:'qf', name:'Cuartos', short:'4tos', matches:[97,98,99,100]},
  {key:'sf', name:'Semifinales', short:'Semis', matches:[101,102]},
  {key:'final', name:'Final', short:'Final', matches:[104,103]},
];

// Assign the 8 qualifying third-place groups to the 8 third slots (constraint matching)
function assignThirds(groups){
  const slots = Object.keys(THIRD_SLOTS).map(Number);
  const cand = {}; slots.forEach(s => cand[s] = groups.filter(g => THIRD_SLOTS[s].includes(g)));
  const order = [...slots].sort((a,b)=>cand[a].length-cand[b].length);
  const used = new Set(); const res = {};
  const bt = i => {
    if(i===order.length) return true;
    const s = order[i];
    for(const g of cand[s]){
      if(used.has(g)) continue;
      used.add(g); res[s]=g;
      if(bt(i+1)) return true;
      used.delete(g); delete res[s];
    }
    return false;
  };
  if(bt(0)) return res;
  // Fallback (shouldn't trigger for valid 8-team subsets): fill remaining slots in order
  const leftover = groups.filter(g=>!Object.values(res).includes(g));
  order.forEach(s=>{ if(!res[s] && leftover.length) res[s]=leftover.shift(); });
  return res;
}

const CSS = `
@import url('https://fonts.googleapis.com/css2?family=Anton&family=Hanken+Grotesk:wght@400;500;600;700;800;900&display=swap');
.wc *{box-sizing:border-box;-webkit-tap-highlight-color:transparent;}
.wc{--ink:#070b09;--ink2:#0d1411;--ink3:#131c17;--line:rgba(255,255,255,.08);
  --green:#2ce081;--greenD:rgba(44,224,129,.14);--amber:#f6b13c;--amberD:rgba(246,177,60,.13);
  --cream:#f3f1e9;--muted:#8b968e;
  font-family:'Hanken Grotesk',system-ui,sans-serif;color:var(--cream);
  background:var(--ink);min-height:100vh;position:relative;overflow-x:hidden;}
.wc-bg{position:fixed;inset:0;z-index:0;pointer-events:none;}
.wc-bg .g1{position:absolute;top:-18%;left:-22%;width:75%;height:55%;
  background:radial-gradient(circle,rgba(44,224,129,.20),transparent 70%);}
.wc-bg .g2{position:absolute;bottom:-18%;right:-22%;width:75%;height:55%;
  background:radial-gradient(circle,rgba(246,177,60,.15),transparent 70%);}
.wc-bg .grain{position:absolute;inset:0;opacity:.05;mix-blend-mode:overlay;
  background-image:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='120' height='120'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.9' numOctaves='3'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E");}
.wc-wrap{position:relative;z-index:1;max-width:480px;margin:0 auto;padding:0 16px 150px;}

.hd{display:flex;align-items:flex-start;justify-content:space-between;padding:24px 2px 8px;}
.kick{font-size:10px;letter-spacing:.34em;color:var(--green);font-weight:800;text-transform:uppercase;}
.title{font-family:'Anton';font-size:60px;line-height:.86;letter-spacing:.01em;margin:6px 0 0;
  background:linear-gradient(170deg,var(--cream),#9aa79f);-webkit-background-clip:text;background-clip:text;color:transparent;}
.tag{display:inline-block;margin-top:9px;font-size:12px;color:var(--muted);font-weight:600;}
.reset-top{width:40px;height:40px;border-radius:12px;border:1px solid var(--line);background:var(--ink2);
  color:var(--muted);display:grid;place-items:center;cursor:pointer;flex:0 0 auto;margin-top:14px;}
.reset-top:active{transform:scale(.94);}

.pills{display:flex;gap:7px;overflow-x:auto;padding:12px 2px 6px;scrollbar-width:none;}
.pills::-webkit-scrollbar{display:none;}
.pill{flex:0 0 auto;width:38px;height:38px;border-radius:11px;border:1px solid var(--line);
  background:var(--ink2);color:var(--muted);font-weight:800;font-size:15px;display:grid;place-items:center;
  position:relative;cursor:pointer;transition:.15s;}
.pill.cur{border-color:var(--cream);color:var(--cream);}
.pill.done{background:var(--greenD);border-color:rgba(44,224,129,.45);color:var(--green);}
.pill .dot{position:absolute;top:-4px;right:-4px;width:15px;height:15px;border-radius:50%;
  background:var(--green);color:#06150c;display:grid;place-items:center;border:2px solid var(--ink);}
.rpill{flex:0 0 auto;padding:9px 14px;border-radius:11px;border:1px solid var(--line);background:var(--ink2);
  color:var(--muted);font-weight:800;font-size:13px;cursor:pointer;white-space:nowrap;transition:.15s;}
.rpill.cur{border-color:var(--cream);color:var(--cream);}
.rpill.done{background:var(--greenD);border-color:rgba(44,224,129,.4);color:var(--green);}

.card{background:linear-gradient(180deg,var(--ink2),var(--ink));border:1px solid var(--line);
  border-radius:24px;padding:18px 16px;margin-top:8px;animation:rise .35s ease both;}
@keyframes rise{from{opacity:0;transform:translateY(10px);}to{opacity:1;transform:none;}}
.ghead{display:flex;align-items:center;gap:12px;}
.gletter{font-family:'Anton';font-size:48px;line-height:1;color:var(--green);width:46px;text-align:center;}
.gmeta{flex:1;min-width:0;}
.gmeta h2{margin:0;font-size:17px;font-weight:800;}
.gmeta p{margin:3px 0 0;font-size:11.5px;color:var(--muted);line-height:1.4;}
.navbtn{width:38px;height:38px;border-radius:11px;border:1px solid var(--line);background:var(--ink3);
  color:var(--cream);display:grid;place-items:center;cursor:pointer;flex:0 0 auto;}
.navbtn:active{transform:scale(.94);}
.navbtn:disabled{opacity:.28;cursor:default;}

.teams{margin-top:16px;display:flex;flex-direction:column;gap:9px;}
.team{display:flex;align-items:center;gap:13px;width:100%;text-align:left;padding:10px 13px;
  border-radius:15px;border:1px solid var(--line);background:var(--ink3);color:var(--cream);
  cursor:pointer;transition:.18s;}
.team:active{transform:scale(.99);}
.team .badge{width:38px;height:38px;flex:0 0 auto;border-radius:11px;border:1.5px dashed rgba(255,255,255,.16);
  display:grid;place-items:center;font-family:'Anton';font-size:20px;color:var(--muted);transition:.18s;}
.team .flag{font-size:25px;line-height:1;}
.team .tname{flex:1;font-weight:700;font-size:15px;}
.team .status{font-family:'Anton';font-size:14px;color:var(--muted);}
.team.tq{border-color:rgba(44,224,129,.45);background:linear-gradient(90deg,var(--greenD),var(--ink3) 62%);}
.team.tq .badge{border-style:solid;border-color:transparent;background:var(--green);color:#06150c;}
.team.tq .status{color:var(--green);}
.team.tp{border-color:rgba(246,177,60,.42);background:linear-gradient(90deg,var(--amberD),var(--ink3) 62%);}
.team.tp .badge{border-style:solid;border-color:transparent;background:var(--amber);color:#1a1205;}
.team.tp .status{color:var(--amber);}
.team.to{opacity:.6;}
.team.to .badge{border-style:solid;border-color:transparent;background:#34403a;color:#aab4ad;}

.legend{display:flex;flex-wrap:wrap;gap:13px;margin-top:15px;font-size:11px;color:var(--muted);}
.legend span{display:inline-flex;align-items:center;gap:6px;}
.legend i{width:9px;height:9px;border-radius:3px;display:inline-block;}

.strip{margin-top:14px;border-radius:15px;border:1px solid rgba(44,224,129,.28);background:var(--greenD);
  padding:12px 14px;font-size:13px;line-height:1.5;}
.strip b{color:var(--green);} .strip .amb{color:var(--amber);}

.intro{font-size:13.5px;line-height:1.6;color:var(--muted);} .intro b{color:var(--cream);}
.sec-h{font-family:'Anton';font-size:13px;letter-spacing:.06em;color:var(--muted);
  text-transform:uppercase;margin:22px 2px 11px;}

.third{display:flex;align-items:center;gap:12px;padding:10px 13px;border-radius:14px;border:1px solid var(--line);
  background:var(--ink3);width:100%;text-align:left;color:var(--cream);cursor:pointer;transition:.16s;margin-bottom:8px;}
.third:active{transform:scale(.99);}
.third .glab{font-family:'Anton';font-size:15px;color:var(--amber);width:20px;text-align:center;}
.third .flag{font-size:23px;} .third .tname{flex:1;font-weight:700;font-size:14.5px;}
.third .chk{width:24px;height:24px;border-radius:8px;border:1.5px solid rgba(255,255,255,.18);
  display:grid;place-items:center;color:transparent;flex:0 0 auto;}
.third.sel{border-color:rgba(44,224,129,.5);background:var(--greenD);}
.third.sel .chk{background:var(--green);border-color:transparent;color:#06150c;}
.third.full:not(.sel){opacity:.42;}

/* knockout match */
.match{background:var(--ink3);border:1px solid var(--line);border-radius:18px;padding:12px 13px 13px;
  margin-bottom:11px;animation:rise .3s ease both;}
.mhead{font-family:'Anton';font-size:11px;letter-spacing:.08em;color:var(--muted);margin-bottom:9px;text-transform:uppercase;}
.mteam{display:flex;align-items:center;gap:12px;width:100%;text-align:left;padding:9px 11px;border-radius:12px;
  border:1px solid transparent;background:rgba(255,255,255,.03);color:var(--cream);cursor:pointer;transition:.16s;}
.mteam:active{transform:scale(.99);}
.mteam .flag{font-size:23px;} .mteam .mn{flex:1;font-weight:700;font-size:14.5px;}
.mteam .wico{width:22px;height:22px;border-radius:7px;background:var(--green);color:#06150c;
  display:grid;place-items:center;flex:0 0 auto;}
.mteam.win{border-color:rgba(44,224,129,.5);background:var(--greenD);}
.mteam.lose{opacity:.4;} .mteam.pend{opacity:.55;cursor:default;}
.mteam.pend .mn{color:var(--muted);font-weight:600;font-style:italic;}
.mvs{display:flex;align-items:center;gap:9px;margin:6px 4px;}
.mvs .ln{flex:1;height:1px;background:var(--line);}
.mvs .lbl{font-family:'Anton';font-size:10px;color:var(--muted);letter-spacing:.12em;}
.tp-tag{display:inline-block;font-family:'Anton';font-size:10px;color:var(--amber);letter-spacing:.08em;}

/* champion */
.champ{text-align:center;padding:14px 0 6px;animation:rise .45s ease both;}
.champ .trophy{width:80px;height:80px;margin:0 auto;border-radius:24px;
  background:linear-gradient(160deg,var(--amber),#d98a1f);color:#1a1205;display:grid;place-items:center;
  box-shadow:0 14px 44px rgba(246,177,60,.32);}
.champ .ck{font-size:11px;letter-spacing:.34em;color:var(--amber);font-weight:800;text-transform:uppercase;margin-top:14px;}
.champ .cflag{font-size:58px;margin:8px 0 0;line-height:1;}
.champ .cname{font-family:'Anton';font-size:42px;line-height:1.02;letter-spacing:.01em;margin-top:2px;}
.score{display:flex;align-items:center;justify-content:center;gap:12px;margin:16px 0 4px;
  font-weight:800;font-size:15px;}
.score .fl{font-size:22px;}
.score .sep{font-family:'Anton';color:var(--muted);font-size:12px;}
.bronze{font-size:12.5px;color:var(--muted);margin-top:4px;}
.bronze b{color:var(--cream);}
.path-row{display:flex;align-items:center;gap:10px;padding:9px 12px;border-radius:12px;background:var(--ink3);
  border:1px solid var(--line);margin-bottom:7px;}
.path-row .pr{font-family:'Anton';font-size:9.5px;color:var(--muted);width:60px;flex:0 0 auto;text-transform:uppercase;}
.path-row .po{flex:1;display:flex;align-items:center;gap:7px;font-size:13.5px;font-weight:600;}
.path-row .po .flag{font-size:18px;}

.bar{position:fixed;left:0;right:0;bottom:0;z-index:5;
  padding:14px 16px calc(14px + env(safe-area-inset-bottom));
  background:linear-gradient(180deg,transparent,var(--ink) 24%);}
.bar-in{max-width:480px;margin:0 auto;display:flex;gap:10px;}
.cta{flex:1;border:none;border-radius:16px;padding:15px;font-family:'Hanken Grotesk';font-weight:800;
  font-size:15px;display:flex;align-items:center;justify-content:center;gap:8px;cursor:pointer;
  transition:.16s;position:relative;overflow:hidden;color:var(--cream);}
.cta:active{transform:scale(.99);}
.cta.ghost{background:var(--ink3);border:1px solid var(--line);}
.cta.go{background:var(--green);color:#06150c;}
.cta.go:disabled{opacity:.4;cursor:default;}
.cta.gold{background:linear-gradient(160deg,var(--amber),#e09422);color:#1a1205;}
.cta .fill{position:absolute;left:0;top:0;bottom:0;background:var(--greenD);transition:width .35s ease;z-index:0;}
.cta .lbl{position:relative;z-index:1;display:flex;align-items:center;gap:8px;}
.back{width:52px;flex:0 0 auto;border-radius:16px;border:1px solid var(--line);background:var(--ink3);
  color:var(--cream);display:grid;place-items:center;cursor:pointer;}
.back:active{transform:scale(.97);}
.splash{display:grid;place-items:center;min-height:100vh;color:var(--muted);font-size:14px;}
`;

export default function App(){
  const [orders,setOrders]=useState({});
  const [thirds,setThirds]=useState([]);
  const [winners,setWinners]=useState({});
  const [phase,setPhase]=useState('groups'); // groups | thirds | bracket | champion
  const [cur,setCur]=useState('A');
  const [round,setRound]=useState(0);
  const [loaded,setLoaded]=useState(false);

  useEffect(()=>{
    try{
      const raw=localStorage.getItem(STORE_KEY);
      if(raw){
        const d=JSON.parse(raw);
        if(d.orders) setOrders(d.orders);
        if(Array.isArray(d.thirds)) setThirds(d.thirds);
        if(d.winners) setWinners(d.winners);
        if(typeof d.round==='number') setRound(d.round);
        if(d.cur) setCur(d.cur);
        if(d.phase) setPhase(d.phase==='summary'?'bracket':d.phase);
      }
    }catch(e){/* sin datos guardados */}
    setLoaded(true);
  },[]);
  useEffect(()=>{
    if(!loaded) return;
    try{ localStorage.setItem(STORE_KEY,JSON.stringify({orders,thirds,winners,phase,cur,round})); }catch(e){}
  },[orders,thirds,winners,phase,cur,round,loaded]);

  const completed = LETTERS.filter(g=>(orders[g]||[]).length===4);
  const allGroupsDone = completed.length===12;
  const validThirds = completed.map(g=>orders[g][2]);
  const selThirds = thirds.filter(t=>validThirds.includes(t));
  const enoughThirds = selThirds.length===8;

  // Keep phase consistent: never sit on bracket/champion without the prerequisites
  useEffect(()=>{
    if(!loaded) return;
    if((phase==='bracket'||phase==='champion') && !(allGroupsDone && enoughThirds)){
      setPhase(allGroupsDone ? 'thirds' : 'groups');
    }
  },[loaded,allGroupsDone,enoughThirds,phase]);
  const selThirdGroups = completed.filter(g=>selThirds.includes(orders[g][2]));
  const thirdAssign = enoughThirds ? (assignThirds(selThirdGroups)||{}) : {};

  // ---- resolution engine ----
  const slotTeam = (spec,m) => {
    if(!spec) return null;
    if(spec.pos) return (orders[spec.g]||[])[spec.pos-1] || null;
    if(spec.third){ const g=thirdAssign[m]; return g?orders[g][2]:null; }
    if(spec.win!=null) return getWinner(spec.win);
    if(spec.lose!=null) return getLoser(spec.lose);
    return null;
  };
  function parts(m){ const d=MATCHES[m]; return [slotTeam(d.a,m), slotTeam(d.b,m)]; }
  function getWinner(m){ const w=winners[m]; const [a,b]=parts(m); return (w && (w===a||w===b))?w:null; }
  function getLoser(m){ const w=getWinner(m); const [a,b]=parts(m); if(!w||!a||!b) return null; return w===a?b:a; }

  function toggleTeam(g,team){
    setOrders(prev=>{ const c=prev[g]?[...prev[g]]:[]; const i=c.indexOf(team);
      if(i>=0) c.splice(i,1); else if(c.length<4) c.push(team); return {...prev,[g]:c}; });
  }
  function toggleThird(team){
    setThirds(prev=>{ if(prev.includes(team)) return prev.filter(t=>t!==team);
      if(prev.length>=8) return prev; return [...prev,team]; });
  }
  const pickWinner = (m,team)=> setWinners(prev=>({...prev,[m]:team}));
  function clearGroup(g){ setOrders(prev=>({...prev,[g]:[]})); }
  function resetAll(){
    if(!window.confirm('¿Borrar todos tus pronósticos y empezar de cero?')) return;
    setOrders({}); setThirds([]); setWinners({}); setPhase('groups'); setCur('A'); setRound(0);
  }
  const goGroup = d => { const i=LETTERS.indexOf(cur)+d; if(i>=0&&i<LETTERS.length) setCur(LETTERS[i]); };
  const jumpIncomplete = () => { const n=LETTERS.find(g=>(orders[g]||[]).length!==4); if(n) setCur(n); };
  const tierClass = r => r ? (r<=2?'tq':r===3?'tp':'to') : '';
  const idx = LETTERS.indexOf(cur);

  // bracket helpers
  const rdef = ROUNDS[round];
  const roundDone = rdef.matches.every(m=>getWinner(m));
  const roundPicked = rdef.matches.filter(m=>getWinner(m)).length;
  const champion = getWinner(104);

  function championPath(team){
    const out=[];
    ROUNDS.forEach(rd=>{
      const pm = rd.matches.find(m=> m!==103 && getWinner(m)===team);
      if(pm){ const [a,b]=parts(pm); out.push({label:rd.name, opp: a===team?b:a}); }
    });
    return out;
  }

  function renderMatch(m){
    const [a,b]=parts(m); const w=getWinner(m); const ready=a&&b;
    const isTP = m===103;
    const row = (team,key)=>(
      <button key={key} disabled={!ready}
        className={`mteam ${w&&w===team?'win':''} ${w&&team&&w!==team?'lose':''} ${!team?'pend':''}`}
        onClick={()=>team&&ready&&pickWinner(m,team)}>
        <span className="flag">{team?FLAG[team]:'⚽'}</span>
        <span className="mn">{team||'Por definir'}</span>
        {w&&w===team && <span className="wico"><Check size={14} strokeWidth={3.5}/></span>}
      </button>
    );
    return (
      <div className="match" key={m}>
        <div className="mhead">{isTP?<span className="tp-tag">3.º puesto · Partido {m}</span>:`Partido ${m}`}</div>
        {row(a,'a')}
        <div className="mvs"><span className="ln"/><span className="lbl">VS</span><span className="ln"/></div>
        {row(b,'b')}
      </div>
    );
  }

  if(!loaded) return (<div className="wc"><style>{CSS}</style><div className="splash">Cargando tu pronóstico…</div></div>);

  // guard: bracket/champion need 8 thirds
  const bracketReady = allGroupsDone && enoughThirds;

  return (
    <div className="wc">
      <style>{CSS}</style>
      <div className="wc-bg"><div className="g1"/><div className="g2"/><div className="grain"/></div>
      <div className="wc-wrap">

        <div className="hd">
          <div>
            <div className="kick">Mundial · USA · Canadá · México</div>
            <div className="title">2026</div>
            <div className="tag">
              {phase==='groups' && 'Pronóstico de la fase de grupos'}
              {phase==='thirds' && 'Elige los mejores terceros'}
              {phase==='bracket' && 'Camino a la final · eliminatorias'}
              {phase==='champion' && '¡Tu campeón del mundo!'}
            </div>
          </div>
          <button className="reset-top" onClick={resetAll} title="Reiniciar"><RotateCcw size={17}/></button>
        </div>

        {/* ---------- GROUPS ---------- */}
        {phase==='groups' && (<>
          <div className="pills">
            {LETTERS.map(g=>{ const done=(orders[g]||[]).length===4;
              return (<button key={g} className={`pill ${g===cur?'cur':''} ${done?'done':''}`} onClick={()=>setCur(g)}>
                {g}{done && <span className="dot"><Check size={9} strokeWidth={3.5}/></span>}</button>); })}
          </div>
          <div className="card" key={cur}>
            <div className="ghead">
              <button className="navbtn" disabled={idx===0} onClick={()=>goGroup(-1)}><ChevronLeft size={18}/></button>
              <div className="gletter">{cur}</div>
              <div className="gmeta"><h2>Grupo {cur}</h2>
                <p>Toca para ordenar 1.º→4.º · top 2 avanza directo · el 3.º pelea por repechaje</p></div>
              <button className="navbtn" disabled={idx===LETTERS.length-1} onClick={()=>goGroup(1)}><ChevronRight size={18}/></button>
            </div>
            <div className="teams">
              {GROUPS[cur].map(team=>{ const pos=(orders[cur]||[]).indexOf(team); const r=pos>=0?pos+1:null;
                return (<button key={team} className={`team ${tierClass(r)}`} onClick={()=>toggleTeam(cur,team)}>
                  <span className="badge">{r||''}</span><span className="flag">{FLAG[team]}</span>
                  <span className="tname">{team}</span><span className="status">{r?`${r}º`:''}</span></button>); })}
            </div>
            <div className="legend">
              <span><i style={{background:'var(--green)'}}/>1.º–2.º avanza</span>
              <span><i style={{background:'var(--amber)'}}/>3.º repechaje</span>
              <span><i style={{background:'#34403a'}}/>4.º eliminado</span>
            </div>
            {(orders[cur]||[]).length===4 && (
              <div className="strip">✓ Avanzan: <b>{orders[cur][0]}</b> y <b>{orders[cur][1]}</b>.<br/>
                <span className="amb">{orders[cur][2]}</span> queda 3.º (¿mejor tercero?).{' '}
                <span onClick={()=>clearGroup(cur)} style={{textDecoration:'underline',cursor:'pointer',color:'var(--muted)'}}>Reordenar</span></div>)}
          </div>
        </>)}

        {/* ---------- THIRDS ---------- */}
        {phase==='thirds' && (<>
          <div className="card"><p className="intro">
            Avanzan a dieciseisavos los <b>2 primeros de cada grupo</b> (24) más los <b>8 mejores terceros</b> de los 12.
            Elige los <b>8 terceros que crees que clasifican</b>.</p></div>
          <div className="sec-h">Tus 12 terceros · elige 8</div>
          {completed.map(g=>{ const team=orders[g][2]; const sel=selThirds.includes(team);
            return (<button key={g} className={`third ${sel?'sel':''} ${selThirds.length>=8&&!sel?'full':''}`} onClick={()=>toggleThird(team)}>
              <span className="glab">{g}</span><span className="flag">{FLAG[team]}</span>
              <span className="tname">{team}</span><span className="chk"><Check size={15} strokeWidth={3.5}/></span></button>); })}
        </>)}

        {/* ---------- BRACKET ---------- */}
        {phase==='bracket' && (!bracketReady ? (
          <div className="card"><p className="intro">Primero completa los <b>12 grupos</b> y elige tus <b>8 terceros</b>.</p></div>
        ) : (<>
          <div className="pills">
            {ROUNDS.map((rd,i)=>{ const done=rd.matches.every(m=>getWinner(m));
              return (<button key={rd.key} className={`rpill ${i===round?'cur':''} ${done?'done':''}`} onClick={()=>setRound(i)}>{rd.short}</button>); })}
          </div>
          <div className="card" key={rdef.key} style={{paddingTop:16}}>
            <div className="ghead" style={{marginBottom:4}}>
              <div className="gmeta"><h2>{rdef.name}</h2>
                <p>{round===0?'Toca al ganador de cada cruce · tus 32 clasificados ya en juego'
                  :round===ROUNDS.length-1?'La gran final y el partido por el 3.er puesto'
                  :'Elige quién avanza en cada llave'}</p></div>
              <div className="gletter" style={{fontSize:34,width:'auto'}}>{roundPicked}/{rdef.matches.length}</div>
            </div>
          </div>
          <div style={{marginTop:11}}>{rdef.matches.map(m=>renderMatch(m))}</div>
        </>))}

        {/* ---------- CHAMPION ---------- */}
        {phase==='champion' && champion && (()=>{
          const [fa,fb]=parts(104); const tp=getWinner(103);
          return (<>
            <div className="champ">
              <div className="trophy"><Trophy size={38}/></div>
              <div className="ck">Campeón del mundo 2026</div>
              <div className="cflag">{FLAG[champion]}</div>
              <div className="cname">{champion}</div>
              <div className="score">
                <span><span className="fl">{FLAG[fa]}</span> {fa}</span>
                <span className="sep">FINAL</span>
                <span>{fb} <span className="fl">{FLAG[fb]}</span></span>
              </div>
              {tp && <div className="bronze">🥉 3.er puesto: <b>{tp}</b></div>}
            </div>
            <div className="sec-h">El camino de {champion}</div>
            {championPath(champion).map((s,i)=>(
              <div className="path-row" key={i}>
                <span className="pr">{s.label}</span>
                <span className="po">venció a <span className="flag">{FLAG[s.opp]}</span> {s.opp}</span>
              </div>))}
            <p className="intro" style={{marginTop:16}}>Cuando ruede el balón el 11 de junio podrás comparar tu pronóstico con la realidad. ¡Suerte! ⚽</p>
          </>);
        })()}

      </div>

      {/* ---------- ACTION BAR ---------- */}
      <div className="bar"><div className="bar-in">
        {phase==='groups' && (allGroupsDone
          ? <button className="cta go" onClick={()=>setPhase('thirds')}><span className="lbl">Elegir mejores terceros <ArrowRight size={17}/></span></button>
          : <button className="cta ghost" onClick={jumpIncomplete}>
              <span className="fill" style={{width:`${(completed.length/12)*100}%`}}/>
              <span className="lbl">{completed.length} / 12 grupos · ir al pendiente <ArrowRight size={16}/></span></button>)}

        {phase==='thirds' && (<>
          <button className="back" onClick={()=>setPhase('groups')}><ChevronLeft size={20}/></button>
          <button className="cta go" disabled={!enoughThirds} onClick={()=>enoughThirds&&(setPhase('bracket'),setRound(0))}>
            <span className="lbl">{enoughThirds?<>Ir a las eliminatorias <ArrowRight size={17}/></>:`${selThirds.length} / 8 terceros`}</span></button>
        </>)}

        {phase==='bracket' && bracketReady && (<>
          <button className="back" onClick={()=> round===0 ? setPhase('thirds') : setRound(round-1)}><ChevronLeft size={20}/></button>
          {round < ROUNDS.length-1
            ? <button className="cta go" disabled={!roundDone} onClick={()=>roundDone&&setRound(round+1)}>
                <span className="lbl">{roundDone?<>Siguiente: {ROUNDS[round+1].name} <ArrowRight size={17}/></>:`${roundPicked} / ${rdef.matches.length} partidos`}</span></button>
            : <button className="cta gold" disabled={!champion} onClick={()=>champion&&setPhase('champion')}>
                <span className="lbl">{champion?<>Coronar al campeón <Crown size={17}/></>:'Elige al campeón en la Final'}</span></button>}
        </>)}

        {phase==='champion' && (<>
          <button className="back" onClick={()=>{setPhase('bracket');setRound(ROUNDS.length-1);}} title="Editar final"><Pencil size={17}/></button>
          <button className="cta ghost" onClick={()=>{setPhase('bracket');setRound(0);}}><span className="lbl">Revisar cuadro</span></button>
          <button className="cta gold" onClick={resetAll}><span className="lbl"><RotateCcw size={16}/> De nuevo</span></button>
        </>)}
      </div></div>
    </div>
  );
}
