/* Optional tests, with Node.js built-ins only. */
const assert=require('node:assert/strict');
const Model=require('./model.js'),suite=require('./bench.js');
const m=new Model.Notebook();
assert.equal(m.base.length,24);
for(const e of m.base){
  const orig=m.predict(e.strokes);
  assert.notEqual(orig.why,"distant");
  if(orig.k!==null)assert.equal(orig.k,e.k);
  const moved=e.strokes.map(s=>s.map(([x,y])=>[x*1.2+13,y*1.2-37]).reverse()).reverse();
  assert.equal(m.predict(moved).k,orig.k);
}
for(const tiny of [[],[[]],[[[3,3]]],[[[2,3],[9,10]]],[[[2,3],[NaN,100]]]]){
  assert.equal(m.predict(tiny).why,"short");
  assert(!m.teach(tiny,1));
}
const bar=[[-85,0],[85,0]],compact=[bar,[[0,-13]],[[0,13]]];
for(const distance of [8,13,16,20,25,31,36]){
  const sign=[bar,[[0,-distance]],[[0,distance]]];
  assert.equal(m.predict(sign).k,3);
  assert.equal(m.predict(sign.map(s=>s.map(([x,y])=>[x*.7-9,(y+x*.08)*.7+23]).reverse()).reverse()).k,3);
}
for(const dash of [[bar],[bar,bar,bar],[bar,[[0,0]],[[0,0]]]])assert.equal(m.predict(dash).k,1);
assert(m.teach(compact,1));assert.equal(m.predict(compact).why,'tie');
m.remove(0);assert.equal(m.predict(compact).k,3);
assert(m.teach(compact,3));assert.equal(m.predict([bar]).k,1);
m.remove(0);
const slash=[[[0,100],[65,0]]];
assert.equal(m.predict(slash).k,null);
assert(m.teach(slash,3));assert.equal(m.predict(slash).k,3);
assert(m.teach(slash,0));assert.equal(m.predict(slash).why,'tie');
m.remove(1);assert.equal(m.predict(slash).k,3);
m.remove(0);assert.equal(m.predict(slash).k,null);
assert(!m.teach(slash,12));
for(let i=0;i<32;i++)assert(m.teach(slash,3));
assert(!m.teach(slash,3));assert.equal(m.custom.length,32);
const result=suite();
assert.deepEqual(result.before, result.removed);
assert.deepEqual(result.before.familiar,result.after.familiar);
assert.equal(result.before.slash.ask,72);assert.equal(result.after.slash.correct,68);
assert.equal(result.after.slash.wrong,0);assert.equal(result.after.unknown.ask,72);
assert.deepEqual(result.after.familiar,{correct:229,wrong:0,ask:59});
console.log(JSON.stringify(result,null,2));
