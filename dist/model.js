/* A transparent preference heuristic, not a measurement of food intake. */
const DEFAULTS=Object.freeze({meat:90,cutlet:100,fish:95,ham:95,rice:50,other:20});
const FOOD_NAMES=Object.freeze({meat:'고기',cutlet:'돈까스',fish:'생선',ham:'네모햄',rice:'밥',other:'그 외 음식'});
const ALGORITHM='jay-3';
function todayKorea(){return new Intl.DateTimeFormat('sv-SE',{timeZone:'Asia/Seoul',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date())}
function validDate(date){if(!/^\d{4}-\d{2}-\d{2}$/.test(date))return false;const d=new Date(date+'T12:00:00Z');return !isNaN(d)&&d.toISOString().slice(0,10)===date}
function addDays(date,amount){const d=new Date(date+'T12:00:00Z');d.setUTCDate(d.getUTCDate()+amount);return d.toISOString().slice(0,10)}
function getMenu(date){return /^2026-12-\d\d$/.test(date)?MENUS[Number(date.slice(-2))]||null:null}
function classify(name,fallback='other'){
 if(/네모햄|스팸|깡통햄|캔햄|통조림\s*햄|런천미트|리챔/i.test(name))return 'ham';
 if(/돈까스|돈가스|포크커틀릿/.test(name))return 'cutlet';
 return fallback;
}
function foodPreference(name,category,prefs,overrides={}){
 const custom=overrides[name];if(custom&&Number.isFinite(custom.score))return custom.score;
 return prefs[classify(name,category)]??20;
}
function menuWeights(menu){
 // A bowl that serves as the main meal gets both the rice and main-dish allocation.
 return /덮밥|필라프|돈육콩나물무밥|파스타/.test(menu.lunch[0])?[.70,.15,.0375,.0375,.025,.05]:[.10,.15,.60,.075,.025,.05];
}
function predict(menu,prefs=DEFAULTS,snack='unknown',overrides={}){
 if(!menu)return null;const weights=menuWeights(menu);
 const values=menu.lunch.map((name,i)=>foodPreference(name,menu.cats[i],prefs,overrides));
 const score=Math.round(values.reduce((total,value,i)=>total+value*weights[i],0));
 const snackEffect=Math.round(foodPreference(menu.snack[0],menu.sc,prefs,overrides)*.15);
 const hungerFor=e=>Math.max(0,Math.min(100,Math.round(100-score*.65-e)));
 const yes=hungerFor(snackEffect),no=hungerFor(0);
 return {score,hunger:snack==='yes'?yes:no,yes,no,snackEffect:snack==='yes'?snackEffect:0,snack,values,weights,version:ALGORITHM};
}
function appetiteLabel(h){return h<45?'조금 고플 것 같아요':h<70?'적당히 고플 것 같아요':'많이 고플 것 같아요'}
function relation(date,today){return date===today?'오늘':date===addDays(today,1)?'내일':date<today?'그날':'이날'}
function makeMessage(p,date,today,guardian='엄마'){
 const when=relation(date,today);
 if(date<today)return p.hunger>=70?`${guardian}, 그날은 집에서 밥이 많이 생각났을 것 같아!`:p.hunger>=45?`${guardian}, 그날은 집에서 밥 생각이 났을 것 같아!`:`${guardian}, 그날은 집에서 조금 먹고 싶었을 것 같아!`;
 if(p.hunger>=70)return when==='오늘'?`${guardian}, 나 오늘 집 가서\n밥 많이 먹을 거야!`:`${guardian}, 나 ${when} 집에 가면\n밥 많이 먹고 싶을 것 같아!`;
 if(p.hunger>=45)return `${guardian}, ${when} 집에 가면\n밥 먹고 싶을 것 같아!`;
 return `${guardian}, ${when} 집에 가서는\n조금 먹고 싶을 것 같아!`;
}
function reasonFor(menu,p){
 const favorites=menu.lunch.filter((name,i)=>p.values[i]>=70);
 if(favorites.length){const categories=[...new Set(menu.lunch.map((name,i)=>p.values[i]>=70?FOOD_NAMES[classify(name,menu.cats[i])]:null).filter(Boolean))];return `좋아하는 ${categories.slice(0,2).join('·')} 메뉴가 있어요.`;}
 return '좋아하는 메뉴가 적어서, 집에 오면 밥을 더 찾을 것 같아요.';
}
function emptyState(date){
 if(!date.startsWith('2026-12'))return {title:'아직 식단이 도착하지 않았어요',text:'지금은 2026년 12월 식단을 볼 수 있어요.',kind:'missing'};
 if(date==='2026-12-25')return {title:'따뜻한 크리스마스 보내요',text:'크리스마스 공휴일에는 등록된 급식이 없어요.',kind:'holiday'};
 if(Number(date.slice(-2))>=28)return {title:'재이도 밥상도 잠깐 쉬어요',text:'12월 28~31일은 방과후과정 휴가기간이에요.',kind:'holiday'};
 return {title:'오늘은 유치원 쉬는 날',text:'주말에는 등록된 급식이 없어요. 평일의 밥상을 골라보세요.',kind:'holiday'};
}
if(typeof module!=='undefined')module.exports={DEFAULTS,FOOD_NAMES,ALGORITHM,todayKorea,validDate,addDays,getMenu,classify,foodPreference,menuWeights,predict,appetiteLabel,relation,makeMessage,reasonFor,emptyState};

const PREFERENCE_LABELS=Object.freeze({like:'좋아해요',neutral:'보통이에요',dislike:'안 좋아해요',unknown:'아직 몰라요'});
function preferenceLevel(score,unknown=false){return unknown?'unknown':score>=70?'like':score<40?'dislike':'neutral'}
function preferenceValue(level,previous,initial){return level===initial?previous:({like:95,neutral:50,dislike:20,unknown:50}[level]??50)}
function preferenceOptions(selected){return Object.entries(PREFERENCE_LABELS).map(([value,label])=>`<option value="${value}" ${selected===value?'selected':''}>${label}</option>`).join('')}
function appetiteLevel(h){return h>=70?'high':h>=45?'medium':'low'}
function appetiteShort(h){return h>=70?'많이':h>=45?'보통':'조금'}
if(typeof module!=='undefined')Object.assign(module.exports,{preferenceLevel,preferenceValue,appetiteLevel,appetiteShort});
