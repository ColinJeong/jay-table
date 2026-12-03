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
