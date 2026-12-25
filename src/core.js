/* 判斷核心：輸入每格的手、嘴位置，輸出「拋的低點」與「送到嘴邊」事件 */
const NEAR=.5,FAR=.62,PROM=.2;
const med=a=>{if(!a.length)return NaN;const b=[...a].sort((x,y)=>x-y),n=b.length>>1;return b.length%2?b[n]:(b[n-1]+b[n])/2};
class Core{
  constructor(){this.reset()}
  reset(){this.raw={R:[],L:[]};this.sw=[];this.zz={R:null,L:null};this.bot={R:[],L:[]};this.near={R:null,L:null};this.bites=[];this.ev=[];this.f=[]}
  // f:{t,mouth:[x,y],R:[x,y],L:[x,y],sw,nose}
  push(f){
    const out=[];this.sw.push(f.sw);if(this.sw.length>45)this.sw.shift();
    const sw=med(this.sw);
    const fr={t:f.t,sw,mouth:f.mouth,nose:f.nose};
    for(const s of'RL'){
      const h=f[s],q=this.raw[s];
      q.push({t:f.t,h:(f.mouth[1]-h[1])/sw,d:Math.hypot(h[0]-f.mouth[0],h[1]-f.mouth[1])/sw});
      if(q.length>3)q.shift();
      if(q.length<3)continue;
      const t=q[1].t,hh=med(q.map(x=>x.h)),d=med(q.map(x=>x.d));
      fr['h'+s]=hh;fr['d'+s]=d;
      // 轉折偵測：低點＝準備往上拋
      let z=this.zz[s];
      if(!z)z=this.zz[s]={dir:0,min:hh,tmin:t,max:hh,tmax:t};
      if(hh<z.min){z.min=hh;z.tmin=t}
      if(hh>z.max){z.max=hh;z.tmax=t}
      if(z.dir<=0&&hh>z.min+PROM){
        const b={type:'low',hand:s,t:z.tmin,h:z.min,at:f.t},B=this.bot[s];
        const last=B[B.length-1];
        if(!last||b.t-last.t>.24){B.push(b);if(B.length>60)B.shift();out.push(b)}
        z.dir=1;z.max=hh;z.tmax=t}
      else if(z.dir>=0&&hh<z.max-PROM){z.dir=-1;z.min=hh;z.tmin=t}
      // 嘴邊偵測
      let n=this.near[s];
      if(!n&&d<NEAR){n=this.near[s]={t0:t,t1:t,min:d,pts:[[t,d]],out:0}}
      else if(n){
        if(d<FAR){n.t1=t;n.out=0;n.pts.push([t,d]);n.min=Math.min(n.min,d)}
        else if(!n.out)n.out=t;
        if(n.out&&t-n.out>=.06){
          this.near[s]=null;
          const c=n.pts.filter(p=>p[1]<n.min+.12);
          const b={type:'bite',hand:s,t:(c[0][0]+c[c.length-1][0])/2,t0:n.t0,t1:n.t1,dwell:n.t1-n.t0+.033,min:n.min,at:f.t};
          if(b.dwell>=.06){this.bites.push(b);if(this.bites.length>80)this.bites.shift();out.push(b)}
        }
      }
    }
    this.last=fr;return out;
  }
  period(s,n=7){const b=this.bot[s].slice(-n),d=[];for(let i=1;i<b.length;i++){const x=b[i].t-b[i-1].t;if(x>.3&&x<1.5)d.push(x)}return d.length>1?med(d):NaN}
  spread(s,n=9){const b=this.bot[s].slice(-n),d=[];for(let i=1;i<b.length;i++)d.push(b[i].t-b[i-1].t);if(d.length<4)return NaN;const m=med(d);return med(d.map(x=>Math.abs(x-m)))/m}
}
