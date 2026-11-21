/* The planet behind the page.
   A holographic wireframe globe: a cyan grid of latitudes and longitudes with bright nodes where they cross,
   coastlines traced in glowing gold, the far side seen faintly through the near one, a blue rim and an ember
   atmosphere on the limb. One WebGL shader draws it all, no library.
   Everything is driven by the scroll alone, with a short soft settle; no frame is drawn while the page is still.
   Through the page the planet stays quiet, small and off to the side so the copy leads. Over the last stretch it
   brightens, grows and comes to the middle of the empty finale, slows its turn and lands, and the
   SHERIKKON consulting mark rises there in the same gold light. */

const VS = 'attribute vec2 aP;void main(){gl_Position=vec4(aP,0.0,1.0);}';
const FS = `precision highp float;
uniform vec2 uRes; uniform float uDpr; uniform vec2 uC; uniform float uR;
uniform float uYaw; uniform float uTilt; uniform float uRoll;
uniform float uDim; uniform float uGrid; uniform float uGlow; uniform float uHasTex;
uniform sampler2D uTex;
const float PI = 3.14159265;
vec3 rotX(vec3 p, float a){ float c = cos(a), s = sin(a); return vec3(p.x, c * p.y - s * p.z, s * p.y + c * p.z); }
vec3 rotY(vec3 p, float a){ float c = cos(a), s = sin(a); return vec3(c * p.x + s * p.z, p.y, -s * p.x + c * p.z); }
vec3 rotZ(vec3 p, float a){ float c = cos(a), s = sin(a); return vec3(c * p.x - s * p.y, s * p.x + c * p.y, p.z); }
// the globe's own markings at a point of the unit sphere (view space): undo the roll, then the axis tilt, then the spin
vec3 surface(vec3 n, float px){
  vec3 q = rotY(rotX(rotZ(n, -uRoll), uTilt), uYaw);
  float lat = asin(clamp(q.y, -1.0, 1.0));
  float lon = atan(q.x, q.z);
  vec3 t = uHasTex > 0.5 ? texture2D(uTex, vec2(lon / (2.0 * PI) + 0.5, 0.5 - lat / PI)).rgb : vec3(0.0);
  float stepA = PI / 12.0;                                        // a line every 15 degrees
  float dLat = abs(fract(lat / stepA + 0.5) - 0.5) * stepA;
  float dLon = abs(fract(lon / stepA + 0.5) - 0.5) * stepA * cos(lat);
  float w = px * 1.15;
  float grid = max(1.0 - smoothstep(0.0, w, dLat), (1.0 - smoothstep(0.0, w, dLon)) * smoothstep(0.02, 0.18, cos(lat)));
  float node = (1.0 - smoothstep(0.0, px * 3.2, dLat)) * (1.0 - smoothstep(0.0, px * 3.2, dLon));
  vec3 cyan = vec3(0.30, 0.70, 1.00), ice = vec3(0.80, 0.94, 1.00);
  vec3 gold = vec3(1.00, 0.78, 0.36), ember = vec3(1.00, 0.44, 0.10);
  vec3 col = (cyan * grid * 0.5 + ice * node * 0.95) * uGrid;
  col += gold * t.r * 1.3 + ember * t.g * 0.85 * uGlow;
  col += vec3(0.015, 0.03, 0.05) * t.b;                           // the faintest hint of land
  return col;
}
void main(){
  vec2 frag = vec2(gl_FragCoord.x, uRes.y - gl_FragCoord.y) / uDpr;
  vec2 d = (frag - uC) / uR; d.y = -d.y;
  float r2 = dot(d, d), rr = sqrt(r2);
  float px = 1.0 / uR;                                             // one screen pixel, in sphere radii
  vec3 col = vec3(0.0);
  if (r2 < 1.0) {
    float z = sqrt(1.0 - r2);
    float pxs = px / max(z, 0.12);                                // lines stay a pixel wide even near the limb
    col += surface(vec3(d, z), pxs);                               // the near side
    col += surface(vec3(d, -z), pxs) * 0.2;                        // the far side, through the glass
    float edge = 1.0 - z;
    col += vec3(0.25, 0.60, 1.00) * pow(edge, 2.4) * 0.6 * uGrid;  // the blue rim
    col += vec3(1.00, 0.45, 0.12) * pow(edge, 5.0) * (0.45 + 0.4 * clamp(-d.x * 0.8 + 0.3, 0.0, 1.0)) * uGlow; // embers on the limb
    col *= 1.0 - smoothstep(1.0 - px * 1.5, 1.0, rr);              // a clean, antialiased edge
  }
  // atmosphere beyond the limb: warm on the left, cool on the right
  float out1 = max(rr - 1.0, 0.0);
  float halo = exp(-out1 * 10.0) * smoothstep(1.0 - px * 2.0, 1.0, rr);
  col += (vec3(1.0, 0.42, 0.12) * (0.30 + 0.45 * clamp(-d.x, 0.0, 1.0)) * uGlow + vec3(0.20, 0.50, 1.00) * 0.16 * uGrid) * halo;
  col *= uDim;
  gl_FragColor = vec4(vec3(5.0, 7.0, 11.0) / 255.0 + col, 1.0);
}`;

const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const mix = (a, b, t) => a + (b - a) * t;
const smooth = (p, a, b) => { const t = clamp((p - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const DEG = Math.PI / 180;
const easeIO = t => t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;

export function start({ canvas, env, logo, finale, sections, reduceQuery, narrowQuery, lite }){
  const gl = canvas.getContext('webgl', { antialias: false, alpha: false, depth: false, stencil: false, powerPreference: 'low-power' });
  if (!gl) return null;
  const sh = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s)); return s; };
  const prog = gl.createProgram();
  try {
    gl.attachShader(prog, sh(gl.VERTEX_SHADER, VS));
    gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, FS));
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(prog));
  } catch (e) { console.warn('planet', e); return null; }
  gl.useProgram(prog);
  const buf = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const loc = gl.getAttribLocation(prog, 'aP');
  gl.enableVertexAttribArray(loc);
  gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
  const U = {};
  ['uRes', 'uDpr', 'uC', 'uR', 'uYaw', 'uTilt', 'uRoll', 'uDim', 'uGrid', 'uGlow', 'uHasTex', 'uTex'].forEach(n => { U[n] = gl.getUniformLocation(prog, n); });
  gl.uniform1i(U.uTex, 0);
  gl.uniform1f(U.uHasTex, 0);

  // the coastlines arrive as one small texture; the grid draws before it lands
  const tex = gl.createTexture();
  const img = new Image();
  img.decoding = 'async';
  img.onload = () => {
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, img);
    // no mip levels: the seam where longitude wraps would otherwise pick a blurry level and draw a line
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.REPEAT);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.uniform1f(U.uHasTex, 1);
    draw(shown);
  };
  img.src = new URL('./planet/coast.webp', import.meta.url).href;

  let W = 1, H = 1, dpr = 1, narrow = false;
  function layout(){
    W = innerWidth; H = innerHeight;
    narrow = narrowQuery.matches;
    // phones and weak devices draw fewer pixels; very large screens are capped too
    dpr = Math.min(devicePixelRatio || 1, lite || narrow ? 1.25 : 1.5);
    if (W * H * dpr * dpr > 3.2e6) dpr = Math.sqrt(3.2e6 / (W * H));
    canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
    gl.viewport(0, 0, canvas.width, canvas.height);
    draw(shown);
  }

  const maxScroll = () => Math.max(1, document.documentElement.scrollHeight - innerHeight);
  const progress = () => clamp(scrollY / maxScroll(), 0, 1);
  let shown = progress(), raf = null, last = 0, cache = { logo: -1, veil: -1 };

  // the path across the page: one stop per block. The first screen holds it on the right, then it swings
  // to the other side at each block and back. The site's headings sit on the left, so on the left the planet
  // also drops lower, behind the cards, never under a heading. Between stops it travels on an eased curve.
  function pathAt(y, R){
    const stops = [];
    sections.forEach((el, k) => {
      const r = el.getBoundingClientRect();
      stops.push(k === 0 ? 0 : r.top + scrollY - H * 0.2);
    });
    let k = 0;
    while (k < stops.length - 1 && y >= stops[k + 1]) k++;
    const a = stops[k], b = k < stops.length - 1 ? stops[k + 1] : a;
    const u = b > a ? easeIO(smooth(clamp((y - a) / (b - a), 0, 1), 0.2, 0.9)) : 0;   // rests while a block is read
    const side = i => (i % 2 === 0 ? 1 : -1);          // +1 right, -1 left
    const s = mix(side(k), side(Math.min(k + 1, stops.length - 1)), b > a ? u : 0);
    if (narrow) {
      // on a phone the swing is small, so the planet never leaves the screen
      const reach = Math.max(0, W / 2 - R * 0.9) * 0.7;
      return { x: W / 2 + s * reach, y: H * mix(0.5, 0.42, (s + 1) / 2) };
    }
    // right: level with the section; left: further out and low, behind the cards, clear of the left-hand headings
    return { x: W / 2 + s * W * mix(0.3, 0.26, (s + 1) / 2), y: H * mix(0.8, 0.5, (s + 1) / 2) };
  }

  function draw(p){
    const still = reduceQuery.matches;
    const q = still ? 0.3 : p;
    const y = still ? scrollY : q * maxScroll();
    // the finale: a long stage (with a sticky inner screen). The planet comes to the middle, grows and brightens
    // over the first 60% of it on an ease-in-out curve; the mark rises only once the planet has nearly settled
    const fr = finale ? finale.getBoundingClientRect() : null;
    const fp = fr && fr.height ? clamp((H - fr.top) / fr.height, 0, 1) : smooth(q, 0.85, 1);
    const end = still ? 0 : easeIO(clamp(fp / 0.6, 0, 1));
    const markIn = easeIO(clamp((fp - 0.55) / 0.3, 0, 1));
    // the turn: full pace through the page; across the finale it slows smoothly to a stop (continuous slope, no jolt)
    const f0 = fr && fr.height ? clamp((fr.top + scrollY - H) / maxScroll(), 0, 0.99) : 0.85;
    const t = q < f0 ? q : f0 + (1 - f0) * ((q - f0) / (1 - f0) - Math.pow((q - f0) / (1 - f0), 2) / 2);
    // three turns at three different paces: the spin, an axis tilt swinging between south and north, a slight roll.
    // In the finale tilt and roll settle into one calm pose
    const yaw = 1.2 + t * Math.PI * 2 * 1.1;
    const tilt = mix(10 + 24 * Math.sin(t * Math.PI * 2 * 0.72 + 0.5), 24, end) * DEG;
    const roll = mix(12 * Math.sin(t * Math.PI * 2 * 0.53 + 1.9), 0, end) * DEG;
    // size: modest through the page with a gentle fly-by swell, larger in the finale
    const swell = 1 + 0.06 * Math.sin(q * Math.PI);
    const R0 = narrow ? Math.min(W * 0.38, H * 0.25) : Math.min(W * 0.23, H * 0.34);
    const R1 = narrow ? Math.min(W * 0.46, H * 0.32) : Math.min(W * 0.31, H * 0.39);
    const R = mix(R0 * swell, R1, end);
    // where: along the path, then into the middle of the finale's screen, behind the mark
    const at = pathAt(y, R0);
    const lr = logo ? logo.getBoundingClientRect() : null;
    const ly = lr && lr.height ? clamp(lr.top + lr.height / 2, H * 0.3, H * 0.62) : H * 0.48;
    const cx = mix(at.x, W / 2, end), cy = mix(at.y, ly, end);
    // light: about a third of full through the page, so the copy leads; full in the finale
    const dim = mix(narrow ? 0.26 : 0.32, 1, end);
    gl.uniform2f(U.uRes, canvas.width, canvas.height);
    gl.uniform1f(U.uDpr, dpr);
    gl.uniform2f(U.uC, cx, cy);
    gl.uniform1f(U.uR, R);
    gl.uniform1f(U.uYaw, yaw);
    gl.uniform1f(U.uTilt, tilt);
    gl.uniform1f(U.uRoll, roll);
    gl.uniform1f(U.uDim, dim);
    gl.uniform1f(U.uGrid, mix(0.7, 1, end));
    gl.uniform1f(U.uGlow, mix(0.45, 1, end));          // the orange glow is the first thing to quiet down
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    // the veil that keeps the text column readable lifts for the finale
    const veil = 1 - 0.9 * end;
    if (env && Math.abs(veil - cache.veil) > 0.005) { env.style.setProperty('--veil', veil.toFixed(3)); cache.veil = veil; }
    if (logo) {
      const o = still ? smooth(fp, 0.4, 0.7) : markIn;
      if (Math.abs(o - cache.logo) > 0.004 || (o === 1 && cache.logo !== 1)) {
        logo.style.opacity = o.toFixed(3);
        logo.style.transform = still ? '' : `scale(${(0.94 + 0.06 * o).toFixed(4)})`;
        cache.logo = o;
      }
    }
  }
  // the scroll sets a target; the planet eases to it and stops: no frame runs while the page is still
  function frame(now){
    raf = null;
    const dt = Math.min(64, now - (last || now)); last = now;
    const target = progress();
    shown += (target - shown) * (1 - Math.pow(1 - 0.2, dt / 16.667));
    if (Math.abs(target - shown) < 0.0002) shown = target;
    draw(shown);
    if (shown !== target) raf = requestAnimationFrame(frame); else last = 0;
  }
  function need(){
    if (reduceQuery.matches) { shown = progress(); draw(shown); return; }   // reduced motion: the planet holds still, the mark just shows
    if (raf === null) raf = requestAnimationFrame(frame);
  }
  const onScroll = () => need();
  let rsT = null;
  const onResize = () => { clearTimeout(rsT); rsT = setTimeout(layout, 120); };
  addEventListener('scroll', onScroll, { passive: true });
  addEventListener('resize', onResize);
  const onReduce = () => { shown = progress(); draw(shown); };
  reduceQuery.addEventListener('change', onReduce);
  layout();
  canvas.classList.add('on');
  return {
    refresh: need,
    stop(){ removeEventListener('scroll', onScroll); removeEventListener('resize', onResize); reduceQuery.removeEventListener('change', onReduce); if (raf) cancelAnimationFrame(raf); raf = null; }
  };
}
