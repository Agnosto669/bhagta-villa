/* ---------------------------------------------------------------------------
 * Liquid Glass - vanilla JS port of the Liquid Glass Button effect
 * Snell's-law displacement map refracts whatever sits behind the element
 * through an SVG filter used as backdrop-filter. Chromium refracts; other
 * browsers fall back to frosted glassmorphism.
 * ------------------------------------------------------------------------- */

(function () {
  const RENDER_SCALE = 0.4;

  const VERT = `attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}`;

  const FRAG = `
precision highp float;
uniform vec2 uRes;
uniform float uTime;

float hash(vec2 p){ p = fract(p * vec2(234.34, 435.345)); p += dot(p, p + 34.23); return fract(p.x * p.y); }
float noise(vec2 p){
  vec2 i = floor(p), f = fract(p), u = f * f * (3. - 2. * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), u.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), u.x), u.y);
}
float fbm(vec2 p){
  float v = 0., a = .5;
  for (int i = 0; i < 5; i++) { v += a * noise(p); p = p * 2.03 + vec2(1.7, 9.2); a *= .5; }
  return v;
}

float embers(vec2 p, float t){
  float acc = 0.;
  for (int l = 0; l < 3; l++) {
    float fl = float(l);
    float density = 5. + fl * 4.;
    vec2 g = p * density;
    g.y -= t * (.9 + fl * .45);
    g.x += sin(g.y * .45 + fl * 2.1 + t * .3) * .55;
    vec2 id = floor(g), f = fract(g) - .5;
    float r = hash(id + fl * 13.7);
    if (r < .62) continue;
    vec2 o = (vec2(hash(id + 3.1), hash(id + 7.7)) - .5) * .6;
    float d = length(f - o) / density;
    float twinkle = .55 + .45 * sin(t * (3. + r * 5.) + r * 50.);
    float size = .0016 + .0018 * hash(id + 9.3);
    acc += smoothstep(size * 2.6, 0., d) * twinkle * (1.2 - fl * .25);
  }
  return acc;
}

void main(){
  vec2 uv = gl_FragCoord.xy / uRes;
  float ar = uRes.x / uRes.y;
  vec2 p = vec2((uv.x - .5) * max(ar, 1.), uv.y);
  float t = uTime * .35;

  vec2 w = vec2(fbm(p * 1.7 + vec2(0., -t * .28)), fbm(p * 1.7 + vec2(4.1, -t * .24)));
  float n = fbm(vec2(p.x * 2.4, p.y * 1.5) + w * 2. + vec2(0., -t * .85));

  float height = uv.y * 1.5 + abs(uv.x - .5) * .5;
  float flame = clamp(n * 1.5 - height + .1, 0., 1.);

  vec3 col = mix(vec3(.06, .03, .02), vec3(.02, .01, .008), uv.y);
  vec3 fire = vec3(.5, .12, .06) * smoothstep(.0, .05, flame);
  fire = mix(fire, vec3(.9, .2, .07), smoothstep(.06, .16, flame));
  fire = mix(fire, vec3(1., .45, .12), smoothstep(.18, .3, flame));
  fire = mix(fire, vec3(1., .75, .3), smoothstep(.34, .48, flame));
  fire = mix(fire, vec3(1., .9, .7), smoothstep(.62, .85, flame));
  col += fire * (.35 + .4 * smoothstep(.0, .5, flame));

  float bloom = fbm(p * .7 + vec2(t * .03, -t * .05));
  col += vec3(.6, .2, .1) * bloom * bloom * smoothstep(1.1, .2, uv.y) * .5;

  float e = embers(p, t) * smoothstep(1.05, .1, uv.y);
  col += mix(vec3(1., .55, .2), vec3(.5, .8, 1.), step(.62, fbm(p * 3. + 11.))) * e;

  col += (hash(gl_FragCoord.xy + fract(t)) - .5) / 255.;
  gl_FragColor = vec4(col, 1.);
}`;

  /* ---------------- Liquid Glass core ---------------- */

  function sdRoundedBox(px, py, halfW, halfH, r) {
    const qx = Math.abs(px) - halfW + r;
    const qy = Math.abs(py) - halfH + r;
    const outside = Math.hypot(Math.max(qx, 0), Math.max(qy, 0));
    const inside = Math.min(Math.max(qx, qy), 0);
    return inside + outside - r;
  }

  function bendFromDepth(x) {
    const u = 1 - Math.min(1, Math.max(0, x));
    const denom = (1 - u ** 4) ** 0.75;
    if (denom < 1e-6) return 0;
    const thetaI = Math.atan(Math.min(u ** 3 / denom, 8));
    const sinT = Math.sin(thetaI) / 1.5;
    if (sinT >= 1) return Math.sin(thetaI);
    return Math.sin(thetaI - Math.asin(sinT));
  }

  function buildPhiTable(bevelPx) {
    const n = Math.max(1, Math.ceil(bevelPx));
    const phi = new Float32Array(n + 1);
    for (let d = 1; d <= n; d++) phi[d] = phi[d - 1] + bendFromDepth(d / n);
    return phi;
  }

  function samplePhi(phi, depth) {
    const max = phi.length - 1;
    if (depth <= 0) return phi[0];
    if (depth >= max) return phi[max];
    const i = Math.floor(depth);
    const f = depth - i;
    return phi[i] * (1 - f) + phi[i + 1] * f;
  }

  function computeDisplacementData(opts) {
    const dpr = opts.dpr ?? 1;
    const gain = opts.gain ?? 1.35;
    const light = opts.light ?? { x: -0.55, y: -0.85 };
    const lightLen = Math.hypot(light.x, light.y) || 1;
    const lx = light.x / lightLen;
    const ly = light.y / lightLen;

    const W = Math.max(1, Math.round(opts.width * dpr));
    const H = Math.max(1, Math.round(opts.height * dpr));
    const halfW = W / 2;
    const halfH = H / 2;
    const r = Math.min(opts.radius * dpr, halfW, halfH);
    const bevel = Math.max(1, opts.bevelDepth * dpr);
    const phi = buildPhiTable(bevel);

    const field = new Float32Array(W * H);
    for (let y = 0; y < H; y++) {
      const py = y - halfH + 0.5;
      for (let x = 0; x < W; x++) {
        const d = sdRoundedBox(x - halfW + 0.5, py, halfW, halfH, r);
        field[y * W + x] = d > 0 ? 0 : samplePhi(phi, Math.min(bevel, -d));
      }
    }

    const data = new Uint8ClampedArray(W * H * 4);
    for (let y = 0; y < H; y++) {
      const py = y - halfH + 0.5;
      for (let x = 0; x < W; x++) {
        const px = x - halfW + 0.5;
        const i = (y * W + x) << 2;
        const d = sdRoundedBox(px, py, halfW, halfH, r);

        if (d > 0) {
          data[i] = data[i + 1] = data[i + 2] = 128;
          data[i + 3] = 0;
          continue;
        }

        const x0 = Math.max(0, x - 1);
        const x1 = Math.min(W - 1, x + 1);
        const y0 = Math.max(0, y - 1);
        const y1 = Math.min(H - 1, y + 1);
        const dPhiX = (field[y * W + x1] - field[y * W + x0]) / (x1 - x0 || 1);
        const dPhiY = (field[y1 * W + x] - field[y0 * W + x]) / (y1 - y0 || 1);

        const dx = Math.max(-1, Math.min(1, dPhiX * gain));
        const dy = Math.max(-1, Math.min(1, dPhiY * gain));

        let specular = 0;
        if (d >= -bevel) {
          const gx =
            sdRoundedBox(px + 1, py, halfW, halfH, r) -
            sdRoundedBox(px - 1, py, halfW, halfH, r);
          const gy =
            sdRoundedBox(px, py + 1, halfW, halfH, r) -
            sdRoundedBox(px, py - 1, halfW, halfH, r);
          const len = Math.hypot(gx, gy) || 1;
          const dot = (gx / len) * lx + (gy / len) * ly;
          const rim = 1 - Math.min(1, -d / bevel);
          specular = (Math.max(0, dot) + Math.max(0, -dot) * 0.35) * rim;
        }

        data[i] = 128 + dx * 127;
        data[i + 1] = 128 + dy * 127;
        data[i + 2] = Math.round(specular * 255);
        data[i + 3] = 255;
      }
    }

    return { data, width: W, height: H };
  }

  async function generateDisplacementBlobUrl(opts) {
    const { data, width, height } = computeDisplacementData(opts);
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('2d context unavailable');
    ctx.putImageData(new ImageData(data, width, height), 0, 0);
    const blob = await new Promise((resolve) => canvas.toBlob(resolve, 'image/png'));
    if (!blob) throw new Error('Failed to encode displacement map');
    return URL.createObjectURL(blob);
  }

  function buildFilterSvg({ id, mapUrl, width, height, scale, aberration, frost }) {
    const pad = Math.ceil(scale + aberration + 4);
    const px = (pad / Math.max(1, width)) * 100;
    const py = (pad / Math.max(1, height)) * 100;
    const region = `x="${-px.toFixed(3)}%" y="${-py.toFixed(3)}%" width="${(100 + 2 * px).toFixed(3)}%" height="${(100 + 2 * py).toFixed(3)}%"`;

    const map = `<feImage href="${mapUrl}" xlink:href="${mapUrl}" x="0" y="0" width="${width}" height="${height}" result="map" preserveAspectRatio="none"/>`;
    const displace = (s, result) =>
      `<feDisplacementMap in="SourceGraphic" in2="map" scale="${s}" xChannelSelector="R" yChannelSelector="G" result="${result}"/>`;

    const body =
      aberration <= 0
        ? `${displace(scale, 'rgb')}`
        : `${displace(scale + aberration, 'dispR')}
  <feColorMatrix in="dispR" type="matrix" values="1 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 1 0" result="red"/>
  ${displace(scale, 'dispG')}
  <feColorMatrix in="dispG" type="matrix" values="0 0 0 0 0  0 1 0 0 0  0 0 0 0 0  0 0 0 1 0" result="green"/>
  ${displace(Math.max(0, scale - aberration), 'dispB')}
  <feColorMatrix in="dispB" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 1 0 0  0 0 0 1 0" result="blue"/>
  <feBlend in="red" in2="green" mode="screen" result="rg"/>
  <feBlend in="rg" in2="blue" mode="screen" result="rgb"/>`;

    return `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="0" height="0" aria-hidden="true" style="position:absolute;width:0;height:0;overflow:hidden"><filter id="${id}" color-interpolation-filters="sRGB" ${region}>
  ${map}
  ${body}
  <feGaussianBlur in="rgb" stdDeviation="${frost}"/>
</filter></svg>`;
  }

  /* ---------------- Fire canvas (WebGL) ---------------- */

  function createFireCanvas(container) {
    const canvas = document.createElement('canvas');
    canvas.className = 'fire-canvas';
    canvas.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;z-index:1;pointer-events:none;';
    container.appendChild(canvas);

    const gl = canvas.getContext('webgl', { antialias: false, alpha: false, depth: false });
    if (!canvas || !gl) return;

    const shader = (type, src) => {
      const s = gl.createShader(type);
      gl.shaderSource(s, src);
      gl.compileShader(s);
      return s;
    };
    const program = gl.createProgram();
    gl.attachShader(program, shader(gl.VERTEX_SHADER, VERT));
    gl.attachShader(program, shader(gl.FRAGMENT_SHADER, FRAG));
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return;
    gl.useProgram(program);

    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    const uRes = gl.getUniformLocation(program, 'uRes');
    const uTime = gl.getUniformLocation(program, 'uTime');

    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
    const start = performance.now();
    let time = 12;
    let raf = 0;

    const draw = () => {
      gl.uniform2f(uRes, canvas.width, canvas.height);
      gl.uniform1f(uTime, time);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    };
    let last = 0;
    const loop = (now) => {
      raf = requestAnimationFrame(loop);
      if (now - last < 1000 / 24 - 2) return;
      last = now;
      time = 12 + (now - start) / 1000;
      draw();
    };
    const play = () => {
      cancelAnimationFrame(raf);
      if (reduce.matches) draw();
      else raf = requestAnimationFrame(loop);
    };

    const ro = new ResizeObserver(() => {
      const s = Math.min(window.devicePixelRatio || 1, 2) * RENDER_SCALE;
      canvas.width = Math.max(1, Math.round(canvas.clientWidth * s));
      canvas.height = Math.max(1, Math.round(canvas.clientHeight * s));
      gl.viewport(0, 0, canvas.width, canvas.height);
      draw();
    });
    ro.observe(canvas);
    reduce.addEventListener('change', play);
    play();

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      reduce.removeEventListener('change', play);
    };
  }

  /* ---------------- Liquid Glass element factory ---------------- */

  let liquidGlassCounter = 0;

  function makeLiquidGlass(el, opts = {}) {
    const {
      radius = 32,
      bevelDepth = 56,
      scale = 72,
      aberration = 16,
      frost = 0.4,
      tint = 0.1,
      shadow = '0 30px 80px rgb(0 0 0 / 0.4), inset 0 1px 0 rgb(255 255 255 / 0.6), inset 0 -1px 0 rgb(255 255 255 / 0.15)',
      advanced = true,
    } = opts;

    const id = `lg-${++liquidGlassCounter}`;
    el.style.position = 'relative';
    el.style.overflow = 'hidden';
    el.style.borderRadius = radius + 'px';
    el.style.webkitBackdropFilter = 'blur(0.5px) saturate(1.85) brightness(1.02)';
    el.style.backdropFilter = 'blur(0.5px) saturate(1.85) brightness(1.02)';
    el.style.boxShadow = shadow;
    el.style.transition = 'box-shadow 0.3s ease';

    const supportUrl =
      typeof CSS !== 'undefined' &&
      CSS.supports &&
      (CSS.supports('backdrop-filter', 'url(#x)') ||
        CSS.supports('-webkit-backdrop-filter', 'url(#x)'));

    let rootRef = el;
    let blobUrl = null;
    let filterSvgEl = null;
    let filterId = null;
    let size = { w: 0, h: 0 };
    let pending = supportUrl && advanced ? 'pending' : 'simple';

    const ro = new ResizeObserver(([entry]) => {
      if (!entry) return;
      const box = entry.borderBoxSize?.[0];
      const w = Math.max(1, Math.round(box?.inlineSize ?? entry.contentRect.width));
      const h = Math.max(1, Math.round(box?.blockSize ?? entry.contentRect.height));
      if (w === size.w && h === size.h) return;
      size = { w, h };
      rebuild();
    });
    ro.observe(el);

    const setBackdrop = (svg) => {
      if (blobUrl) {
        URL.revokeObjectURL(blobUrl);
        blobUrl = null;
      }
      if (filterSvgEl) {
        filterSvgEl.remove();
        filterSvgEl = null;
      }
      filterId = null;
      if (!svg) {
        el.style.webkitBackdropFilter = 'blur(10px) saturate(1.6) brightness(1.04)';
        el.style.backdropFilter = 'blur(10px) saturate(1.6) brightness(1.04)';
        el.style.backgroundColor = `rgba(255 255 255 / ${tint})`;
        return;
      }
      const parser = new DOMParser();
      const doc = parser.parseFromString(svg, 'image/svg+xml');
      const filterEl = doc.querySelector('filter');
      if (!filterEl) return;
      filterEl.setAttribute('id', `lg-${id}`);
      filterId = `lg-${id}`;
      filterSvgEl = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
      filterSvgEl.setAttribute('aria-hidden', 'true');
      filterSvgEl.setAttribute('width', '0');
      filterSvgEl.setAttribute('height', '0');
      filterSvgEl.style.cssText = 'position:absolute;width:0;height:0;overflow:hidden;';
      filterSvgEl.innerHTML = filterEl.outerHTML;
      document.body.appendChild(filterSvgEl);
      el.style.webkitBackdropFilter = `url(#${filterId}) blur(0.5px) saturate(1.85) brightness(1.02)`;
      el.style.backdropFilter = `url(#${filterId}) blur(0.5px) saturate(1.85) brightness(1.02)`;
      el.style.backgroundColor = '';
    };

    async function rebuild() {
      if (pending !== 'pending' || size.w <= 1 || size.h <= 1) return;
      try {
        const mapUrl = await generateDisplacementBlobUrl({
          width: size.w,
          height: size.h,
          radius: Math.min(radius, size.w / 2, size.h / 2),
          bevelDepth: Math.min(bevelDepth, Math.min(size.w, size.h) / 2),
          dpr: Math.min(window.devicePixelRatio || 1, 2),
        });
        await new Promise((resolve) => {
          const img = new Image();
          img.onload = img.onerror = () => resolve();
          img.src = mapUrl;
        });
        URL.revokeObjectURL(mapUrl);

        const filterSvg = buildFilterSvg({
          id: `lg-${id}-${size.w}x${size.h}`,
          mapUrl, // placeholder; replaced below
          width: size.w,
          height: size.h,
          scale,
          aberration,
          frost,
        });
        // We need a real map blob URL for feImage. Re-generate and embed.
        const mapUrl2 = await generateDisplacementBlobUrl({
          width: size.w,
          height: size.h,
          radius: Math.min(radius, size.w / 2, size.h / 2),
          bevelDepth: Math.min(bevelDepth, Math.min(size.w, size.h) / 2),
          dpr: Math.min(window.devicePixelRatio || 1, 2),
        });
        const finalSvg = filterSvg.replace(/href="[^"]*"/, `href="${mapUrl2}"`).replace(/xlink:href="[^"]*"/, `xlink:href="${mapUrl2}"`);
        const parser = new DOMParser();
        const doc = parser.parseFromString(finalSvg, 'image/svg+xml');
        const filterEl = doc.querySelector('filter');
        const fid = `lg-${id}-${Date.now().toString(36)}`;
        filterEl.setAttribute('id', fid);
        if (filterSvgEl) filterSvgEl.remove();
        filterSvgEl = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
        filterSvgEl.setAttribute('aria-hidden', 'true');
        filterSvgEl.setAttribute('width', '0');
        filterSvgEl.setAttribute('height', '0');
        filterSvgEl.style.cssText = 'position:absolute;width:0;height:0;overflow:hidden;';
        filterSvgEl.innerHTML = filterEl.outerHTML;
        document.body.appendChild(filterSvgEl);

        filterId = fid;
        el.style.webkitBackdropFilter = `url(#${fid}) blur(0.5px) saturate(1.85) brightness(1.02)`;
        el.style.backdropFilter = `url(#${fid}) blur(0.5px) saturate(1.85) brightness(1.02)`;
        el.style.backgroundColor = '';
      } catch (err) {
        console.warn('Liquid glass failed, falling back to frosted glass', err);
        el.style.webkitBackdropFilter = 'blur(16px) saturate(1.8) brightness(1.05)';
        el.style.backdropFilter = 'blur(16px) saturate(1.8) brightness(1.05)';
        el.style.background = 'linear-gradient(135deg, rgba(255,255,255,0.58), rgba(255,255,255,0.24))';
        el.style.border = '1px solid rgba(255,255,255,0.55)';
        el.style.boxShadow = 'inset 0 1px 0 rgba(255,255,255,0.5)';
      }
    }

    if (pending === 'simple') setBackdrop(null);
    else rebuild();

    return {
      destroy() {
        ro.disconnect();
        if (blobUrl) URL.revokeObjectURL(blobUrl);
        if (filterSvgEl) filterSvgEl.remove();
      },
    };
  }

  /* ---------------- Public API ---------------- */

  window.LiquidGlass = {
    make: makeLiquidGlass,
    createFireCanvas,
  };
})();
