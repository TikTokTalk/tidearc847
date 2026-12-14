// TideArc: score by occupying zones. No attack orders.
const F = 65536;
let zones, width, routes;
function field(map, speed, goal) {
  const w = map.width, n = map.terrain.length;
  const dist = new Int32Array(n).fill(-1), queue = new Int32Array(n);
  let head = 0, tail = 0;
  const start = Math.floor(goal.y/F)*w + Math.floor(goal.x/F);
  dist[start] = 0;
  queue[tail++] = start;
  while (head < tail) {
    const p = queue[head++];
    for (const d of [-1,1,-w,w]) {
      const q = p+d;
      if (q<0 || q>=n || Math.abs(p%w-q%w)>1 || dist[q]>=0 || !(speed[map.terrain[q]]>0)) continue;
      dist[q]=dist[p]+1;
      queue[tail++]=q;
    }
  }
  return dist;
}
globalThis.controller = {
  draft() { return ['apc','apc','apc','apc']; },
  hello(h) {
    width=h.map.width;
    zones=h.objectives.slice().sort((a,b)=>b.weight-a.weight);
    routes=zones.map(z=>field(h.map,h.rules.terrainSpeed,z));
  },
  tick(o) {
    return {units:o.units.map((u,i)=>{
      const id=u.id;
      if (!u.alive) return null;
      const k=i%zones.length, z=zones[k], grid=routes[k];
      const x=u.x/F,y=u.y/F;
      if(Math.hypot(x-z.x/F,y-z.y/F)<z.radius/F*0.82) return {id};
      let p=Math.floor(y)*width+Math.floor(x);
      // Follow a descending route, shortening only across open corners.
      for(let j=0;j<3;j++){
        let best=p;
        for(const a of [-1,0,1]) for(const b of [-1,0,1]){
          const q=p+a+width*b;
          if(!(grid[q]>=0) || grid[q]>=grid[best] || Math.abs(q%width-p%width)>1) continue;
          if(a*b && (grid[p+a]<0 || grid[p+width*b]<0)) continue;
          best=q;
        }
        p=best;
      }
      const angle=Math.atan2(Math.floor(p/width)+0.5-y,p%width+0.5-x)-u.heading*Math.PI/2048;
      const delta=Math.atan2(Math.sin(angle),Math.cos(angle));
      const steer=Math.round(F*Math.max(-1,Math.min(1,delta*6)));
      const throttle=Math.round(F*Math.max(0,Math.cos(delta)));
      return {id,steer,throttle};
    }).filter(Boolean)};
  }
};

