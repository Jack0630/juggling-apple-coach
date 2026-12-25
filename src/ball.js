/* 蘋果顏色追蹤：框內顏色 vs 整個場景的顏色，只留「蘋果有、場景少」的顏色 */
const HB=24,SB=6,VB=4;
const binOf=(r,g,b)=>{const mx=Math.max(r,g,b),mn=Math.min(r,g,b),c=mx-mn;if(mx<50||c<mx*.28)return -1;
  let h=mx===r?((g-b)/c+6)%6:mx===g?(b-r)/c+2:(r-g)/c+4;return((h*HB/6|0)%HB)*SB*VB+Math.min(SB-1,c/mx*SB|0)*VB+Math.min(VB-1,mx*VB/256|0)};
class Ball{
  constructor(){this.w=null}
  // img: ImageData 類（data,width,height）；cx,cy,r 為取樣圓；
  learn(samples){const A=new Float32Array(HB*SB*VB),S=new Float32Array(HB*SB*VB);let na=0,ns=0;
    for(const{img,cx,cy,r}of samples){const{data:d,width:w,height:h}=img;for(let y=0;y<h;y++)for(let x=0;x<w;x++){const i=(y*w+x)*4,k=binOf(d[i],d[i+1],d[i+2]);const q=Math.hypot(x-cx,y-cy);
      if(q<r){na++;if(k>=0)A[k]++}else if(q>r*1.7){ns++;if(k>=0)S[k]++}}}
    const W=new Uint8Array(HB*SB*VB);let cover=0;for(let k=0;k<W.length;k++){const a=A[k]/na,s=S[k]/Math.max(1,ns);if(a>.006&&a>s*6){W[k]=1;cover+=a}}
    this.w=W;this.cover=cover;return cover}
  find(img,minR){if(!this.w)return[];const{data:d,width:w,height:h}=img,n=w*h,m=new Uint8Array(n);
    for(let i=0;i<n;i++){const k=binOf(d[i*4],d[i*4+1],d[i*4+2]);if(k>=0&&this.w[k])m[i]=1}
    const out=[],st=[];for(let i=0;i<n;i++)if(m[i]===1){let c=0,sx=0,sy=0,x0=w,x1=0,y0=h,y1=0;st.push(i);m[i]=2;while(st.length){const j=st.pop(),x=j%w,y=j/w|0;c++;sx+=x;sy+=y;if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y;
        for(let dy=-1;dy<2;dy++)for(let dx=-1;dx<2;dx++){const X=x+dx,Y=y+dy;if(X>=0&&Y>=0&&X<w&&Y<h){const q=Y*w+X;if(m[q]===1){m[q]=2;st.push(q)}}}}
      const bw=x1-x0+1,bh=y1-y0+1;if(c>=minR*minR*1.1&&c<minR*minR*40&&bw/bh<2.4&&bh/bw<2.8&&c/(bw*bh)>.4)out.push({x:sx/c,y:sy/c,r:Math.sqrt(c/Math.PI)})}
    return out}
}
