/* Reproducible offline exercise. These are simulated pen paths, not people. */
(function(scope){
  const Model=typeof require==="function"?require("./model.js"):scope.MarkModel;
  function suite(){
    let seed=73655;
    function rand(){ seed=(Math.imul(seed,1664525)+1013904223)>>>0; return seed/4294967296; }
    const r=n=>(rand()*2-1)*n, canonical=[], extra=[], others=[];
    for(let i=0;i<72;i++){
      const a=r(.145),c=Math.cos(a),s=Math.sin(a),sx=1+r(.13),sy=1+r(.16),dx=r(40),dy=r(60);
      function path(x,y,u,v){
        const warp=r(3.6);
        const p=Array.from({length:13},(_,j)=>{
          const t=j/12,X=sx*(x+t*(u-x)+r(.65)),Y=sy*(y+t*(v-y)+warp*Math.sin(t*Math.PI)+r(.65));
          return [dx+c*X-s*Y,dy+s*X+c*Y];
        });
        return rand()<.5?p:p.reverse();
      }
      const dash=()=>path(-36,r(2),36,r(2)), dot=y=>path(r(4),y,r(3),y+r(3));
      [[dash(),path(r(4),-36,r(4),36)],[dash()],
       [path(-30,-30,30,30),path(30,-30,-30,30)],[dash(),dot(26),dot(-26)]]
        .forEach((ink,k)=>canonical.push({ink,k}));
      extra.push({ink:[path(-23,36,23,-36)],k:3});
      others.push({ink:[path(-37,-12,37,-12),path(-37,12,37,12)],k:-1});
    }
    const book=new Model.Notebook();
    function inspect(rows){
      const totals={correct:0,wrong:0,ask:0};
      for(const {ink,k} of rows){
        const p=book.predict(ink);
        totals[p.k===null?"ask":p.k===k?"correct":"wrong"]++;
      }
      return totals;
    }
    const state=()=>({familiar:inspect(canonical),slash:inspect(extra),unknown:inspect(others)});
    const before=state();
    book.teach([[[10,92],[64,8]]],3);
    const after=state();
    book.remove(0);
    return {before,after,removed:state()};
  }
  if(typeof module!=="undefined" && module.exports) {
    module.exports=suite;
    if(require.main===module) console.log(JSON.stringify(suite(),null,2));
  } else scope.runBench=suite;
})(globalThis);
