const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const context=vm.createContext({Intl,Date,console,module:{exports:{}}});
vm.runInContext(fs.readFileSync('dist/menu.js','utf8')+'\n'+fs.readFileSync('dist/model.js','utf8'),context);
const m=context.module.exports;
const day3=m.getMenu('2026-12-03'),day4=m.getMenu('2026-12-04');
assert.equal(m.predict(day3).score,79);assert.equal(m.predict(day3).hunger,49);assert.equal(m.predict(day3,m.DEFAULTS,'no').hunger,49);
assert.equal(m.predict(day4).score,20);assert.equal(m.predict(day4).hunger,87);
const unknown=m.predict(day3,m.DEFAULTS,'unknown');assert.equal(unknown.hunger,49);assert.equal(unknown.yes,35);assert.equal(unknown.no,49);
assert.equal(m.getMenu('2026-12-25'),null);assert.equal(m.getMenu('2027-01-03'),null);assert(m.getMenu('2026-12-21'));assert(m.getMenu('2026-12-23'));
assert.equal(m.classify('햄치즈샌드위치','meat'),'meat');assert.equal(m.classify('비엔나소시지','meat'),'meat');assert.equal(m.classify('스팸구이','meat'),'ham');assert.equal(m.classify('두부카츠','other'),'other');assert.equal(m.classify('오징어볶음','other'),'other');
assert.equal(m.menuWeights(m.getMenu('2026-12-22'))[0],.7);assert(m.predict(m.getMenu('2026-12-22')).score>70);
assert(m.makeMessage(m.predict(day4),'2026-12-04','2026-12-03','엄마').includes('내일'));assert(!m.makeMessage(m.predict(day4),'2026-12-04','2026-12-03','엄마').includes('오늘'));
assert.equal(m.foodPreference('호박수제비국','other',m.DEFAULTS,{'호박수제비국':{score:90}}),90);
assert.equal(m.predict(day3,{...m.DEFAULTS,ham:0}).score,m.predict(day3).score);
assert.equal(m.addDays('2026-12-31',1),'2027-01-01');assert.equal(m.validDate('2026-02-30'),false);assert.equal(m.validDate('2026-12-03'),true);
for(let d=1;d<=31;d++){const menu=m.getMenu('2026-12-'+String(d).padStart(2,'0'));if(!menu)continue;for(const snack of ['yes','no','unknown']){const p=m.predict(menu,m.DEFAULTS,snack);assert(p.score>=0&&p.score<=100);assert(p.yes>=0&&p.no<=100);assert(p.yes<=p.no);assert(Math.abs(p.weights.reduce((s,v)=>s+v,0)-1)<1e-10)}}
console.log('Passed: date boundaries, 18 meal days, scoring, snack scenarios, future messages, specific-food overrides, square-ham classification, combined rice dishes.');

assert(!m.makeMessage(unknown,'2026-12-03','2026-12-03').includes('간식'));
assert(m.makeMessage(m.predict(day4),'2026-12-04','2026-12-03').includes('많이'));
assert.equal(m.predict(day3,m.DEFAULTS,'yes').hunger,35);
assert.equal(m.predict(day4).snackEffect,0);
console.log('Passed: unknown intake gives a menu-based forecast, snack stays a secondary scenario.');

assert.equal(m.preferenceValue('like',90,'like'),90,'saving unchanged choices preserves exact prior score');
assert.equal(m.preferenceValue('unknown',95,'like'),50);
assert.equal(m.preferenceLevel(50,true),'unknown');
assert.equal(m.preferenceLevel(50,false),'neutral');
assert.equal(m.appetiteLevel(44),'low');assert.equal(m.appetiteLevel(45),'medium');assert.equal(m.appetiteLevel(70),'high');
const app=fs.readFileSync('dist/app.js','utf8');
const legacy={prefs:{meat:90,cutlet:100,fish:95,ham:95,rice:50,other:20},records:{'2026-12-01':{lunch:'most',hunger:'low',note:'기존 기록',snapshot:{score:79,hunger:49,version:'jay-3'}}},overrides:{백미밥:{score:50,unknown:true,ham:false}}};
context.localStorage={getItem:key=>key==='jay-table-v2'?JSON.stringify(legacy):null};
vm.runInContext(app.slice(0,app.indexOf('let state=loadState()'))+'\nthis.migrated=loadState();',context);
assert.equal(context.migrated.prefs.cutlet,100);assert.equal(context.migrated.unknownPrefs.rice,true);assert.equal(context.migrated.unknownPrefs.meat,false);assert.equal(context.migrated.records['2026-12-01'].snapshot.hunger,49);assert.equal(context.migrated.records['2026-12-01'].note,'기존 기록');assert.equal(context.migrated.overrides.백미밥.unknown,true);
legacy.unknownPrefs={rice:false,fish:true};legacy.prefs.fish=50;
vm.runInContext('this.migrated=loadState()',context);
assert.equal(context.migrated.unknownPrefs.rice,false);assert.equal(context.migrated.unknownPrefs.fish,true);
assert.equal(context.migrated.snack,'unknown');
console.log('Passed: natural preference levels, unknown vs neutral persistence, exact-score compatibility, legacy records/snapshots, category thresholds.');

for(const name of ['스팸구이','네모햄','깡통햄구이','캔햄','통조림 햄','런천미트','리챔구이'])assert.equal(m.classify(name,'meat'),'ham');
for(const name of ['유부맑은국','햄치즈잼샌드위치','비엔나채소케첩조림'])assert.notEqual(m.classify(name,'other'),'ham');
legacy.overrides['유부맑은국']={score:90,ham:true,unknown:false};
vm.runInContext('this.migrated=loadState()',context);
assert.equal(context.migrated.overrides['유부맑은국'].score,90,'retain explicit food preference when removing ham toggle');
assert.equal(context.migrated.overrides['유부맑은국'].ham,undefined,'obsolete ham label is no longer applied to arbitrary food');
console.log('Passed: canned-ham classification and removal of obsolete per-food ham tagging without losing preferences.');
