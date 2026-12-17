const canvas = document.querySelector('#grounds');
const ctx = canvas.getContext('2d');
const note = document.querySelector('#map-note');
const zones = {
  camp: { x: -2.5, z: 3.4, label: 'Campsite' },
  trail: { x: -6, z: -3, label: 'Trailhead' },
  food: { x: 5, z: 2, label: 'Food stalls' },
  music: { x: 0, z: -4, label: 'Music stage' },
};
let angle = -.66;
let activeZone;
let pointer;
let width, height, scale;
let objects = [];

function project([x, y, z]) {
  const side = x * Math.cos(angle) - z * Math.sin(angle);
  const depth = x * Math.sin(angle) + z * Math.cos(angle);
  return [width / 2 + side * scale, height * .55 + (depth * .49 - y * .88) * scale, depth];
}

function face(points, fill) {
  ctx.beginPath();
  for (const [i, point] of points.entries()) {
    const [x, y] = project(point);
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
}

function box(x, y, z, w, h, d, colors) {
  const a = [x-w/2,y,z-d/2], b = [x+w/2,y,z-d/2];
  const c = [x+w/2,y,z+d/2], e = [x-w/2,y,z+d/2];
  const top = ([px,py,pz]) => [px,py+h,pz];
  const base = [a,b,c,e];
  const sides = base.map((point,i) => {
    const next = base[(i+1)%4];
    return { vertices:[point,next,top(next),top(point)], color:colors[1+i%2],
      depth:(project(point)[2]+project(next)[2])/2 };
  });
  sides.sort((first, second) => first.depth - second.depth);
  sides.forEach(side => face(side.vertices,side.color));
  face(base.map(top),colors[0]);
}

function cone(x,y,z,r,h,colors) {
  const ring = Array.from({length:7},(_,i) => {
    const t = i * 2 * Math.PI / 7;
    return [x + Math.cos(t)*r,y,z + Math.sin(t)*r];
  });
  const slices = ring.map((a,i) => {
    const b = ring[(i+1)%7];
    return { vertices:[a,b,[x,y+h,z]], color: colors[i%colors.length],
      depth:(project(a)[2]+project(b)[2])/2 };
  });
  slices.sort((a,b) => a.depth - b.depth);
  slices.forEach(slice => face(slice.vertices,slice.color));
}

function place(x,z,draw) { objects.push({x,z,draw}); }

function tree(x,z,size,tone) {
  place(x,z,() => {
    box(x,0,z,.19,size*.55,.19,['#906147','#604636','#76543b']);
    cone(x,size*.22,z,size*.40,size*.83,tone);
    cone(x,size*.61,z,size*.32,size*.69,tone);
  });
}

function path(points, stroke, thickness) {
  ctx.beginPath();
  points.forEach(([x,z],i) => {
    const [px,py] = project([x,.02,z]);
    if (!i) ctx.moveTo(px,py);
    else ctx.lineTo(px,py);
  });
  ctx.strokeStyle = stroke;
  ctx.lineWidth = thickness * scale;
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  ctx.stroke();
}

function draw() {
  if (window.festivalScene) {
    window.festivalScene.update(angle, activeZone);
    return;
  }
  if (!ctx) return;
  const rect = canvas.getBoundingClientRect();
  width = rect.width;
  height = rect.height;
  if (!width || !height) return;
  const ratio = Math.min(devicePixelRatio || 1,2);
  canvas.width = Math.round(width * ratio);
  canvas.height = Math.round(height * ratio);
  ctx.setTransform(ratio,0,0,ratio,0,0);
  scale = Math.min(width/26,height/17);
  const glow = ctx.createRadialGradient(width/2,height*.65,0,width/2,height*.65,width*.48);
  glow.addColorStop(0,'#101e13a0');
  glow.addColorStop(1,'#101e1300');
  ctx.save();
  ctx.translate(width/2,height*.65);
  ctx.scale(1,.48);
  ctx.translate(-width/2,-height*.65);
  ctx.fillStyle = glow;
  ctx.fillRect(0,0,width,height*1.5);
  ctx.restore();

  box(0,-1.23,0,18,1.23,15,['#737b46','#514c34','#63553b']);
  const border = [[-8.8,-7.3],[8.8,-7.3],[8.8,7.3],[-8.8,7.3],[-8.8,-7.3]];
  path(border,'#878953',.1);
  path([[-7,-5],[-6,-3],[-5,0],[-2,2],[1,2.8],[5,2],[7,4.8]],'#b69b63',.72);
  path([[1,2.8],[.1,-.4],[0,-3.5]],'#b69b63',.68);

  objects = [];
  const foliage = [['#899e5e','#546b43','#688452'],['#76904e','#3f6442','#52764a'],['#b1ae66','#687d49','#87924f']];
  for (let i=0;i<88;i++) {
    const x = Math.sin(i*37.19)*8.15;
    const z = Math.sin(i*19.61+2)*6.63;
    if ((Math.abs(x)<6 && z>-4.5 && z<5) || (x < -4.8 && z > -5 && z < 1)) continue;
    tree(x,z,.83 + (i%7)*.16,foliage[i%3]);
  }

  place(0,-4,() => {
    box(0,0,-4,4,.32,2.45,['#bb875a','#694d38','#916b47']);
    box(0,.32,-5,3.75,1.55,.16,['#703f2d','#9a503a','#6f3e2a']);
    for (const x of [-1.78,1.78]) {
      box(x,.32,-3.02,.15,1.55,.15,['#b1724e','#754c37','#99674b']);
      box(x*.84,.32,-3.7,.39,.71,.39,['#34352b','#252620','#434037']);
    }
    box(0,1.87,-4,4.1,.18,2.7,['#f2a269','#ad5c42','#c1764c']);
  });

  for (const [x,z] of [[3.7,1.6],[5.3,2],[6.3,3.3]]) {
    place(x,z,() => {
      box(x,0,z,1.15,.64,1,['#ca9a62','#a37252','#855c3d']);
      box(x,0,z,1.19,.95,.12,['#db9d66','#8b6745','#b78553']);
      cone(x,.88,z,.87,.59,['#eeb87e','#ce8353','#ad6949']);
    });
  }

  place(-6,-3,() => {
    box(-6,.0,-3,.13,1.28,.13,['#c39e6f','#825c42','#a57b51']);
    box(-6,1,-3,1.22,.28,.17,['#e1aa6d','#9f6b45','#bb8751']);
  });

  for (const [x,z] of [[-2,1],[.7,4.3],[2,3.9],[-3.3,2.8],[-.5,-.3]]) {
    place(x,z,() => {
      box(x,0,z,.13,.63,.13,['#f1cd8d','#795644','#a97f51']);
      box(x,.63,z,.21,.25,.21,['#fff2b9','#e7ac5a','#f5c775']);
    });
  }

  for (const [x,z] of [[-4.2,3.4],[-3.1,5.2],[-1.3,4.8]]) {
    place(x,z,() => cone(x,.04,z,.72,.86,['#e6a44c','#a96839','#314477']));
  }
  place(-2.5,3.4,() => cone(-2.5,.07,3.4,.34,.67,['#ffd25c','#f7973d','#ec671e']));

  objects.sort((a,b) => project([a.x,0,a.z])[2]-project([b.x,0,b.z])[2]);
  objects.forEach(item => item.draw());

  for (const [key,zone] of Object.entries(zones)) {
    const [x,y] = project([zone.x,key==='music'?2.52:2.05,zone.z]);
    const selected = key === activeZone;
    ctx.font = '600 13px system-ui';
    const w = ctx.measureText(zone.label).width+18;
    ctx.beginPath();
    ctx.roundRect(x-w/2,y-23,w,24,5);
    ctx.fillStyle = selected ? '#f1a46c' : '#253026';
    ctx.fill();
    ctx.fillStyle = selected ? '#20291f' : '#f3e9d3';
    ctx.textAlign = 'center';
    ctx.fillText(zone.label,x,y-7);
  }
}

function rotate(amount) {
  angle += amount;
  draw();
}

canvas.addEventListener('pointerdown',event => {
  pointer = {id:event.pointerId,x:event.clientX};
  canvas.setPointerCapture(event.pointerId);
});
canvas.addEventListener('pointermove',event => {
  if (pointer?.id !== event.pointerId) return;
  rotate((event.clientX-pointer.x)*.012);
  pointer.x = event.clientX;
});
canvas.addEventListener('lostpointercapture',() => { pointer = undefined; });

document.querySelectorAll('[data-turn]').forEach(button => {
  button.addEventListener('click',() => rotate(Number(button.dataset.turn)*.28));
});
document.querySelectorAll('[data-zone]').forEach(button => {
  button.addEventListener('click',() => {
    activeZone = button.dataset.zone;
    note.textContent = zones[activeZone].label + ' highlighted';
    document.querySelector('#map').scrollIntoView({block:'center'});
    draw();
  });
});
new ResizeObserver(draw).observe(canvas);
draw();

canvas.addEventListener('festival-scene-ready', draw);
