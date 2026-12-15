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
    svg.setAttribute('aria-label', grouped
      ? 'Corrected 128 star errors and 40 quasar errors. Introduced 537 galaxy errors and 6 quasar errors.'
      : '168 errors corrected, 543 introduced. Each dot represents one object.');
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

// The July replay test evaluates the ranker directly. In the local games it only breaks ties.
// Source: PROVENANCE.md, July replay ranking.
(() => {
  const figure = document.querySelector('.play-test');
  const mode = figure.querySelector('select');
  const options = {
    wins: {
      labels: ['Scripted agent', 'Ranker breaks ties'],
      data: [4, 2], max: 24, suffix: ' / 24',
      note: 'With the ranker breaking ties, the agent won two fewer games against Archaludon in this small test.'
    },
    replay: {
      labels: ['Scripted scores', 'Ranker alone'],
      data: [53.28, 56.4], max: 100, suffix: '%',
      note: 'The ranker matched more held-out moves from won games. In live play it only broke ties.'
    },
    attacks: {
      labels: ['Scripted agent', 'Ranker breaks ties'],
      data: [4.17, 3.17], max: 5, suffix: '',
      note: 'The agent made one fewer attack per game on average. Each bar spans up to five attacks.'
    }
  };
  function update() {
    const sample = options[mode.value];
    const names = ['pilot', 'ranker'];
    const desc = names.map((id, i) => {
      const value = sample.data[i] + sample.suffix;
      figure.querySelector('#' + id + '-value').textContent = value;
      figure.querySelector('#' + id + '-label').textContent = sample.labels[i];
      const bar = figure.querySelector('#' + id + '-score');
      bar.setAttribute('width', 382);
      bar.style.transform = 'scaleX(' + sample.data[i] / sample.max + ')';
      return sample.labels[i] + ' ' + value;
    });
    figure.querySelector('#agent-title').textContent = mode.selectedOptions[0].textContent;
    figure.querySelector('#agent-desc').textContent = desc.join('. ');
    figure.querySelector('figcaption').textContent = sample.note;
  }
  mode.addEventListener('change', update);
  mode.closest('label').hidden = false;
  update();
})();

// Keep a compact version of every figure in view on small screens.
const compact = matchMedia('(max-width: 849px)');
for (const test of document.querySelectorAll('.test')) {
  const button = test.querySelector('.inspect');
  function sync() {
    const collapsed = compact.matches && button.getAttribute('aria-expanded') === 'false';
    button.setAttribute('aria-label', (collapsed ? 'Expand chart for ' : 'Collapse chart for ') + test.querySelector('h2 a').firstChild.textContent);
    button.hidden = !compact.matches;
    test.classList.toggle('compact', collapsed);
    button.textContent = collapsed ? 'Expand chart' : 'Collapse chart';
  }
  button.addEventListener('click', () => {
    button.setAttribute('aria-expanded', button.getAttribute('aria-expanded') === 'false');
    sync();
  });
  compact.addEventListener('change', sync);
  sync();
}
