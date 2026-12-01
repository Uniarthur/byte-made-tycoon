
/* ---------- modelos 3D (three.js) ---------- */
const G3={ok:false,models:{},cache:new Map(),actors:new Map(),scale:0};
(async()=>{
  try{
    const THREE=await import('three');
    const {GLTFLoader}=await import('three/addons/loaders/GLTFLoader.js');
    const {MeshoptDecoder}=await import('three/addons/libs/meshopt_decoder.module.js');
    const SK=await import('three/addons/utils/SkeletonUtils.js');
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
    const names=['worker','delivery_van','truck','sedan','suv','taxi','van','tree_pine','tree_oak','tree_pine_tall'];
    const got=await Promise.all(names.map(n=>load(n).catch(()=>null)));
    names.forEach((n,i)=>{if(got[i])G3.models[n]=got[i]});
    if(!G3.models.worker)return;
    // normaliza tamanhos: altura alvo em unidades do jogo
    const fit=(obj,target,axis='y')=>{const b=new THREE.Box3().setFromObject(obj),sz=new THREE.Vector3();b.getSize(sz);const k=target/(axis==='len'?Math.max(sz.x,sz.z):sz.y);obj.scale.multiplyScalar(k);const b2=new THREE.Box3().setFromObject(obj);obj.position.y-=b2.min.y;const c=new THREE.Vector3();b2.getCenter(c);return{k,c}};
    const H=1.72;
    const base=G3.models.worker.scene;fit(base,H);
    G3.workerClips=G3.models.worker.animations;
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
    G3.makeWorker=(w)=>{
      const o=SK.clone(base);
      const tint={Shirt:w.shirt,Pants:w.pants||'#2e3a52',Hair:w.hair,Skin:w.skin};
      o.traverse(m=>{if(m.isMesh){m.frustumCulled=false;const mats=Array.isArray(m.material)?m.material:[m.material];
        m.material=mats.map(mt=>{const c=mt.clone();if(tint[mt.name])c.color=new THREE.Color(tint[mt.name]);if(mt.name==='Shirt'&&w.vest)c.color=new THREE.Color('#c6e03a');c.roughness=.8;return c});if(m.material.length===1)m.material=m.material[0]}});
      const mixer=new THREE.AnimationMixer(o),clip=n=>G3.workerClips.find(c=>c.name.endsWith(n));
      const bones={};o.traverse(b=>{if(b.isBone)bones[b.name]=b});
      const acts={};['Walk','Run','Idle','Sitting','Clapping','Standing'].forEach(n=>{const c=clip('Man_'+n);if(c)acts[n]=mixer.clipAction(c)});
      if(acts.Sitting){acts.Sitting.setLoop(THREE.LoopOnce,1);acts.Sitting.clampWhenFinished=true}
      // pose de referência (braços soltos) para montar a pose de carregar caixa
      const basePose={};if(acts.Idle){acts.Idle.play();mixer.setTime(0);['UpperArmL','UpperArmR','LowerArmL','LowerArmR','PalmL','PalmR'].forEach(n=>{if(bones[n])basePose[n]=bones[n].quaternion.clone()});acts.Idle.stop()}
      // caixa de papelão 3D presa na frente do peito
      const k=o.scale.x||1,box=new THREE.Group(),kraft=new THREE.MeshStandardMaterial({color:'#b48c5a',roughness:.95}),tape=new THREE.MeshStandardMaterial({color:'#d9c49a',roughness:.7});
      box.add(new THREE.Mesh(new THREE.BoxGeometry(.44/k,.32/k,.36/k),kraft));const t1=new THREE.Mesh(new THREE.BoxGeometry(.07/k,.005/k,.37/k),tape);t1.position.y=.162/k;box.add(t1);
      box.position.set(0,1.0/k,.33/k);box.visible=false;o.add(box);box.traverse(m=>{if(m.isMesh)m.frustumCulled=false});
      return{o,mixer,acts,cur:null,bones,basePose,box,rot:0,ph:Math.random()*10};
    };
    G3.play=(a,name,ts=1,fade=.35)=>{const nx=a.acts[name];if(!nx)return;nx.timeScale+=(ts-nx.timeScale)*.2;if(a.cur===name)return;const pv=a.acts[a.cur];nx.reset();nx.timeScale=ts;nx.play();if(pv){nx.crossFadeFrom(pv,fade,false)}else nx.fadeIn(fade);a.cur=name};
    G3.prop=(name,target,axis)=>{const g=G3.models[name];if(!g)return null;const o=g.scene.clone(true);o.traverse(m=>{if(m.isMesh)m.frustumCulled=false});const wrap=new THREE.Group();wrap.add(o);fit(o,target,axis);return wrap};
    G3.truck=G3.prop('delivery_van',3.2,'len')||G3.prop('truck',3.1,'len');
    try{G3.truck.traverse(m=>{if(m.isMesh&&m.material&&m.material.map&&!m.material._rec){const src=m.material.map.image,cv2=document.createElement('canvas');cv2.width=src.width;cv2.height=src.height;const c2=cv2.getContext('2d');c2.drawImage(src,0,0);const im=c2.getImageData(0,0,cv2.width,cv2.height),d=im.data;
      for(let i=0;i<d.length;i+=4){const r0=d[i],g0=d[i+1],b0=d[i+2],mx=Math.max(r0,g0,b0),mn=Math.min(r0,g0,b0);
        if(g0>r0+25&&g0>b0+10){const v=Math.min(255,mx*1.05+30);d[i]=v;d[i+1]=v;d[i+2]=Math.min(255,v+4)}
        else if(mn>185&&mx-mn<25){const k=mx/255;d[i]=255*k;d[i+1]=110*k;d[i+2]=60*k}}
      c2.putImageData(im,0,0);const tx=new THREE.CanvasTexture(cv2);tx.flipY=m.material.map.flipY;tx.colorSpace=THREE.SRGBColorSpace;tx.magFilter=THREE.NearestFilter;tx.minFilter=THREE.NearestFilter;tx.offset.copy(m.material.map.offset);tx.repeat.copy(m.material.map.repeat);tx.matrix.copy(m.material.map.matrix);tx.matrixAutoUpdate=m.material.map.matrixAutoUpdate;tx.channel=m.material.map.channel;
      m.material=m.material.clone();m.material.map=tx;m.material._rec=1}})}catch(e){console.warn(e)}G3.car=[G3.prop('sedan',1.9,'len'),G3.prop('suv',2.0,'len'),G3.prop('taxi',1.9,'len'),G3.prop('van',2.1,'len')].filter(Boolean);
    G3.trees=[G3.prop('tree_pine',2.6),G3.prop('tree_oak',2.3),G3.prop('tree_pine_tall',3.2)].filter(Boolean);
    G3.THREE=THREE;G3.ok=true;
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
