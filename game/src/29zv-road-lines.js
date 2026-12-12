/* ---------- road lines (12-12) ----------
   Every street gets paint: a yellow centre line (double solid on the outer loop and the big cross streets, dashed elsewhere),
   white edge lines, and at every junction of three or more legs a zebra crosswalk and a stop bar across the approaching lane.
   Built from RSEG plus the inner ring: collinear pieces are merged first, then each street is cut at its junctions.
   Traffic keeps right, so a car heading +x drives on the +z half and stops on that half. The Main Street junction (90,-26)
   already has painted crosswalks (29zr) and the ring has three mid-block ones (01), so the paint steps around them. */
{const segs=[];for(const s of [...RSEG,['h',-RZ,-RX,RX],['h',RZ,-RX,RX],['v',-RX,-RZ,RZ],['v',RX,-RZ,RZ]])segs.push({o:s[0],c:s[1],a:Math.min(s[2],s[3]),b:Math.max(s[2],s[3])});
 // merge collinear segments that touch or overlap
 const RL=[];for(const o of ['h','v']){const by={};for(const s of segs)if(s.o===o)(by[s.c]=by[s.c]||[]).push(s);
  for(const c in by){const L=by[c].sort((p,q)=>p.a-q.a);let cur=null;for(const s of L){if(cur&&s.a<=cur.b+.5)cur.b=Math.max(cur.b,s.b);else{cur={o,c:+c,a:s.a,b:s.b};RL.push(cur);}}}}
 // junctions: where an h street and a v street meet; legs = the directions the pavement continues
 const J=[];for(const h of RL)if(h.o==='h')for(const v of RL)if(v.o==='v'&&v.c>=h.a-.1&&v.c<=h.b+.1&&h.c>=v.a-.1&&h.c<=v.b+.1){
  const legs=(v.c>h.a+.1)+(v.c<h.b-.1)+(h.c>v.a+.1)+(h.c<v.b-.1);J.push({x:v.c,z:h.c,legs});}
 const own=[[90,-26]];/* junctions that already have their own crosswalks */
 const mid=[['h',-RZ,24],['h',RZ,-24],['v',RX,0]];/* the ring's mid-block crosswalks: [axis, street, position along it] */
 const dbl=s=>s.o==='h'?(Math.abs(s.c)===OZ||s.c===SZ1||s.c===75):Math.abs(s.c)===OX||s.c===90;
 const Y=[],W=[];// [x,z,width across,length along,alongZ]
 const put=(arr,s,u,off,w,l)=>{if(s.o==='h')arr.push([u,s.c+off,w,l,0]);else arr.push([s.c+off,u,w,l,1]);};
 const run=(arr,s,u0,u1,off,w,dash)=>{const gaps=mid.filter(m=>m[0]===s.o&&m[1]===s.c).map(m=>m[2]);
  const cuts=[[u0,u1]];for(const g of gaps){for(let i=cuts.length-1;i>=0;i--){const [p,q]=cuts[i];if(g+1.9>p&&g-1.9<q){cuts.splice(i,1);if(g-1.9>p)cuts.push([p,g-1.9]);if(g+1.9<q)cuts.push([g+1.9,q]);}}}
  for(const [p,q] of cuts){if(q-p<.4)continue;if(!dash){put(arr,s,(p+q)/2,off,w,q-p);continue;}for(let u=p+.3;u+2.2<=q;u+=5)put(arr,s,u+1.1,off,w,2.2);}};
 for(const s of RL){const ps=J.filter(j=>s.o==='h'?j.z===s.c:j.x===s.c).map(j=>({u:s.o==='h'?j.x:j.z,legs:j.legs,own:own.some(o=>o[0]===j.x&&o[1]===j.z)})).sort((p,q)=>p.u-q.u);
  const pts=[{u:s.a,legs:0,end:1}];for(const p of ps)if(p.u>s.a+.1&&p.u<s.b-.1)pts.push(p);pts.push({u:s.b,legs:0,end:1});
  for(const p of ps){if(Math.abs(p.u-s.a)<=.1)pts[0]=p;if(Math.abs(p.u-s.b)<=.1)pts[pts.length-1]=p;}
  for(let i=0;i<pts.length-1;i++){const A=pts[i],B=pts[i+1];
   const back=P=>P.end?.6:P.legs>=3?(P.own?8:7.1):3.5;/* a dead end: paint to the end; a bend: to the corner; a junction: behind the stop bar */
   const u0=A.u+back(A),u1=B.u-back(B);if(u1-u0<1)continue;
   if(dbl(s)){run(Y,s,u0,u1,-.13,.12,false);run(Y,s,u0,u1,.13,.12,false);}else run(Y,s,u0,u1,0,.14,true);
   run(W,s,u0,u1,-3.2,.13,false);run(W,s,u0,u1,3.2,.13,false);
   // crosswalk and stop bar at each end that is a real junction
   for(const [P,dir] of [[A,1],[B,-1]]){if(P.end||P.legs<3)continue;const lane=(dir<0?1:-1)*(s.o==='h'?1:-1);/* the lane heading toward P: +x traffic keeps to +z, +z traffic to -x */
    if(!P.own)for(let k=0;k<9;k++)put(W,s,P.u+dir*4.9,-RW/2+.55+k*.74,.42,2.4);
    put(W,s,P.u+dir*(P.own?7.6:6.7),lane*1.7,3.2,.4);}
  }}
 const mk=(arr,mat)=>{if(!arr.length)return;const im=new THREE.InstancedMesh(new THREE.PlaneGeometry(1,1),mat,arr.length),o=new THREE.Object3D();
  arr.forEach((p,i)=>{o.position.set(p[0],.022,p[1]);o.rotation.set(-Math.PI/2,0,p[4]?0:Math.PI/2);o.scale.set(p[2],p[3],1);o.updateMatrix();im.setMatrixAt(i,o.matrix);});
  im.receiveShadow=true;im.frustumCulled=false;scene.add(im);};
 mk(Y,M(0xe8c547,{roughness:.6}));mk(W,M(0xf2f2ee,{roughness:.6}));}
