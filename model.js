/* A stroke recognizer with no access to the question, expected answer or grade. */
(function (scope) {
  "use strict";
  const signs = ["+", "−", "×", "÷"];
  const names = ["Add", "Subtract", "Multiply", "Divide"];
  const SIZE = 24, MIN = .785, GAP = .045;
  const line = (x,y,u,v) => [[x,y],[u,v]];
  function starter() {
    const samples = [];
    for (const [tilt, len, off] of [[0,1,0],[.11,.87,3],[-.08,.76,-4],[.06,1.12,-2],[-.1,.93,4],[.02,.8,0]]) {
      const f = 40 * len;
      const bars = [
        [line(-40,0,40,0),line(off,-f,off,f)],
        [line(-40,0,40,0)],
        [line(-40,-f,40,f),line(40,-f,-40,f)],
        [line(-40,0,40,0),[[off,-f*.76]],[[off,f*.76]]]
      ];
      bars.forEach((ink, k) => {
        const strokes = ink.map(s => s.map(([x,y])=>[x-tilt*y, y+tilt*x]));
        samples.push({k, strokes, vec: vector(strokes)});
      });
    }
    return samples;
  }

  // Tight dots can merge into a bar on a 24-cell grid. Only move the two
  // short marks in the classifier's copy when they straddle a central bar.
  function separateDots(ink,width,cx) {
    if(ink.length!==3)return ink;
    const bar=ink.find(s=>Math.abs(s[0][0]-s.at(-1)[0])>.85*width);
    if(!bar)return ink;
    const [x,y]=bar[0], [u,v]=bar.at(-1);
    const slope=(v-y)/(u-x);
    if(Math.abs(slope)>.25)return ink;
    const dots=ink.filter(s=>s!==bar);
    const offsets=[];
    for(const s of dots){
      const [a,b]=s[0];
      if(Math.abs(a-cx)>.17*width || s.some(([i,j])=>Math.hypot(i-a,j-b)>.12*width))return ink;
      offsets.push(b-y-slope*(a-x));
    }
    if(offsets[0]*offsets[1]>=0 || Math.min(...offsets.map(Math.abs))<.02*width || Math.max(...offsets.map(Math.abs))>.23*width)return ink;
    return [bar,...dots.map((s,i)=>s.map(([a,b])=>[a,b-offsets[i]+Math.sign(offsets[i])*.38*width]))];
  }

  // Stroke direction and pen speed should not matter. A single tap can be a dot.
  function vector(ink) {
    if (!Array.isArray(ink) || ink.length > 12 || !ink.length) return null;
    let minX=Infinity,maxX=-Infinity,minY=Infinity,maxY=-Infinity;
    for(const s of ink){
      if (!s.length || s.length > 4096) return null;
      for(const [x,y] of s) {
        if(!Number.isFinite(x+y)) return null;
        minX=Math.min(minX,x); maxX=Math.max(maxX,x);
        minY=Math.min(minY,y); maxY=Math.max(maxY,y);
      }
    }
    const scale = Math.max(maxX-minX,maxY-minY);
    if(scale<9 || scale>1e5) return null;
    const a = (SIZE-6)/scale, cx=(maxX+minX)/2, cy=(maxY+minY)/2;
    const v = new Float64Array(SIZE*SIZE);
    // Paint a soft line by taking maximum response, so retracing is idempotent.
    function stamp(x,y,weight=1) {
      for(let j=Math.max(0,Math.floor(y)-4); j<=Math.min(SIZE-1,Math.ceil(y)+4); j++)
        for(let i=Math.max(0,Math.floor(x)-4); i<=Math.min(SIZE-1,Math.ceil(x)+4); i++){
          const m = j*SIZE+i;
          v[m]=Math.max(v[m], weight * Math.exp(-((x-i)**2+(y-j)**2)/3.7));
        }
    }
    for(const s of separateDots(ink,scale,cx)) {
      let px,py;
      const weight = s.every(([x,y])=>Math.hypot(x-s[0][0],y-s[0][1]) < .145*scale) ? 1.32 : 1;
      for(const [x,y] of s){
        const u=(x-cx)*a+(SIZE-1)/2, w=(y-cy)*a+(SIZE-1)/2;
        if(px===undefined) stamp(u,w,weight);
        else {
          const n=Math.ceil(Math.hypot(u-px,w-py)*1.7);
          for(let j=1;j<=n;j++) stamp(px+(u-px)*j/n,py+(w-py)*j/n,weight);
        }
        px=u; py=w;
      }
    }
    const norm=Math.sqrt(v.reduce((s,t)=>s+t*t,0));
    return v.map(t=>t/norm);
  }
  class Notebook {
    constructor() { this.base=starter(); this.custom=[]; }
    predict(ink) {
      const v=vector(ink);
      if(!v) return {k:null,why:"short",scores:[]};
      const scores=signs.map((_,k)=>({k,sim:0}));
      for(const e of [...this.base,...this.custom]){
        let sim=0;
        for(let i=0; i<v.length;i++) sim+=v[i]*e.vec[i];
        scores[e.k].sim=Math.max(scores[e.k].sim,Math.min(1,sim));
      }
      scores.sort((a,b)=>b.sim-a.sim);
      const [a,b]=scores;
      const why = a.sim<MIN ? "distant" : a.sim-b.sim<GAP ? "tie" : "match";
      return {k:why==="match"?a.k:null,why,scores};
    }
    teach(strokes,k) {
      if(!Number.isInteger(k) || k<0 || k>=signs.length || this.custom.length>=32) return false;
      const vec=vector(strokes);
      if(!vec) return false;
      this.custom.push({k,strokes:strokes.map(s=>s.map(p=>p.slice())),vec});
      return true;
    }
    remove(i) {if(Number.isInteger(i) && i>=0 && i<this.custom.length) this.custom.splice(i,1);}
  }
  const api={Notebook,signs,names,MIN,GAP};
  if(typeof module!=="undefined" && module.exports) module.exports=api;
  else scope.MarkModel=api;
})(globalThis);
