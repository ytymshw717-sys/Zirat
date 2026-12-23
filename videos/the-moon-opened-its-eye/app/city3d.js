// Night city in 3D, built on the Explainer Video engine's Three.js stage. Drawn off screen, then composited into the 2D shot.
import { createThreeStage, THREE } from '/core/runtime/three-helpers.js';
import { createRng, clamp, lerp } from '/core/runtime/motion.js';
const RW = 810, RH = 1440;
let T = null;
function build() {
  const div = document.createElement('div');
  const stage = { W: RW, H: RH, glContainer: div, onResize() {} };
  const t = createThreeStage(stage, { alpha: true, fov: 50, exposure: 1.1, hemiIntensity: 0.2 });
  const U = { uWave: { value: 1e3 }, uMoon: { value: new THREE.Color(0x7fd4ff) }, uFog: { value: new THREE.Color(0x0e2a5c) }, uFogK: { value: 0.011 }, uL: { value: new THREE.Vector3(0, 0.55, -1).normalize() }, uT: { value: 0 }, uRim: { value: 1 } };
  const mat = new THREE.ShaderMaterial({ uniforms: U,
    vertexShader: `attribute float seed; varying vec3 vW; varying vec3 vN; varying float vS; varying float vD; varying float vTop;
      void main(){ vec4 w = instanceMatrix*vec4(position,1.); w = modelMatrix*w; vW=w.xyz; vN=normalize(mat3(modelMatrix)*normal); vS=seed; vTop=position.y; vec4 mv=viewMatrix*w; vD=-mv.z; gl_Position=projectionMatrix*mv; }`,
    fragmentShader: `uniform float uWave,uFogK,uT,uRim; uniform vec3 uMoon,uFog,uL; varying vec3 vW; varying vec3 vN; varying float vS; varying float vD; varying float vTop;
      float h(vec3 p){ p=fract(p*.3183099+.1); p*=17.; return fract(p.x*p.y*p.z*(p.x+p.y+p.z)); }
      void main(){ vec3 n=normalize(vN); float li=max(dot(n,uL),0.); vec3 base=vec3(.012,.018,.045)*(1.+vS);
        vec3 col=base+uMoon*li*.34*uRim; col+=uMoon*.05*max(n.y,0.)*uRim;
        if(abs(n.y)<.5){ float a=abs(n.x)>.5?vW.z:vW.x; vec2 g=vec2(a*1.35,vW.y*1.05); vec2 id=floor(g), f=fract(g);
          float aa=clamp(.05*vD*.06,.01,.3); float w=smoothstep(.2-aa,.2+aa,f.x)*smoothstep(.8+aa,.8-aa,f.x)*smoothstep(.26-aa,.26+aa,f.y)*smoothstep(.74+aa,.74-aa,f.y);
          float r=h(vec3(id,floor(vS*97.)+(abs(n.x)>.5?3.:0.))); float lit=step(.52,r);
          float d=length(vW.xz-vec2(0.,30.)); float on=1.-smoothstep(uWave-3.,uWave+3.,d+r*9.); 
          float fl=on*(1.-on)*4.*step(.5,fract(r*17.+uT*7.));
          vec3 wc=mix(vec3(1.,.66,.28),vec3(.62,.82,1.),step(.86,r)); wc=mix(wc,vec3(1.,.42,.35),step(.975,r));
          col+=wc*w*lit*(on+fl*.6)*(.75+.7*fract(r*31.)); col+=vec3(.03,.05,.09)*w*(1.-lit*on); }
        float edge=smoothstep(.94,1.,vTop); col+=uMoon*edge*.16*uRim;
        float fg=1.-exp(-vD*uFogK); float hz=exp(-max(vW.y,0.)*.03); col=mix(col,uFog*(.35+.5*hz),fg*.86);
        gl_FragColor=vec4(pow(col,vec3(1./2.0)),1.); }` });
  const g = new THREE.BoxGeometry(1, 1, 1); g.translate(0, 0.5, 0);
  const r = createRng(77), list = [];
  for (let i = -13; i <= 13; i++) for (let j = -26; j <= 12; j++) {
    const x = i * 8 + (i > 0 ? 3 : i < 0 ? -3 : 0), z = j * 8; if (i === 0) continue;
    const far = clamp(-z / 200, 0, 1), k = r(), ht = 7 + k * k * 24 + (r() > 0.9 ? 16 : 0) + far * 6 * r(), w = 4.4 + r() * 2, dd = 4.4 + r() * 2;
    list.push([x, z, w, dd, ht, r()]); if (r() > 0.55) list.push([x + (r() - .5), z + (r() - .5), w * .6, dd * .6, ht * (1.15 + r() * .22), r()]); if (r() > .7) list.push([x, z, .22, .22, ht * 1.45, r()]);
  }
  const m = new THREE.InstancedMesh(g, mat, list.length), M = new THREE.Matrix4(), seeds = new Float32Array(list.length);
  list.forEach((b, i) => { M.makeScale(b[2], b[4], b[3]); M.setPosition(b[0], 0, b[1]); m.setMatrixAt(i, M); seeds[i] = b[5]; });
  g.setAttribute('seed', new THREE.InstancedBufferAttribute(seeds, 1)); m.frustumCulled = false; t.scene.add(m);
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(600, 600).rotateX(-Math.PI / 2), new THREE.ShaderMaterial({ uniforms: U, vertexShader: 'varying vec3 vW; varying float vD; void main(){ vW=position; vec4 m=viewMatrix*vec4(position,1.); vD=-m.z; gl_Position=projectionMatrix*m; }',
    fragmentShader: `uniform vec3 uMoon,uFog; uniform float uFogK,uRim,uWave; varying vec3 vW; varying float vD; void main(){ vec3 c=vec3(.014,.022,.05)+uMoon*.05*uRim; float ax=abs(vW.x); float av=1.-smoothstep(5.6,5.9,ax); c+=uMoon*av*.05*uRim*(.6+.4*exp(-ax*ax*.12)*2.);
      float l=smoothstep(.13,.08,ax)*step(.45,fract(vW.z*.16)); c+=vec3(.5,.55,.65)*l*.5; c+=uMoon*.18*(smoothstep(5.55,5.7,ax)-smoothstep(5.85,6.,ax)); float fg=1.-exp(-vD*uFogK); c=mix(c,uFog*.8,fg*.86); gl_FragColor=vec4(sqrt(c),1.); }` })); t.scene.add(ground);
  // cars on the main avenue: warm one way, red the other
  const cars = []; const cg = new THREE.BoxGeometry(.5, .28, 1.2);
  for (let i = 0; i < 90; i++) { const dir = i % 2 ? 1 : -1, c = new THREE.Mesh(cg, new THREE.MeshBasicMaterial({ color: dir > 0 ? 0xffe2b0 : 0xff3424 })); c.userData = { dir, z0: r() * 260, sp: 9 + r() * 5, x: dir * (1.2 + (i % 3) * 1.1) }; t.scene.add(c); cars.push(c); }
  t.scene.fog = null; return { ...t, U, cars };
}
const P = {};
// o: cam [x,y,z], look [x,y,z], fov, roll, wave (lights-out radius), moon/fog colours, light dir, t
export function city(o) {
  T ??= build(); const { U, camera } = T;
  camera.fov = o.fov ?? 50; camera.up.set(Math.sin(o.roll ?? 0), Math.cos(o.roll ?? 0), 0); camera.position.set(...o.cam); camera.lookAt(...o.look); camera.updateProjectionMatrix(); camera.updateMatrixWorld();
  U.uWave.value = o.wave ?? 1e3; U.uMoon.value.set(o.moon ?? '#7fd4ff'); U.uFog.value.set(o.fog ?? '#0e2a5c'); U.uFogK.value = o.fogK ?? 0.011; U.uT.value = o.t ?? 0; U.uRim.value = o.rim ?? 1; U.uL.value.set(...(o.light ?? [0, 0.55, -1])).normalize();
  for (const c of T.cars) { const q = c.userData, z = ((q.z0 + q.dir * q.sp * (o.t ?? 0)) % 260 + 260) % 260 - 200; c.position.set(q.x, .3, z); c.visible = Math.abs(z - 30) < (o.wave ?? 1e3); }
  T.render(); return T.renderer.domElement;
}
export const project = (x, y, z) => { const p = T.project(new THREE.Vector3(x, y, z)); return [p.x * 1080 / RW, p.y * 1920 / RH, p.visible]; };
