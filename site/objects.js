// One mark per corrected or introduced error. Positions encode counts, not sky coordinates.
(() => {
  const svg = document.querySelector('#objects');
  const button = document.querySelector('#regroup');
  const msg = document.querySelector('#objects-note');
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  const ns = 'http://www.w3.org/2000/svg';
  const groups = [
    {name:'Stars', n:128, improved:true, x:14,y:48, cols:16},
    {name:'Quasars', n:40, improved:true, x:14,y:195,cols:10},
    {name:'Galaxies', n:537, improved:false, x:210,y:48,cols:39},
    {name:'Quasars', n:6, improved:false, x:210,y:228,cols:6}
  ];
  const marks = [], labels = [];
  function add(name, attrs, content='') {
    const el=document.createElementNS(ns,name);
    for(const [k,v] of Object.entries(attrs))el.setAttribute(k,v);
    el.textContent=content;
    svg.append(el);return el;
  }
  function label(str, x, y, grouped) {
    const el=add('text',{x,y,'font-size':18,fill:'#253d54'},str);
    labels.push({el, grouped});
  }
  const totals=[0,0];
  groups.forEach(g=>{
    const side=g.improved ? 0 : 1;
    for (let j=0;j<g.n;j++) {
      const i=totals[side]++;
      const angle=i*2.39996323, r=Math.sqrt(i)*5.36;
      const x=(side===0?103:390)+Math.cos(angle)*r, y=166+Math.sin(angle)*r;
      const node=add('circle',{cx:0,cy:0,r:3.1,fill:side?'#c45621':'#086fa1'});
      marks.push({node,x,y,u:g.x+(j%g.cols)*8.7,v:g.y+Math.floor(j/g.cols)*8.7});
    }
    label(g.name+' · '+g.n,g.x,g.y-16,true);
  });
  label('Corrected',60,32,false);label('Introduced',344,32,false);
  let frame, grouped=false;
  function draw(start=false) {
    cancelAnimationFrame(frame);
    const t0=performance.now();
    const targets=marks.map(m=>[m.a??(start?280:m.x),m.b??(start?160:m.y),grouped?m.u:m.x,grouped?m.v:m.y]);
    labels.forEach(l=>l.el.style.opacity=l.grouped===grouped?'1':'0');
    button.textContent=grouped?'Group by outcome':'Group by class';
    msg.textContent=grouped?'Galaxies account for 537 of the 543 new mistakes.':'Each dot represents an object that only one classifier got right.';
    function paint(t) {
      const p=reduce.matches?1:Math.min(1,Math.max(0,(t-t0)/(start?1350:650)));
      const q=1-Math.pow(1-p,4);
      marks.forEach((m,i)=>{
        const [x,y,u,v]=targets[i];
        m.a=x+(u-x)*q; m.b=y+(v-y)*q;
        m.node.setAttribute('cx',m.a.toFixed(2));m.node.setAttribute('cy',m.b.toFixed(2));
      });
      if(p<1)frame=requestAnimationFrame(paint);
    }
    paint(t0);
  }
  button.hidden=false;
  button.addEventListener('click',()=>{grouped=!grouped;draw()});
  draw(true);
})();
