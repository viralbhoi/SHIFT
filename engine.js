(function(root){'use strict';
const D=[[-1,0],[0,1],[1,0],[0,-1]], rot=m=>((m<<1)|(m>>3))&15;
function rng(s){return()=>{s=(Math.imul(s,1664525)+1013904223)>>>0;return s/4294967296}}
function trace(b,m=b.tiles.map(t=>t.mask)){let q=[b.source],seen=new Set(q),parent={};for(let k=0;k<q.length;k++){let i=q[k];for(let d=0;d<4;d++){if(!(m[i]&(1<<d)))continue;let y=Math.floor(i/b.n)+D[d][0],x=i%b.n+D[d][1];if(x<0||y<0||x>=b.n||y>=b.n)continue;let j=y*b.n+x;if(!seen.has(j)&&(m[j]&(1<<((d+2)%4)))){seen.add(j);parent[j]=i;q.push(j)}}}return {seen,order:q,parent,ok:seen.has(b.target)}}
function validate(b){let m=b.tiles.map(t=>t.solution);return !trace(b).ok&&trace(b,m).ok&&b.tiles.every(t=>{if(t.fixed)return t.mask===t.solution;let x=t.mask;for(let i=0;i<4;i++,x=rot(x))if(x===t.solution)return true;return false})}
function generate(level=1,seed=938472){let r=rng((seed^Math.imul(level,2654435761))>>>0),n=Math.min(8,4+Math.floor((level-1)/5)),N=n*n,source=0,target=N-1;
// Construct a simple winding path by randomized DFS, bounded by board size.
let path=[source],seen=new Set(path);function dfs(i){if(i===target)return true;let ds=[0,1,2,3];for(let k=3;k>0;k--){let j=Math.floor(r()*(k+1));[ds[k],ds[j]]=[ds[j],ds[k]]}for(let d of ds){let y=Math.floor(i/n)+D[d][0],x=i%n+D[d][1],j=y*n+x;if(x<0||y<0||x>=n||y>=n||seen.has(j))continue;seen.add(j);path.push(j);if(dfs(j))return true;path.pop()}return false}dfs(source);
let tiles=Array.from({length:N},()=>({solution:[3,5,6,9,10,12][Math.floor(r()*6)],fixed:false}));function port(i,j){return 1<<D.findIndex(([y,x])=>y===Math.floor(j/n)-Math.floor(i/n)&&x===j%n-i%n)}
path.forEach((i,k)=>tiles[i].solution=(k?port(i,path[k-1]):0)|(k<path.length-1?port(i,path[k+1]):0));
// Lock solved orientations BEFORE scrambling. Endpoints locked on 9 of 10 levels.
tiles.forEach((t,i)=>t.fixed=i===source||i===target?level%10!==0:r()<Math.min(.36,.18+level*.002));
let free=path.slice(1,-1).filter(i=>!tiles[i].fixed);if(!free.length){let i=path[1];tiles[i].fixed=false;free=[i]}
tiles.forEach(t=>{t.mask=t.solution;if(!t.fixed){let k=Math.floor(r()*4);while(k--)t.mask=rot(t.mask)}t.initial=t.mask});
let b={n,level,seed,source,target,path,tiles};if(trace(b).ok){let t=tiles[free[0]];t.mask=rot(t.mask);t.initial=t.mask}if(!validate(b))throw Error('Invalid generated puzzle');return b}
function tutorial(seed=938472){let b=generate(1,seed),path=[0,1,2,3,7,11,15];let masks=[2,10,10,12,5,5,1];b.path=path;path.forEach((i,k)=>{let t=b.tiles[i];t.solution=masks[k];t.fixed=k!==1&&k!==3;t.mask=t.initial=t.fixed?t.solution:rot(t.solution)});if(!validate(b))throw Error('Invalid tutorial');return b}
const api={D,rot,trace,validate,generate,tutorial};if(typeof module!=='undefined')module.exports=api;else root.ShiftEngine=api;
})(globalThis);
