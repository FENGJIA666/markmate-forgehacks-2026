/* Hand-built shapes for the eight market stories. All pictures are decorative. */
function marketArt(n) {
  const group=(x,y,r,size,body)=>'<g transform="translate('+x+' '+y+') rotate('+r+') scale('+size+')">'+body+'</g>';
  const repeat=(count,draw)=>Array.from({length:count},(_,i)=>draw(i)).join("");
  const round=(x,y,r,fill)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+fill+'"/>';
  const shine='<path fill="#4938a6" d="M0-20Q2-2 17 0 2 2 0 20-2 2-17 0-2-2 0-20"/>';
  const face='<path fill="none" d="M-14-3v4M14-3v4M-5 5q5 6 10 0" stroke="#32283a" stroke-width="4" stroke-linecap="round"/>';
  const leaf='<path fill="#197658" d="M0 0Q6-28 38-18 24 6 0 0"/>';
  const orange=round(0,0,38,"#ed691b")+'<path fill="#ff9330" d="M-26-27A38 38 0 0 1 34-16Q28 37-34 17A38 38 0 0 1-26-27"/>'+group(0,-34,0,1,leaf)+'<path d="M-23-10Q-21-18-14-20" fill="none" stroke="#ffdf96" stroke-width="6" stroke-linecap="round"/>'+group(5,3,-4,.9,face);
  const crate='<path fill="#785132" d="M-132-6h264l-16 91h-232Z"/><path fill="#cb7e3b" d="M-129-2h258l-18 77h-223Z"/>'+repeat(3,i=>group(0,2+i*26,0,1,'<rect x="-126" width="252" height="18" rx="5" fill="#f2ae54"/>'))+'<path d="M-107 3v70M107 3v70" stroke="#a0582e" stroke-width="20"/>'+repeat(4,i=>round(i%2?107:-107,i<2?11:66,3,"#633924"))+'<rect x="-140" y="-9" width="280" height="18" rx="4" fill="#ffcf7d"/>';
  const flower='<path d="M0 0Q-1 80 14 127" fill="none" stroke="#368761" stroke-width="8"/>'+group(1,68,150,1.2,leaf)+group(6,92,-17,1.4,leaf)+repeat(8,i=>group(0,0,i*45,1,round(0,-25,15,"#ed5771")))+round(0,0,21,"#ffca51")+group(0,0,0,.7,face);
  const jar='<rect x="-46" y="-49" width="92" height="111" rx="19" fill="#fffdf1" stroke="#af94ba" stroke-width="3"/><rect x="-41" y="-43" width="82" height="98" rx="17" fill="#b73d63"/><rect x="-48" y="-65" width="96" height="25" rx="9" fill="#30614f"/><rect x="-41" y="-63" width="82" height="11" rx="3" fill="#549875"/>'+round(0,4,29,"#ffdeaa")+group(0,2,0,1,face);
  const bun='<path fill="#b66e32" d="M-71 7Q-70-54 2-53T72 7Q72 48 0 48T-71 7"/><ellipse fill="#e8964b" cy="-2" rx="72" ry="48"/>'+group(3,4,-4,1.4,face)+'<path d="M-41-20q0-12 12-15M-12-25q0-11 10-15M17-23q0-13 10-15" stroke="#ffda91" fill="none" stroke-linecap="round" stroke-width="8"/>';
  const berry=group(0,0,0,.94,'<path fill="#eb4056" d="M-54-13Q-54-62 0-52 54-61 54-13 40 46 0 65-40 42-54-13"/>'+group(0,-47,-8,1.6,leaf)+group(0,-47,205,1.4,leaf)+group(3,-5,0,1.3,face)+repeat(6,i=>round(i<4?-28+18*i:-9+18*(i-4),i<4?19:34,3,"#ffce86")));
  const bag='<path d="M-38-52Q-38-155 0-155T38-52" fill="none" stroke="#ce7144" stroke-width="11"/><path fill="#ef9068" d="M-83-62h166l14 123h-194Z"/><path d="M-73-62v108h155V-62" fill="#ffb98b"/>'+group(0,-5,0,1.8,face);
  const pear='<path d="M0-52q-2-27 9-33" fill="none" stroke="#915c27" stroke-width="8"/>'+group(0,-65,190,1,leaf)+'<path fill="#749b32" d="M-50 17Q-50-5-32-23Q-21-40-22-55Q1-82 25-55Q22-40 36-22Q56 3 51 21Q39 63-2 62T-50 17"/><ellipse cx="-7" cy="7" rx="39" ry="43" fill="#94b736"/>'+group(-2,7,0,1.2,face);
  const pot='<path d="M-50 0L-36 84H36L50 0" fill="#c65f41"/><rect x="-57" y="-13" rx="5" width="114" height="26" fill="#e88254"/>'+group(0,39,0,1.22,face);
  const plant=group(0,-12,175,2,leaf)+group(0,-12,-15,2.3,leaf)+group(0,-12,-65,2.2,leaf)+pot;
  let subject='';
  if(n===0)subject=group(235,167,-4,1.03,'<rect x="-136" y="-23" fill="#94471d" width="272" height="43" rx="8"/>'+group(-25,-71,-5,1.2,orange)+group(49,-66,18,1.04,orange)+group(-84,-13,-16,1.16,orange)+group(-6,-17,7,1.1,orange)+group(78,-13,16,1.06,orange)+crate)+group(372,217,17,1.26,orange);
  else if(n===1)subject=group(202,73,-24,1.06,flower)+group(311,76,21,1,flower)+group(247,60,-4,1.13,flower)+group(250,175,2,1.15,pot);
  else {
    const thing=[null,null,jar,bun,berry,bag,plant,pear][n];
    subject=n===5?group(224,176,-7,1.1,bag)+group(339,200,11,.8,bag):group(258,120,5,1.05,thing)+group(162,184,-12,1.08,thing)+group(321,191,12,1.06,thing);
  }
  return '<svg viewBox="0 0 490 290"><defs><pattern id="cloth" patternUnits="userSpaceOnUse" width="54" height="48"><path d="M0 0h27v24H0Zm27 24h27v24H27Z" fill="#5e50d6"/></pattern></defs><g class="floor"><path d="M0 198h490v92H0z" fill="#b3a5ff"/><path d="M0 198h490v92H0z" fill="url(#cloth)"/></g><ellipse fill="#45286d" opacity=".25" cx="252" cy="243" rx="182" ry="18"/>'+group(80,96,6,.88,shine)+group(389,57,15,.95,shine)+group(416,82,6,.47,shine)+group(125,46,7,.44,shine)+subject+'</svg>';
}
