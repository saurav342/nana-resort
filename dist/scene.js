import * as THREE from './vendor/three.module.js';

const input = document.querySelector('#grounds');
const stage = input.parentElement;
const motion = matchMedia('(prefers-reduced-motion: reduce)');
const waypoints = {
  camp: { label: 'Campsite', point: new THREE.Vector3(-2.5, 1.8, 3.4) },
  trail: { label: 'Trailhead', point: new THREE.Vector3(-6, 2.15, -3) },
  food: { label: 'Food stalls', point: new THREE.Vector3(5, 2.15, 2) },
  music: { label: 'Music stage', point: new THREE.Vector3(0, 2.85, -4) },
};

function mount() {
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
  } catch {
    return;
  }
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
  renderer.setClearColor(0x000000, 0);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.domElement.setAttribute('aria-hidden', 'true');
  const scene = new THREE.Scene();
  const camera = new THREE.OrthographicCamera();
  const lookAt = new THREE.Vector3(0, .25, 0);
  const earth = new THREE.Group();
  scene.add(earth, new THREE.HemisphereLight(0xffedce, 0x535447, 2.05));
  const sun = new THREE.DirectionalLight(0xffdbad, 2.15);
  sun.position.set(-6, 12, 4);
  scene.add(sun);

  const materials = new Map();
  function mesh(geometry, color, x, y, z, group = earth) {
    if (!materials.has(color)) materials.set(color, new THREE.MeshStandardMaterial({ color, roughness: 1, flatShading: true }));
    const item = new THREE.Mesh(geometry, materials.get(color));
    item.position.set(x, y, z);
    group.add(item);
    return item;
  }
  function box(x, y, z, w, h, d, color, group) {
    return mesh(new THREE.BoxGeometry(w,h,d), color,x,y,z,group);
  }
  function cone(x,y,z,r,h,color,sides = 6,group) {
    return mesh(new THREE.ConeGeometry(r,h,sides),color,x,y,z,group);
  }

  box(0,-.73,0,18,1.17,15,0x594630);
  box(0,-.085,0,18,.17,15,0x737c46);
  const lane = new THREE.MeshBasicMaterial({ color:0xb49a64, side:THREE.DoubleSide });
  for (const coordinates of [[[-7,-5],[-6,-3],[-5,0],[-2,2],[1,2.8],[5,2],[7,4.8]],[[1,2.8],[.1,-.4],[0,-3.5]]]) {
    const route = new THREE.CatmullRomCurve3(coordinates.map(([x,z]) => new THREE.Vector3(x,.013,z)));
    const points = route.getSpacedPoints(42);
    const verts = [];
    for (let i = 0; i < points.length - 1; i++) {
      const a = points[i], b = points[i+1];
      const side = new THREE.Vector3(b.z-a.z,0,a.x-b.x).normalize().multiplyScalar(.36);
      const corners = [a.clone().add(side),a.clone().sub(side),b.clone().add(side),b.clone().sub(side)];
      for (const j of [0,1,2,1,3,2]) verts.push(...corners[j].toArray());
    }
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position',new THREE.Float32BufferAttribute(verts,3));
    earth.add(new THREE.Mesh(geometry,lane));
  }

  const swaying = [];
  for (let i = 0; i < 88; i++) {
    const x = Math.sin(i*37.19)*8.15;
    const z = Math.sin(i*19.61+2)*6.63;
    if ((Math.abs(x)<6 && z>-4.5 && z<5) || (x < -4.8 && z > -5 && z < 1)) continue;
    const size = .83 + (i%7)*.16;
    const tree = new THREE.Group();
    tree.position.set(x,0,z);
    earth.add(tree);
    box(0,size*.24,0,.15,size*.48,.15,0x705038,tree);
    const greens = [0x526b3f,0x748c50,0x889350];
    cone(0,size*.655,0,size*.42,size*.88,greens[i%3],7,tree);
    cone(0,size*1.02,0,size*.32,size*.68,greens[i%3],7,tree);
    swaying.push(tree);
  }

  box(0,.16,-4,4,.32,2.45,0xb58557);
  box(0,1.19,-5,3.75,1.75,.16,0x86482f);
  for (const x of [-1.78,1.78]) {
    box(x,1.18,-3.02,.17,1.75,.17,0x99674b);
    box(x*.84,.67,-3.7,.39,.71,.39,0x312e27);
  }
  box(0,2.11,-4,4.1,.18,2.7,0xe19760);
  for (const [x,z] of [[3.7,1.6],[5.3,2],[6.3,3.3]]) {
    box(x,.32,z,1.15,.64,1,0xb37b4d);
    box(x,.5,z+.42,1.3,.14,.25,0xd29968);
    const roof = cone(x,1.11,z,.94,.62,0xd8975e,4);
    roof.rotation.y = Math.PI/4;
  }
  box(-6,.64,-3,.14,1.28,.14,0x835e43);
  box(-6,1.14,-3,1.22,.28,.17,0xc79963);

  for (const [x,z] of [[-4.2,3.4],[-3.1,5.2],[-1.3,4.8]]) {
    const tent = mesh(new THREE.CylinderGeometry(.69,.69,1.33,3),0x2a4a68,x,.34,z);
    tent.rotation.x = -Math.PI / 2;
    mesh(new THREE.CircleGeometry(.55,3,Math.PI/2),0xffb448,x,.34,z+.68);
  }

  const fireX = -2.5, fireZ = 3.4;
  for (let i = 0; i < 9; i++) {
    const angle = i * Math.PI * 2 / 9;
    mesh(new THREE.IcosahedronGeometry(.15),0x635a49,
      fireX + Math.cos(angle)*.43,.12,fireZ + Math.sin(angle)*.43);
  }
  const fire = new THREE.Group();
  fire.position.set(fireX,.08,fireZ);
  earth.add(fire);
  for (const [color,radius,height,x] of [[0xff751c,.28,.73,0],[0xffc354,.19,.53,-.12],[0xffdf76,.14,.37,.13]]) {
    const flame = new THREE.Mesh(new THREE.ConeGeometry(radius,height,5),new THREE.MeshBasicMaterial({color}));
    flame.position.set(x,height*.43,0);
    fire.add(flame);
  }
  const firelight = new THREE.PointLight(0xff9434,4,4.5,2);
  firelight.position.set(fireX,.8,fireZ);
  earth.add(firelight);

  const lanterns = [];
  for (const [x,z] of [[-2,1],[.7,4.3],[2,3.9],[-3.3,2.8],[-.5,-.3],[-1.18,-2.72],[1.18,-2.72]]) {
    box(x,.315,z,.12,.63,.12,0x8c6340);
    const material = new THREE.MeshBasicMaterial({ color:0xffd080 });
    const bulb = new THREE.Mesh(new THREE.BoxGeometry(.23,.22,.23),material);
    bulb.position.set(x,.72,z);
    earth.add(bulb);
    lanterns.push(bulb);
  }

  const labels = Object.entries(waypoints).map(([id, zone]) => {
    const element = document.createElement('span');
    element.className = 'scene-label';
    element.textContent = zone.label;
    element.setAttribute('aria-hidden','true');
    stage.append(element);
    return { id, element, point: zone.point };
  });
  input.after(renderer.domElement);
  input.style.opacity = '0';

  let width = 0, height = 0, angle = -.66, selected, frame = 0, visible = false;
  const projected = new THREE.Vector3();
  function render(time = 0) {
    if (!width || !height) return;
    const animatedTime = motion.matches ? 0 : time / 1000;
    swaying.forEach((tree,i) => {
      tree.rotation.z = Math.sin(animatedTime*1.28+i*.7)*.024;
    });
    lanterns.forEach((bulb,i) => {
      bulb.scale.setScalar(1 + Math.sin(animatedTime*2.4+i)*.14);
    });
    fire.scale.y = 1 + Math.sin(animatedTime*9)*.085 + Math.sin(animatedTime*14)*.045;
    firelight.intensity = 4 + Math.sin(animatedTime*11)*.7;
    camera.position.set(Math.sin(angle)*23,12.9,Math.cos(angle)*23);
    camera.lookAt(lookAt);
    renderer.render(scene,camera);
    for (const label of labels) {
      projected.copy(label.point).project(camera);
      label.element.style.left = `${(projected.x+1)*width/2}px`;
      label.element.style.top = `${(1-projected.y)*height/2}px`;
      label.element.classList.toggle('active', label.id === selected);
    }
  }
  function tick(time) {
    frame = 0;
    render(time);
    if (visible && !motion.matches && !document.hidden) frame = requestAnimationFrame(tick);
  }
  function syncAnimation() {
    if (frame) cancelAnimationFrame(frame);
    frame = 0;
    if (visible && !motion.matches && !document.hidden) frame = requestAnimationFrame(tick);
    else render();
  }
  function resize() {
    const bounds = input.getBoundingClientRect();
    width = bounds.width;
    height = bounds.height;
    if (!width || !height) return;
    const scale = Math.min(width/26,height/17);
    camera.left = -width/(2*scale);
    camera.right = width/(2*scale);
    camera.top = height/(2*scale);
    camera.bottom = -height/(2*scale);
    camera.updateProjectionMatrix();
    renderer.setSize(width,height,false);
    render(performance.now());
  }
  const sizeObserver = new ResizeObserver(resize);
  sizeObserver.observe(input);
  const visibilityObserver = new IntersectionObserver(entries => {
    visible = entries[0].isIntersecting;
    syncAnimation();
  });
  visibilityObserver.observe(input);
  motion.addEventListener('change',syncAnimation);
  document.addEventListener('visibilitychange',syncAnimation);
  renderer.domElement.addEventListener('webglcontextlost', () => {
    if (frame) cancelAnimationFrame(frame);
    sizeObserver.disconnect();
    visibilityObserver.disconnect();
    motion.removeEventListener('change',syncAnimation);
    document.removeEventListener('visibilitychange',syncAnimation);
    renderer.domElement.remove();
    labels.forEach(label => label.element.remove());
    input.style.opacity = '';
    delete window.festivalScene;
    input.dispatchEvent(new Event('festival-scene-ready'));
  }, { once:true });
  window.festivalScene = {
    update(nextAngle, nextZone) {
      angle = nextAngle;
      selected = nextZone;
      if (!frame) render(performance.now());
    },
  };
  resize();
  input.dispatchEvent(new Event('festival-scene-ready'));
}

mount();
