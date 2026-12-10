
/* ---------- modelos 3D (three.js) ---------- */
const G3={ok:false,models:{},cache:new Map(),actors:new Map(),scale:0};
(async()=>{
  try{
    const THREE=await import('three');
    const {GLTFLoader}=await import('three/addons/loaders/GLTFLoader.js');
    const {MeshoptDecoder}=await import('three/addons/libs/meshopt_decoder.module.js');
    const canvas=document.createElement('canvas');
    const r=new THREE.WebGLRenderer({canvas,alpha:true,antialias:true,premultipliedAlpha:true,preserveDrawingBuffer:true});
    r.setClearColor(0x000000,0);r.outputColorSpace=THREE.SRGBColorSpace;r.toneMapping=THREE.NoToneMapping;
    const scene=new THREE.Scene();
    scene.add(new THREE.HemisphereLight(0xffffff,0x8a8378,1.9));
    const sun=new THREE.DirectionalLight(0xfff4e6,1.9);sun.position.set(-2,8,5);scene.add(sun);
    const fill=new THREE.DirectionalLight(0xdfe8ff,.9);fill.position.set(6,4,6);scene.add(fill);
    const cam=new THREE.Camera();cam.matrixAutoUpdate=false;
    const loader=new GLTFLoader();loader.setMeshoptDecoder(MeshoptDecoder);
    if(!window.BM_MODELS)await new Promise((res,rej)=>{const sc=document.createElement('script');sc.src='models.js';sc.onload=res;sc.onerror=rej;document.head.appendChild(sc)});
    const b64=s=>{const bin=atob(s),u=new Uint8Array(bin.length);for(let i=0;i<bin.length;i++)u[i]=bin.charCodeAt(i);return u.buffer};
    const load=n=>new Promise((res,rej)=>{const s=window.BM_MODELS&&window.BM_MODELS[n];if(!s)return rej(n);loader.parse(b64(s),'',res,rej)});
    // texturas: o .glb vem sem imagem (o artifact bloqueia blob:); a gente decodifica o PNG na mão
    async function decodePNG(b64v){
      const u=new Uint8Array(b64(b64v)),dv=new DataView(u.buffer);let p=8,w=0,h=0,ct=6;const idat=[];
      while(p<u.length){const len=dv.getUint32(p),type=String.fromCharCode(...u.subarray(p+4,p+8));if(type==='IHDR'){w=dv.getUint32(p+8);h=dv.getUint32(p+12);ct=u[p+17]}else if(type==='IDAT')idat.push(u.subarray(p+8,p+8+len));else if(type==='IEND')break;p+=12+len}
      const raw=new Uint8Array(await new Response(new Blob(idat).stream().pipeThrough(new DecompressionStream('deflate'))).arrayBuffer());
      const bpp=ct===6?4:3,stride=w*bpp,out=new Uint8Array(w*h*4),cur=new Uint8Array(stride),prev=new Uint8Array(stride);
      for(let y=0;y<h;y++){const f=raw[y*(stride+1)],row=raw.subarray(y*(stride+1)+1,(y+1)*(stride+1));
        for(let i=0;i<stride;i++){const a=i>=bpp?cur[i-bpp]:0,b=prev[i],c=i>=bpp?prev[i-bpp]:0;let v=row[i];
          if(f===1)v+=a;else if(f===2)v+=b;else if(f===3)v+=(a+b)>>1;else if(f===4){const pp=a+b-c,pa=Math.abs(pp-a),pb=Math.abs(pp-b),pc=Math.abs(pp-c);v+=pa<=pb&&pa<=pc?a:pb<=pc?b:c}
          cur[i]=v&255}
        for(let x=0;x<w;x++){out[(y*w+x)*4]=cur[x*bpp];out[(y*w+x)*4+1]=cur[x*bpp+1];out[(y*w+x)*4+2]=cur[x*bpp+2];out[(y*w+x)*4+3]=bpp===4?cur[x*bpp+3]:255}
        prev.set(cur)}
      const t=new THREE.DataTexture(out,w,h,THREE.RGBAFormat);t.colorSpace=THREE.SRGBColorSpace;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.magFilter=THREE.LinearFilter;t.minFilter=THREE.LinearMipmapLinearFilter;t.generateMipmaps=true;t.flipY=false;t.needsUpdate=true;return t;
    }
    const TEX={};for(const[k,v]of Object.entries(window.BM_TEX||{})){try{TEX[k]=await decodePNG(v)}catch(e){console.warn('textura',k,e)}}
    const names=['delivery_van','truck','sedan','suv','taxi','van','tree_pine','tree_oak','tree_pine_tall'];
    const got=await Promise.all(names.map(n=>load(n).catch(()=>null)));
    names.forEach((n,i)=>{if(got[i])G3.models[n]=got[i]});
    Object.values(G3.models).forEach(g=>g.scene.traverse(m=>{if(m.isMesh&&m.material){const k=m.material.userData&&m.material.userData.bmTex;if(k&&TEX[k]){m.material.map=TEX[k];m.material.needsUpdate=true}}}));
    // canvas com os pixels de uma textura (imagem comum ou DataTexture)
    const texCanvas=map=>{const im=map.image,c=document.createElement('canvas');c.width=im.width;c.height=im.height;const x=c.getContext('2d');if(im.data)x.putImageData(new ImageData(new Uint8ClampedArray(im.data),im.width,im.height),0,0);else x.drawImage(im,0,0);return c};
    const fit=(obj,target,axis='y')=>{const b=new THREE.Box3().setFromObject(obj),sz=new THREE.Vector3();b.getSize(sz);const k=target/(axis==='len'?Math.max(sz.x,sz.z):sz.y);obj.scale.multiplyScalar(k);const b2=new THREE.Box3().setFromObject(obj);obj.position.y-=b2.min.y;const c=new THREE.Vector3();b2.getCenter(c);return{k,c}};
    // projeção isométrica do jogo: X=x-y, Y=(x+y)/2-z  (three: x->X3, y->Z3, z->Y3)
    const P=new THREE.Matrix4();
    G3.render=(obj,cx,cy,hw,hh,px,py)=>{
      const W=Math.max(8,Math.round(px)),Hh=Math.max(8,Math.round(py));
      if(canvas.width!==W||canvas.height!==Hh){r.setSize(W,Hh,false)}
      // ndcX=(X3-Z3-cx)/hw ; ndcY=-((X3+Z3)/2-Y3-cy)/hh ; ndcZ=-(X3+Z3)/50
      P.set(1/hw,0,-1/hw,-cx/hw, -.5/hh,1/hh,-.5/hh,cy/hh, -1/80,-1/80,-1/80,0, 0,0,0,1);
      cam.projectionMatrix.copy(P);cam.projectionMatrixInverse.copy(P).invert();cam.matrixWorld.identity();cam.matrixWorldInverse.identity();
      scene.add(obj);r.render(scene,cam);scene.remove(obj);
      return canvas;
    };
    const makePerson=buildPeople(THREE);
    G3.makeWorker=w=>makePerson(w);
    G3.makeDog=(fur,spot)=>{const M=c=>new THREE.MeshStandardMaterial({color:c,roughness:.85,flatShading:true}),F=M(fur),Sp=M(spot||fur),K=M('#1d1a18'),Pk=M('#e86a7a'),Cl=M('#d9412b');
      const root=new THREE.Group(),bx=(w,h,d,m,x,y,z,p=root)=>{const o=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);o.position.set(x,y,z);p.add(o);return o};
      const body=new THREE.Group();root.add(body);bx(.2,.18,.46,F,0,.32,0,body);bx(.21,.1,.22,Sp,0,.38,-.05,body);bx(.215,.05,.06,Cl,0,.37,.2,body);// corpo, mancha e coleira
      const head=new THREE.Group();head.position.set(0,.45,.28);body.add(head);
      bx(.18,.17,.18,F,0,.02,0,head);bx(.1,.08,.11,F,0,-.02,.12,head);bx(.05,.04,.03,K,0,.01,.185,head);bx(.05,.11,.04,Sp,-.075,.11,-.03,head);bx(.05,.11,.04,Sp,.075,.11,-.03,head);
      for(const s of[-.045,.045])bx(.03,.03,.01,K,s,.05,.091,head);bx(.05,.015,.06,Pk,0,-.065,.15,head);
      const tail=new THREE.Group();tail.position.set(0,.38,-.23);body.add(tail);{const t=bx(.04,.04,.2,F,0,.06,-.07,tail);t.rotation.x=.75}
      const legs=[];for(const[x,z]of[[-.06,.16],[.06,.16],[-.06,-.16],[.06,-.16]]){const g=new THREE.Group();g.position.set(x,.24,z);root.add(g);bx(.06,.24,.06,F,0,-.12,0,g);legs.push(g)}
      root.traverse(m=>{if(m.isMesh)m.frustumCulled=false});return{o:root,body,legs,tail,head,ph:0}};
    G3.play=(a,name,ts=1)=>setMode(a,name,ts);
    /* empilhadeira low-poly: rodas redondas, torre com carro que sobe/desce, palete + caixa e operador sentado */
    G3.makeForklift=op=>{
      const M=(c,r=.8)=>new THREE.MeshStandardMaterial({color:c,roughness:r,flatShading:true});
      const Y=M('#f2b705'),Yd=M('#d99a00'),Gr=M('#5b616b'),Gd=M('#3a3f47'),K=M('#1f2124',.9),Hub=M('#8d939b'),Wd=M('#9a6b43'),Wl=M('#6e4a2c'),Lt=new THREE.MeshStandardMaterial({color:'#fff3b0',emissive:'#ffe27a',emissiveIntensity:.6});
      const root=new THREE.Group(),bx=(w,h,d,m,x,y,z,p=root)=>{const o=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);o.position.set(x,y,z);p.add(o);return o};
      bx(.68,.3,1.0,Y,0,.32,-.02);bx(.7,.46,.3,Yd,0,.44,-.5);bx(.56,.18,.42,Gr,0,.56,-.28);// chassi, contrapeso, capô
      bx(.6,.22,.14,Gr,0,.58,.3);bx(.3,.07,.3,Gd,0,.63,-.1);bx(.3,.32,.07,Gd,0,.78,-.26);// painel, banco
      {const c=new THREE.Mesh(new THREE.CylinderGeometry(.02,.02,.32,6),Gd);c.position.set(0,.78,.2);c.rotation.x=-.5;root.add(c);const v=new THREE.Mesh(new THREE.TorusGeometry(.08,.015,6,14),K);v.position.set(0,.93,.13);v.rotation.x=-1.1;root.add(v)}
      bx(.05,.32,.05,Gd,.3,.6,-.55);// escapamento
      for(const x of[-.3,.3])for(const z of[.24,-.4])bx(.05,1.1,.05,Gr,x,1.04,z);// colunas da proteção
      bx(.66,.05,.7,Gr,0,1.6,-.08);for(const z of[-.25,-.08,.09])bx(.6,.04,.04,Gd,0,1.63,z);// teto em grade
      const wheels=[];for(const[x,z,r]of[[-.36,.3,.18],[.36,.3,.18],[-.36,-.38,.15],[.36,-.38,.15]]){const g=new THREE.Group();g.position.set(x,r,z);root.add(g);
        const t=new THREE.Mesh(new THREE.CylinderGeometry(r,r,.15,18),K);t.rotation.z=Math.PI/2;g.add(t);const h=new THREE.Mesh(new THREE.CylinderGeometry(r*.55,r*.55,.16,10),Hub);h.rotation.z=Math.PI/2;g.add(h);
        for(let i=0;i<4;i++){const n=new THREE.Mesh(new THREE.BoxGeometry(.165,.03,r*1.9),K);n.rotation.x=i*Math.PI/4;g.add(n)}/* garras do pneu (mostram o giro) */wheels.push(g)}
      for(const x of[-.22,.22])bx(.07,1.7,.08,Y,x,.87,.5);bx(.5,.07,.08,Y,0,1.71,.5);// torre
      bx(.05,.08,.05,Lt,-.28,.98,.25);bx(.05,.08,.05,Lt,.28,.98,.25);// faróis
      const car=new THREE.Group();car.position.set(0,.05,0);root.add(car);
      bx(.52,.32,.04,Gd,0,.17,.57,car);for(const x of[-.2,0,.2])bx(.03,.36,.03,Gr,x,.5,.57,car);bx(.52,.03,.03,Gr,0,.68,.57,car);// carro e grade de apoio
      for(const x of[-.15,.15]){bx(.07,.035,.62,Gr,x,.02,.88,car)}
      const load=new THREE.Group();car.add(load);bx(.5,.07,.5,Wl,0,.07,.88,load);for(const x of[-.18,0,.18])bx(.08,.05,.5,Wd,x,.02,.88,load);
      {const Cb=M('#c8925a',.9),Ct=M('#e6c88e',.6),Wh=M('#f6f2e8',.6),Or=M('#ff6b4a',.6),Ik=M('#2a2a2a',.6);// caixa de papelão igual às do depósito
        bx(.42,.38,.42,Cb,0,.3,.88,load);bx(.425,.006,.09,Ct,0,.492,.88,load);for(const x of[-.2135,.2135])bx(.006,.16,.09,Ct,x,.41,.88,load);
        for(const z of[.88-.2135,.88+.2135]){bx(.16,.12,.006,Wh,-.08,.27,z,load);bx(.161,.03,.007,Or,-.08,.318,z,load);for(const x of[-.13,-.1,-.08,-.05,-.03])bx(.012,.05,.008,Ik,x,.25,z,load);bx(.07,.07,.007,Or,.11,.27,z,load)}}
      let A=null;if(op){A=makePerson(op);A.o.position.set(0,.14,-.12);A.o.scale.setScalar(.82);root.add(A.o);setMode(A,'Sit',1)}
      root.traverse(m=>{if(m.isMesh)m.frustumCulled=false});
      return{o:root,wheels,car,load,op:A};
    };
    G3.prop=(name,target,axis)=>{const g=G3.models[name];if(!g)return null;const o=g.scene.clone(true);o.traverse(m=>{if(m.isMesh)m.frustumCulled=false});const wrap=new THREE.Group();wrap.userData.k=name;wrap.add(o);fit(o,target,axis);return wrap};
    G3.truck=G3.prop('delivery_van',3.2,'len')||G3.prop('truck',3.1,'len');
    try{G3.truck.traverse(m=>{if(m.isMesh&&m.material&&m.material.map&&!m.material._rec){const cv2=texCanvas(m.material.map),c2=cv2.getContext('2d');const im=c2.getImageData(0,0,cv2.width,cv2.height),d=im.data;
      for(let i=0;i<d.length;i+=4){const r0=d[i],g0=d[i+1],b0=d[i+2],mx=Math.max(r0,g0,b0),mn=Math.min(r0,g0,b0);
        if(g0>r0+25&&g0>b0+10){const v=Math.min(255,mx*1.05+30);d[i]=v;d[i+1]=v;d[i+2]=Math.min(255,v+4)}
        else if(mn>185&&mx-mn<25){const k=mx/255;d[i]=255*k;d[i+1]=110*k;d[i+2]=60*k}}
      c2.putImageData(im,0,0);const tx=new THREE.CanvasTexture(cv2);tx.flipY=m.material.map.flipY;tx.colorSpace=THREE.SRGBColorSpace;tx.magFilter=THREE.NearestFilter;tx.minFilter=THREE.NearestFilter;tx.offset.copy(m.material.map.offset);tx.repeat.copy(m.material.map.repeat);tx.matrix.copy(m.material.map.matrix);tx.matrixAutoUpdate=m.material.map.matrixAutoUpdate;tx.channel=m.material.map.channel;
      m.material=m.material.clone();m.material.map=tx;m.material._rec=1}})}catch(e){console.warn(e)}G3.car=[G3.prop('sedan',1.9,'len'),G3.prop('suv',2.0,'len'),G3.prop('taxi',1.9,'len'),G3.prop('van',2.1,'len')].filter(Boolean);
    /* pinturas: troca a cor principal do modelo e cola o adesivo da empresa nas laterais */
    const hex=c=>{const n=parseInt(c.slice(1),16);return[n>>16,n>>8&255,n&255]};
    const texOf=(map,cv2)=>{const tx=new THREE.CanvasTexture(cv2);tx.flipY=map.flipY;tx.colorSpace=THREE.SRGBColorSpace;tx.magFilter=THREE.NearestFilter;tx.minFilter=THREE.NearestFilter;tx.offset.copy(map.offset);tx.repeat.copy(map.repeat);tx.matrix.copy(map.matrix);tx.matrixAutoUpdate=map.matrixAutoUpdate;tx.channel=map.channel;return tx};
    function repaint(wrap,body,accent){
      const meshes=[];wrap.traverse(m=>{if(m.isMesh&&m.material&&m.material.map)meshes.push(m)});if(!meshes.length)return;
      const cv2=texCanvas(meshes[0].material.map),W=cv2.width,H=cv2.height,c2=cv2.getContext('2d');const im=c2.getImageData(0,0,W,H),d=im.data;
      // cor mais usada pela superfície do modelo = lataria
      const use=new Map();const va=new THREE.Vector3(),vb=new THREE.Vector3(),vc=new THREE.Vector3();
      for(const m of meshes){const g=m.geometry,pos=g.attributes.position,uv=g.attributes.uv,idx=g.index;if(!uv)continue;const n=idx?idx.count:pos.count;
        for(let i=0;i<n;i+=3){const ia=idx?idx.getX(i):i,ib=idx?idx.getX(i+1):i+1,ic=idx?idx.getX(i+2):i+2;va.fromBufferAttribute(pos,ia);vb.fromBufferAttribute(pos,ib);vc.fromBufferAttribute(pos,ic);
          const area=vb.clone().sub(va).cross(vc.clone().sub(va)).length();let u=(uv.getX(ia)+uv.getX(ib)+uv.getX(ic))/3,v=(uv.getY(ia)+uv.getY(ib)+uv.getY(ic))/3;u=u-Math.floor(u);v=v-Math.floor(v);
          const px=Math.min(W-1,Math.floor(u*W)),py=Math.min(H-1,Math.floor((m.material.map.flipY?1-v:v)*H)),o=(py*W+px)*4,key=(d[o]>>3)<<10|(d[o+1]>>3)<<5|(d[o+2]>>3);use.set(key,(use.get(key)||0)+area)}}
      const ranked=[...use.entries()].sort((a,b)=>b[1]-a[1]).map(([k])=>[(k>>10&31)*8+4,(k>>5&31)*8+4,(k&31)*8+4]);
      const lum=c=>.3*c[0]+.59*c[1]+.11*c[2],sat=c=>Math.max(...c)-Math.min(...c);
      const hue=c=>{const[r,g,b]=c,mx=Math.max(r,g,b),mn=Math.min(r,g,b),dd=mx-mn;if(!dd)return 0;let h=mx===r?(g-b)/dd:mx===g?2+(b-r)/dd:4+(r-g)/dd;return(h*60+360)%360};
      const dom=ranked.find(c=>sat(c)>40)||ranked[0],dh=hue(dom),dl=lum(dom);
      const B=hex(body),A=accent&&hex(accent);
      for(let i=0;i<d.length;i+=4){const c=[d[i],d[i+1],d[i+2]],sc=sat(c);let to=null,k=1;
        if(sc>30){let df=Math.abs(hue(c)-dh);df=Math.min(df,360-df);if(df<22){to=B;k=(lum(c)+10)/(dl+10)}}
        else if(A&&Math.min(...c)>185){to=A;k=lum(c)/235}
        if(to){k=Math.min(1.3,k);d[i]=Math.min(255,to[0]*k);d[i+1]=Math.min(255,to[1]*k);d[i+2]=Math.min(255,to[2]*k)}}
      c2.putImageData(im,0,0);const tx=texOf(meshes[0].material.map,cv2);
      for(const m of meshes){m.material=m.material.clone();m.material.map=tx}
    }
    function decal(wrap,L){
      const box=new THREE.Box3().setFromObject(wrap),sz=new THREE.Vector3();box.getSize(sz);
      const cv3=document.createElement('canvas');cv3.width=512;cv3.height=200;const c=cv3.getContext('2d');
      c.fillStyle=L.panel||'#ffffff';c.beginPath();c.roundRect(6,6,500,188,34);c.fill();
      c.fillStyle=L.ink;c.beginPath();c.arc(96,100,66,0,7);c.fill();
      c.fillStyle=L.panel||'#fff';c.font='900 76px Fredoka,Arial,sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText(L.mark||L.name[0],96,106);
      c.fillStyle=L.ink;c.textAlign='left';const words=L.name.split(' ');const lines=words.length>1&&L.name.length>10?[words.slice(0,Math.ceil(words.length/2)).join(' '),words.slice(Math.ceil(words.length/2)).join(' ')]:[L.name];
      let fs=lines.length>1?58:72;c.font=`900 ${fs}px Fredoka,Arial,sans-serif`;while(Math.max(...lines.map(l=>c.measureText(l).width))>330&&fs>30){fs-=4;c.font=`900 ${fs}px Fredoka,Arial,sans-serif`}
      lines.forEach((l,i)=>c.fillText(l,178,100+(i-(lines.length-1)/2)*fs*1.05));
      if(L.sub){c.font='700 26px Fredoka,Arial,sans-serif';c.globalAlpha=.75;c.fillText(L.sub,180,172);c.globalAlpha=1}
      const tx=new THREE.CanvasTexture(cv3);tx.colorSpace=THREE.SRGBColorSpace;tx.anisotropy=4;
      const len=Math.max(sz.x,sz.z),pl=len*(L.big?.5:.58),ph=pl*200/512,mat=new THREE.MeshBasicMaterial({map:tx,transparent:true,polygonOffset:true,polygonOffsetFactor:-2});
      const zc=box.min.z+len*(L.big?.32:.36),yc=box.min.y+sz.y*(L.big?.55:.6);
      for(const sd of[1,-1]){const m=new THREE.Mesh(new THREE.PlaneGeometry(pl,ph),mat);m.position.set(sd*(sz.x/2+.012)+(box.min.x+box.max.x)/2,yc,zc);m.rotation.y=sd*Math.PI/2;wrap.add(m)}
    }
    G3.liveries=new Map();
    G3.livery=L=>{let o=G3.liveries.get(L.key);if(o)return o;
      o=G3.prop(L.model,L.model==='delivery_van'?3.2:2.3,'len');if(!o)return G3.truck;
      try{repaint(o,L.body,L.accent);if(L.name)decal(o,L)}catch(e){console.warn(e)}
      {const W={front:[],back:[]};o.traverse(n=>{if(/^wheel-/.test(n.name)){n.userData.q0=n.quaternion.clone();(/front/.test(n.name)?W.front:W.back).push(n)}});o.userData.wheels=W}
      G3.liveries.set(L.key,o);return o};
    G3.trees=[G3.prop('tree_pine',2.6),G3.prop('tree_oak',2.3),G3.prop('tree_pine_tall',3.2)].filter(Boolean);
    G3.THREE=THREE;G3.ok=true;
    {const ax=new THREE.Vector3(1,0,0),ay=new THREE.Vector3(0,1,0),qa=new THREE.Quaternion(),qb=new THREE.Quaternion();window.THREE_Q={x:a=>qb.setFromAxisAngle(ax,a),y:a=>qa.setFromAxisAngle(ay,a)}}
  }catch(e){console.warn('3D indisponível',e)}
})();
function g3Actor(w){let a=G3.actors.get(w.id);if(!a){a=G3.makeWorker(w);G3.actors.set(w.id,a)}return a}
/* desenha um objeto 3D na posição (x,y,z) do mundo, dentro do canvas 2D, na ordem certa */
function g3Draw(obj,x,y,z,hw,hh,rot){
  const s=U;obj.position.set(x,z,y);obj.rotation.y=rot||0;obj.updateMatrixWorld(true);
  const[cx,cy]=P(x,y,z+hh*.55);
  const img=G3.render(obj,cx,cy,hw,hh,hw*2*s,hh*2*s);
  ctx.drawImage(img,cx-hw,cy-hh,hw*2,hh*2);
}
function g3Cached(key,obj,x,y,hw,hh,rot){
  const s=Math.round(U*4)/4;let c=G3.cache.get(key);
  if(!c||c.s!==s){obj.position.set(0,0,0);obj.rotation.y=rot||0;obj.updateMatrixWorld(true);const img=G3.render(obj,0,-hh*.55,hw,hh,hw*2*s,hh*2*s);const cc=document.createElement('canvas');cc.width=img.width;cc.height=img.height;cc.getContext('2d').drawImage(img,0,0);c={s,cc};G3.cache.set(key,c)}
  const[a,b]=P(x,y,0);ctx.drawImage(c.cc,a-hw,b-hh*.55-hh,hw*2,hh*2);
}
