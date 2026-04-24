import gsap from "gsap";
import ScrollTrigger from "gsap/ScrollTrigger";
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { DRACOLoader } from "three/examples/jsm/loaders/DRACOLoader.js";

gsap.registerPlugin(ScrollTrigger);

export default function initScene() {
  const loadingEl = document.querySelector(".loading");

  // ── Renderer ──────────────────────────────────────────────────────────────────
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.2;

  const container = document.querySelector("#canvas-container");
  if (container) container.appendChild(renderer.domElement);
  else document.body.appendChild(renderer.domElement);

  // ── Scene ─────────────────────────────────────────────────────────────────────
  const scene = new THREE.Scene();
  // Plain natural sky — simple solid color, no shaders
  scene.background = new THREE.Color(0x87ceeb);
  scene.fog = new THREE.Fog(0xb2dfdb, 70, 180);

  // ── Camera ────────────────────────────────────────────────────────────────────
  const camera = new THREE.PerspectiveCamera(
    55, window.innerWidth / window.innerHeight, 0.1, 400
  );
  camera.position.set(0, 4, 12);

  // ── Lights ────────────────────────────────────────────────────────────────────
  scene.add(new THREE.AmbientLight(0xffffff, 1.8));

  const sun = new THREE.DirectionalLight(0xfff8e7, 2.5);
  sun.position.set(25, 35, 15);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  sun.shadow.camera.near = 0.5;
  sun.shadow.camera.far = 200;
  sun.shadow.camera.left = -60;
  sun.shadow.camera.right = 60;
  sun.shadow.camera.top = 60;
  sun.shadow.camera.bottom = -60;
  sun.shadow.bias = -0.001;
  scene.add(sun);

  scene.add(new THREE.HemisphereLight(0x87ceeb, 0x5a7a3a, 0.7));

  // ── Ground — green grass ───────────────────────────────────────────────────────
  const grassGround = new THREE.Mesh(
    new THREE.PlaneGeometry(500, 500),
    new THREE.MeshStandardMaterial({ color: 0x6aaa50, roughness: 1.0 })
  );
  grassGround.rotation.x = -Math.PI / 2;
  grassGround.position.y = -0.01;
  grassGround.receiveShadow = true;
  scene.add(grassGround);

  // ── Plowed dirt field — the tractor's working strip ───────────────────────────
  // Main dirt area: a wide rectangle the tractor drives across
  const dirtField = new THREE.Mesh(
    new THREE.PlaneGeometry(35, 220),
    new THREE.MeshStandardMaterial({ color: 0x8b5a2b, roughness: 0.97 })
  );
  dirtField.rotation.x = -Math.PI / 2;
  dirtField.position.set(0, 0.005, -30);
  dirtField.receiveShadow = true;
  scene.add(dirtField);

  // Second dirt strip (the tractor turns right onto this)
  const dirtField2 = new THREE.Mesh(
    new THREE.PlaneGeometry(220, 35),
    new THREE.MeshStandardMaterial({ color: 0x8b5a2b, roughness: 0.97 })
  );
  dirtField2.rotation.x = -Math.PI / 2;
  dirtField2.position.set(80, 0.005, -40);
  dirtField2.receiveShadow = true;
  scene.add(dirtField2);

  // Plow rows on first strip
  for (let i = -55; i <= 55; i++) {
    const row = new THREE.Mesh(
      new THREE.PlaneGeometry(35, 0.5),
      new THREE.MeshStandardMaterial({ color: i % 2 === 0 ? 0x6b3e1e : 0xa0622a, roughness: 1.0 })
    );
    row.rotation.x = -Math.PI / 2;
    row.position.set(0, 0.012, i * 2.0 - 30);
    row.receiveShadow = true;
    scene.add(row);
  }

  // Plow rows on second strip (horizontal)
  for (let i = -55; i <= 55; i++) {
    const row = new THREE.Mesh(
      new THREE.PlaneGeometry(0.5, 35),
      new THREE.MeshStandardMaterial({ color: i % 2 === 0 ? 0x6b3e1e : 0xa0622a, roughness: 1.0 })
    );
    row.rotation.x = -Math.PI / 2;
    row.position.set(i * 2.0 + 80, 0.012, -40);
    row.receiveShadow = true;
    scene.add(row);
  }

  // ── Crop rows (green) beside dirt strip ───────────────────────────────────────
  for (let i = -55; i <= 55; i++) {
    // Left crops
    const lcrop = new THREE.Mesh(
      new THREE.PlaneGeometry(60, 0.55),
      new THREE.MeshStandardMaterial({ color: i % 2 === 0 ? 0x4caf50 : 0x388e3c, roughness: 0.9 })
    );
    lcrop.rotation.x = -Math.PI / 2;
    lcrop.position.set(-48, 0.01, i * 2.0 - 30);
    scene.add(lcrop);
    // Right crops
    const rcrop = new THREE.Mesh(
      new THREE.PlaneGeometry(60, 0.55),
      new THREE.MeshStandardMaterial({ color: i % 2 === 0 ? 0x558b2f : 0x33691e, roughness: 0.9 })
    );
    rcrop.rotation.x = -Math.PI / 2;
    rcrop.position.set(48, 0.01, i * 2.0 - 30);
    scene.add(rcrop);
  }

  // ── Trees ──────────────────────────────────────────────────────────────────────
  function makeTree(x, z, h) {
    const trunkM = new THREE.MeshStandardMaterial({ color: 0x795548, roughness: 0.9 });
    const leafM  = new THREE.MeshStandardMaterial({
      color: new THREE.Color().setHSL(0.32, 0.55, 0.24 + Math.random() * 0.1),
      roughness: 0.85,
    });
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.28, h * 0.4, 8), trunkM);
    trunk.position.set(x, h * 0.2, z);
    trunk.castShadow = true;
    scene.add(trunk);
    const canopy = new THREE.Mesh(new THREE.SphereGeometry(h * 0.33, 10, 8), leafM);
    canopy.position.set(x, h * 0.60, z);
    canopy.castShadow = true;
    scene.add(canopy);
  }

  // Back tree line
  for (let i = -22; i <= 22; i++) makeTree(i * 5.5, -105, 4.5 + Math.random() * 3);
  // Left tree line
  for (let i = -22; i <= 22; i++) makeTree(-105, i * 5.5 - 30, 4 + Math.random() * 2.5);
  // Right tree line
  for (let i = -22; i <= 22; i++) makeTree(105, i * 5.5 - 30, 4 + Math.random() * 2.5);
  // Far tree line (behind second strip)
  for (let i = -5; i <= 20; i++) makeTree(i * 6 + 60, -90, 4 + Math.random() * 2.5);

  // ── Simple barn ───────────────────────────────────────────────────────────────
  {
    const g = new THREE.Group();
    g.position.set(-60, 0, -55);
    const body = new THREE.Mesh(
      new THREE.BoxGeometry(10, 6, 14),
      new THREE.MeshStandardMaterial({ color: 0xb71c1c, roughness: 0.85 })
    );
    body.position.y = 3; body.castShadow = true; g.add(body);

    const roof = new THREE.Mesh(
      new THREE.ConeGeometry(9, 4, 4),
      new THREE.MeshStandardMaterial({ color: 0x4e342e, roughness: 0.9 })
    );
    roof.position.y = 8; roof.rotation.y = Math.PI / 4; roof.castShadow = true; g.add(roof);

    const door = new THREE.Mesh(
      new THREE.BoxGeometry(2.5, 4, 0.2),
      new THREE.MeshStandardMaterial({ color: 0x5d4037 })
    );
    door.position.set(0, 2, 7.1); g.add(door);
    scene.add(g);
  }

  // ── Dust ──────────────────────────────────────────────────────────────────────
  const DUST = 100;
  const dPos = new Float32Array(DUST * 3);
  for (let i = 0; i < DUST; i++) {
    dPos[i*3] = (Math.random()-0.5)*3;
    dPos[i*3+1] = Math.random()*1.8;
    dPos[i*3+2] = -Math.random()*4;
  }
  const dustGeo = new THREE.BufferGeometry();
  dustGeo.setAttribute("position", new THREE.BufferAttribute(dPos, 3));
  const dustMat = new THREE.PointsMaterial({
    color: 0xc4a27a, size: 0.2, transparent: true, opacity: 0,
    sizeAttenuation: true, depthWrite: false,
  });
  const dustPoints = new THREE.Points(dustGeo, dustMat);
  scene.add(dustPoints);

  // ── Tractor ───────────────────────────────────────────────────────────────────
  const tractorGroup = new THREE.Group();
  scene.add(tractorGroup);

  function makePlaceholder() {
    const g = new THREE.Group();
    const m = (c,r=0.5,mt=0.1) => new THREE.MeshStandardMaterial({color:c,roughness:r,metalness:mt});
    const add = (geo,mat,x,y,z) => { const mesh=new THREE.Mesh(geo,mat); mesh.position.set(x,y,z); mesh.castShadow=true; g.add(mesh); return mesh; };
    add(new THREE.BoxGeometry(1.6,0.9,2.2),  m(0x2e7d32), 0, 1.2,  0);
    add(new THREE.BoxGeometry(1.1,0.65,1.6), m(0x1b5e20), 0, 1.3,  1.3);
    add(new THREE.BoxGeometry(1.4,1.0,1.3),  m(0x2e7d32), 0, 2.1, -0.3);
    add(new THREE.BoxGeometry(1.5,0.12,1.4), m(0x1b5e20), 0, 2.7, -0.3);
    const gl=new THREE.MeshStandardMaterial({color:0x80deea,transparent:true,opacity:0.4,roughness:0.05});
    add(new THREE.BoxGeometry(1.1,0.7,0.04), gl, 0, 2.1, 0.38);
    add(new THREE.CylinderGeometry(0.06,0.08,1.2,10), m(0x616161,0.5,0.6), -0.38, 2.2, 1.1);
    add(new THREE.BoxGeometry(1.1,0.15,0.12), m(0xf9a825,0.3,0.5), 0, 0.9, 2.18);
    function wheel(r,t){
      const wg=new THREE.Group();
      const tyre=new THREE.Mesh(new THREE.TorusGeometry(r,r*0.38,12,36),m(0x1a1a1a,0.9,0.05));
      tyre.rotation.y=Math.PI/2; wg.add(tyre);
      for(let i=0;i<10;i++){
        const a=i/10*Math.PI*2;
        const b=new THREE.Mesh(new THREE.BoxGeometry(t*0.9,r*0.28,0.14),m(0x1a1a1a,0.9,0));
        b.position.set(0,Math.sin(a)*r,Math.cos(a)*r); b.rotation.x=a; b.rotation.y=Math.PI/2; wg.add(b);
      }
      const hub=new THREE.Mesh(new THREE.CylinderGeometry(r*0.3,r*0.3,t*0.88,18),m(0x37474f,0.6,0.4));
      hub.rotation.z=Math.PI/2; wg.add(hub);
      return wg;
    }
    const rwL=wheel(0.85,0.44); rwL.position.set(-1.05,0.85,-0.6); g.add(rwL);
    const rwR=wheel(0.85,0.44); rwR.position.set( 1.05,0.85,-0.6); g.add(rwR);
    const fwL=wheel(0.46,0.27); fwL.position.set(-0.62,0.45, 1.4); g.add(fwL);
    const fwR=wheel(0.46,0.27); fwR.position.set( 0.62,0.45, 1.4); g.add(fwR);
    g._wheels=[rwL,rwR,fwL,fwR];
    return g;
  }

  const placeholder = makePlaceholder();
  tractorGroup.add(placeholder);

  const dracoLoader = new DRACOLoader();
  dracoLoader.setDecoderPath("https://www.gstatic.com/draco/versioned/decoders/1.5.6/");
  const loader = new GLTFLoader();
  loader.setDRACOLoader(dracoLoader);
  let realWheels = [];

  loader.load("/tractor.glb",
    (gltf) => {
      tractorGroup.remove(placeholder);
      const model = gltf.scene;
      const box = new THREE.Box3().setFromObject(model);
      const size = box.getSize(new THREE.Vector3());
      model.scale.setScalar(3.5 / Math.max(size.x, size.y, size.z));
      const box2 = new THREE.Box3().setFromObject(model);
      model.position.y = -box2.min.y;
      model.traverse(c => {
        if (c.isMesh) {
          c.castShadow = true; c.receiveShadow = true;
          const n = c.name.toLowerCase();
          if (n.includes("wheel")||n.includes("tyre")||n.includes("tire")) realWheels.push(c);
        }
      });
      tractorGroup.add(model);
      if (loadingEl) gsap.to(".loading",{opacity:0,duration:0.6,onComplete:()=>loadingEl.style.display="none"});
    },
    (xhr) => { if (loadingEl && xhr.total>0) loadingEl.textContent=`Loading ${Math.round(xhr.loaded/xhr.total*100)}%`; },
    () => { gsap.to(".loading",{opacity:0,duration:0.8,delay:0.5,onComplete:()=>{if(loadingEl)loadingEl.style.display="none";}}); }
  );

  // ── Scroll scenes ─────────────────────────────────────────────────────────────
  //
  // Tractor drives an L-shaped route:
  //   Leg 1: forward along Z (0 → -75), facing forward (ry = 0)
  //   Corner: turns right (ry rotates to -PI/2)
  //   Leg 2: drives along positive X (0 → +160), facing right (ry = -PI/2)
  //
  // Camera takes a different angle every 1-2 scroll scenes so the viewer sees
  // the tractor from: behind → low ground → side left → bird's eye →
  //                   behind corner → side right → front-on → final wide
  //
  // tx, tz   = tractor X, Z world position
  // try      = tractor Y rotation (radians, 0 = facing -Z, -PI/2 = facing +X)
  // cx,cy,cz = camera world position
  // lx,ly,lz = camera lookAt point

  const SCENES = [
    // 0 ─ Start: behind tractor, facing down field
    { tx:  0, tz:  0,   try:  0,           cx:  0, cy: 4,  cz: 12,   lx:  0, ly:1.5, lz:  0   },
    // 1 ─ Low ground level, very dramatic
    { tx:  0, tz:-18,   try:  0,           cx:  0, cy: 1.2,cz: -5,   lx:  0, ly:2.2, lz:-25   },
    // 2 ─ Left side angle — tractor passing camera
    { tx:  0, tz:-32,   try:  0,           cx:-16, cy: 3,  cz:-32,   lx:  0, ly:1.5, lz:-32   },
    // 3 ─ Bird's eye overhead
    { tx:  0, tz:-48,   try:  0,           cx:  0, cy:30,  cz:-35,   lx:  0, ly: 0,  lz:-50   },
    // 4 ─ Right side, tractor near end of first leg
    { tx:  0, tz:-65,   try:  0,           cx: 16, cy: 3.5,cz:-65,   lx:  0, ly:1.5, lz:-68   },
    // 5 ─ Behind, tractor turning right (corner)
    { tx: 12, tz:-75,   try: -Math.PI/2,   cx:-4,  cy: 5,  cz:-62,   lx: 12, ly:1.5, lz:-75   },
    // 6 ─ Front-on — tractor coming toward camera on new leg
    { tx: 45, tz:-75,   try: -Math.PI/2,   cx: 68, cy: 2.5,cz:-75,   lx: 30, ly:1.8, lz:-75   },
    // 7 ─ Side angle from below (field level), tractor moving right
    { tx: 90, tz:-75,   try: -Math.PI/2,   cx: 90, cy: 1.5,cz:-60,   lx: 90, ly:1.5, lz:-75   },
    // 8 ─ High wide final shot — entire farm visible
    { tx:140, tz:-75,   try: -Math.PI/2,   cx: 55, cy:45,  cz:-20,   lx: 55, ly: 0,  lz:-55   },
  ];

  // Mutable state object that GSAP scrubs into
  const state = { ...SCENES[0], dust: 0 };

  const tl = gsap.timeline({
    scrollTrigger: {
      trigger: ".trigger",
      start: "top top",
      end: "bottom bottom",
      scrub: 1.0,
    },
  });

  SCENES.forEach((s, i) => {
    if (i === 0) return;
    const at = (i - 1) * 2.2;
    tl.to(state, {
      tx: s.tx, tz: s.tz, try: s.try,
      cx: s.cx, cy: s.cy, cz: s.cz,
      lx: s.lx, ly: s.ly, lz: s.lz,
      // dust on ground-level close scenes
      dust: (i === 1 || i === 2 || i === 6 || i === 7) ? 1 : 0,
      ease: "none",
      duration: 2.2,
    }, at);
  });

  // ── Resize ────────────────────────────────────────────────────────────────────
  window.addEventListener("resize", () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
  });

  // ── Wheel velocity from scroll ────────────────────────────────────────────────
  let wheelVel = 0, lastScroll = window.scrollY;
  window.addEventListener("scroll", () => {
    wheelVel = (window.scrollY - lastScroll) * 0.022;
    lastScroll = window.scrollY;
  }, { passive: true });

  // ── Render loop ───────────────────────────────────────────────────────────────
  function animate(t) {
    requestAnimationFrame(animate);
    const ft = t * 0.001;

    // Tractor position & heading
    tractorGroup.position.x = state.tx;
    tractorGroup.position.z = state.tz;
    tractorGroup.position.y = Math.sin(ft * 1.4) * 0.04;
    tractorGroup.rotation.y = state.try;
    tractorGroup.rotation.z = Math.sin(ft * 2.5) * 0.006;
    tractorGroup.rotation.x = Math.sin(ft * 1.9) * 0.004;

    // Camera
    camera.position.set(state.cx, state.cy, state.cz);
    camera.lookAt(state.lx, state.ly, state.lz);

    // Wheels
    wheelVel *= 0.87;
    const pw = placeholder._wheels;
    if (pw) pw.forEach(w => w.rotation.z -= wheelVel);
    realWheels.forEach(w => w.rotation.x -= wheelVel);

    // Dust
    const targetDust = state.dust * 0.55;
    dustMat.opacity += (targetDust - dustMat.opacity) * 0.04;
    if (dustMat.opacity > 0.02) {
      const dp = dustGeo.attributes.position;
      for (let i = 0; i < DUST; i++) {
        dp.setX(i, dp.getX(i) + (Math.random()-0.5)*0.04);
        dp.setY(i, dp.getY(i) + 0.025);
        dp.setZ(i, dp.getZ(i) - 0.03);
        if (dp.getY(i) > 3.0 || dp.getZ(i) < -5) {
          dp.setX(i, (Math.random()-0.5)*2.0);
          dp.setY(i, 0.1);
          dp.setZ(i, -0.5);
        }
      }
      dp.needsUpdate = true;
      dustPoints.position.set(state.tx, 0, state.tz);
    }

    renderer.render(scene, camera);
  }
  animate(0);
}