/* Nhân vật tranh cử động: một ảnh bán thân, mọi chuyển động là phép kéo giãn trong shader. */
const VS = 'attribute vec2 a;uniform vec4 box;uniform vec2 view;varying vec2 q;uniform vec2 size;uniform float flip;void main(){q=vec2(flip>.5?1.-a.x:a.x,a.y)*size;vec2 s=(box.xy+a*box.zw)/view;gl_Position=vec4(s.x*2.-1.,1.-s.y*2.,0.,1.);}';
const BG = 'precision highp float;varying vec2 q;uniform vec2 size;uniform sampler2D t;void main(){gl_FragColor=vec4(texture2D(t,q/size).rgb,1.);}';
const FS = `precision highp float;varying vec2 q;uniform vec2 size;uniform sampler2D t,m;
uniform vec4 face,eyeA,eyeB,mouth;uniform vec2 neck;uniform vec3 pose;uniform vec4 ex;uniform float roll,breath,hair,sway,shade,brow;
float bump(float x){x=clamp(1.-x*x,0.,1.);return x*x;}
vec2 lid(vec2 p,vec4 e,float b){float u=(p.x-e.x)/e.z;if(abs(u)>1.35)return p;
 float mid=e.y+roll*(p.x-e.x),low=mid+e.w*.72,top=mid-e.w,yb=mid-e.w*2.1;b*=1.-smoothstep(1.02,1.35,abs(u));
 p.x-=ex.x*e.z*.17*bump((p.y-mid)/(e.w*1.3))*bump(u*.95)*(1.-b);
 if(p.y<low&&p.y>yb){float edge=low-(low-top)*(1.-b*.9);p.y=p.y>edge?low-(low-p.y)*(low-top)/(low-edge):yb+(p.y-yb)*(top-yb)/(edge-yb);}
 return p;}
void main(){vec2 p=q;float H=size.y;
 p.x-=sway*pow(clamp((H-p.y)/H,0.,1.),1.4);
 p.y+=breath*smoothstep(H,H*.55,p.y);
 float k=1.-smoothstep(face.y+face.w*.8,neck.y,p.y);
 float a=-pose.z*k,c=cos(a),s=sin(a);vec2 d=p-neck;p=neck+vec2(c*d.x-s*d.y,s*d.x+c*d.y);p.y-=pose.y*.35*k;p.x-=pose.x*.45*k;
 float below=smoothstep(face.y+face.w*.55,face.y+face.w*1.7,p.y),side=smoothstep(face.z*.55,face.z*1.1,abs(p.x-face.x));
 p.x-=hair*below*side*(1.-smoothstep(H*.86,H,p.y));
 vec2 e=(p-face.xy)/(face.zw*1.12);float z=max(0.,1.-dot(e,e));z=z*(2.-z);p.x-=pose.x*z;p.y-=pose.y*z;
 vec2 r=p-mouth.xy;float jaw=ex.z*bump(r.x/(mouth.z*1.25))*smoothstep(0.,mouth.w*.5,r.y)*(1.-smoothstep(mouth.w*.9,mouth.w*2.1,r.y));p.y-=jaw;
 p.y+=brow*bump((p.x-face.x)/(face.z*1.05))*bump((p.y-(eyeA.y+eyeB.y)*.5+eyeA.w*2.6)/(eyeA.w*2.));
 p=lid(p,eyeA,ex.y);p=lid(p,eyeB,ex.y);
 if(p.x<0.||p.y<0.||p.x>size.x||p.y>size.y){gl_FragColor=vec4(0.);return;}
 vec4 col=texture2D(t,p/size);
 vec2 n=(p-mouth.xy)/vec2(mouth.z,mouth.w)*.5+.5;if(n.x>0.&&n.x<1.&&n.y>0.&&n.y<1.){vec4 o=texture2D(m,n);col.rgb=col.rgb*(1.-o.a)+o.rgb*col.a;}
 col.rgb*=shade;gl_FragColor=col;}`;
const lerp = (a, b, k) => a + (b - a) * k, clamp = (x, a, b) => Math.min(b, Math.max(a, x));
const SHAPE = { aa: [0.86, 0.9], O: [0.46, 0.6], U: [0.26, 0.42], E: [0.55, 0.98], I: [0.28, 1.06], PP: [0, 0.9], FF: [0.14, 0.9], CH: [0.3, 0.66], SS: [0.18, 1], DD: [0.3, 0.88], nn: [0.3, 0.88], kk: [0.42, 0.85] };

function drawMouth(g, c, s) {
  const W = 320, H = 240, k = W / (2 * c.mouth[2]);
  g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, W, H); g.translate(W / 2, H / 2); g.rotate(Math.atan(c.roll)); g.scale(k, k);
  const w = c.mw * s.wide, o = s.open * c.mo, rd = clamp((s.wide - 0.45) / 0.4, 0, 1), sm = s.smile * c.mw * 0.16 * rd, up = -o * lerp(0.46, 0.28, rd), dn = o * 0.78;
  const top = () => { g.moveTo(-w, -sm); g.bezierCurveTo(-w * lerp(0.95, 0.55, rd), up + sm * 0.2, -w * 0.25, up + sm * 0.55, 0, up + sm * 0.55); g.bezierCurveTo(w * 0.25, up + sm * 0.55, w * lerp(0.95, 0.55, rd), up + sm * 0.2, w, -sm); };
  const bot = (d) => { g.bezierCurveTo(w * lerp(1.02, 0.78, rd), dn * 0.75 + sm * 0.3 + d, w * 0.42, dn + sm * 0.55 + d, 0, dn + sm * 0.55 + d); g.bezierCurveTo(-w * 0.42, dn + sm * 0.55 + d, -w * lerp(1.02, 0.78, rd), dn * 0.75 + sm * 0.3 + d, -w, -sm); };
  g.lineCap = g.lineJoin = 'round';
  if (c.lip) { // môi
    const f = c.lipH; g.beginPath(); g.moveTo(-w * 0.97, -sm); g.bezierCurveTo(-w * 0.5, up - f * 0.55, -w * 0.22, up - f * 0.95 + sm * 0.5, 0, up - f * 0.6 + sm * 0.5); g.bezierCurveTo(w * 0.22, up - f * 0.95 + sm * 0.5, w * 0.5, up - f * 0.55, w * 0.97, -sm); bot(f * 1.15);
    g.fillStyle = c.lip; g.fill();
    g.globalAlpha = 0.5; g.strokeStyle = '#fff'; g.lineWidth = 2.2; g.beginPath(); g.moveTo(-w * 0.2, dn + sm * 0.55 + f * 0.62); g.lineTo(w * 0.22, dn + sm * 0.55 + f * 0.6); g.stroke(); g.globalAlpha = 1;
  }
  if (o > 1.2) {
    g.save(); g.beginPath(); top(); bot(0); g.fillStyle = '#6d2320'; g.fill(); g.clip();
    g.fillStyle = '#e07f78'; g.beginPath(); g.ellipse(0, dn + sm * 0.55 + o * 0.12, w * 0.62, o * 0.42, 0, 0, 7); g.fill();
    g.fillStyle = '#fffaf4'; g.beginPath(); g.moveTo(-w, -sm - 9); g.lineTo(w, -sm - 9); g.lineTo(w * 0.86, up + sm * 0.4 + o * 0.16); g.quadraticCurveTo(0, up + sm * 0.55 + Math.min(o * 0.36, 11), -w * 0.86, up + sm * 0.4 + o * 0.16); g.fill(); g.restore();
    g.strokeStyle = c.line; g.lineWidth = 1.6; g.beginPath(); g.moveTo(-w, -sm); bot2(); g.stroke();
  }
  function bot2() { g.moveTo(w, -sm); bot(0); }
  g.strokeStyle = c.line; g.lineWidth = 2.6; g.beginPath(); top(); g.stroke();
  g.globalAlpha = rd; g.lineWidth = 3.4; g.beginPath(); g.moveTo(-w - 2, -sm - 2); g.lineTo(-w + 2.5, -sm + 1); g.moveTo(w + 2, -sm - 2); g.lineTo(w - 2.5, -sm + 1); g.stroke();
  g.globalAlpha = 1; g.strokeStyle = c.under; g.lineWidth = 3; g.beginPath(); const uy = dn + sm * 0.55 + (c.lip ? c.lipH * 1.75 : 15); g.moveTo(-w * 0.26, uy); g.quadraticCurveTo(0, uy + 2.5, w * 0.26, uy); g.stroke();
}

const SMILE = { open: 0, wide: 1, smile: 0.8 };

export class Toon {
  constructor(canvas) {
    this.cv = canvas; const opt = { antialias: false, alpha: false }, two = canvas.getContext('webgl2', opt), gl = this.gl = two || canvas.getContext('webgl', opt); this.mip = !!two; if (!gl) throw new Error('webgl');
    const prog = (f) => {
      const p = gl.createProgram();
      [[gl.VERTEX_SHADER, VS], [gl.FRAGMENT_SHADER, f]].forEach(([k, src]) => { const s = gl.createShader(k); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s)); gl.attachShader(p, s); });
      gl.bindAttribLocation(p, 0, 'a'); gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
      const u = {}; for (let i = 0; i < gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i++) { const n = gl.getActiveUniform(p, i).name; u[n] = gl.getUniformLocation(p, n); } return { p, u };
    };
    this.bgP = prog(BG); this.chP = prog(FS); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
  }
  // Có mipmap (WebGL2) thì nét viền không răng cưa khi khung nhỏ
  tex(src) { const gl = this.gl, t = gl.createTexture(); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, t); this.put(src); [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, this.mip ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]].forEach(([a, b]) => gl.texParameteri(gl.TEXTURE_2D, a, b)); return t; }
  put(src) { const gl = this.gl; gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, src); if (this.mip) gl.generateMipmap(gl.TEXTURE_2D); }
  /* bgs: 1 ảnh nền, hoặc 2 khi gọi điện (chia đôi khung) */
  async load(bgs, people) {
    const img = (u) => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => no(new Error(u)); i.src = u; });
    const [B, P] = await Promise.all([Promise.all(bgs.map(img)), Promise.all(people.map((c) => img(c.url)))]);
    this.bgs = B.map((b) => ({ t: this.tex(b), w: b.naturalWidth, h: b.naturalHeight }));
    this.people = people.map((c, i) => {
      const m = P[i], cv = document.createElement('canvas'); cv.width = 320; cv.height = 240;
      return { ...c, mouth: [...c.mouth, c.mw * 1.75], w: m.naturalWidth, h: m.naturalHeight, t: this.tex(m), mc: cv, mg: cv.getContext('2d'), mt: this.tex(cv), key: '', s: { ...SMILE, yaw: 0, pitch: 0, roll: 0, brow: 0, gaze: 0, e: 0, blink: 0 }, seed: i * 3.7 + 1, next: 1.2 + i * 1.4, nodT: -9 };
    });
  }
  /* Chỗ đứng: chia đều bề ngang, vai được phép tràn mép khung */
  place(a) {
    const n = this.people.length, k = { 1: 0.86, 2: 1.34, 3: 1.75, 4: 2.05 }[n] || 2.2, big = { 1: 0.88, 2: 0.88, 3: 0.82, 4: 0.78 }[n] || 0.74;
    const s = Math.min(big, (a / n) * k), gap = Math.min(a / n, s * 0.95);
    return this.people.map((c, i) => ({ x: a / 2 + (i - (n - 1) / 2) * gap, h: s * (c.size || 1) }));
  }
  /* who: những người đang nói; vis: khẩu hình; loud: độ to 0..1 */
  step(dt, clock, { who = [], vis = null, loud = 0 }) {
    const f = (v) => 1 - Math.exp(-v * dt);
    this.people.forEach((c, i) => {
      const s = c.s, on = who.includes(i), dir = c.side * (c.flip ? -1 : 1), base = c.turn ? 0.45 : 1; let o = 0, w = 1;
      if (on && vis) { let sum = 0; o = w = 0; for (const [n, v] of Object.entries(vis)) { const q = SHAPE[n.replace('viseme_', '')]; if (q) { o += q[0] * v; w += q[1] * v; sum += v; } } if (sum) { w /= sum; o = o / sum * (0.42 + loud * 0.72); } else { o = 0; w = 1; } }
      s.open = lerp(s.open, clamp(o, 0, 1), f(26)); s.wide = lerp(s.wide, w, f(20)); s.smile = lerp(s.smile, on ? 0.5 : 0.8, f(4)); s.e = lerp(s.e, on ? 0.4 + loud * 0.6 : 0, f(on ? 7 : 3));
      const n = (a, b) => Math.sin(clock * a + c.seed) * 0.6 + Math.sin(clock * b + c.seed * 2.1) * 0.4;
      s.yaw = lerp(s.yaw, dir * base * (on ? 15 : 19) + n(0.7, 1.9) * (4 + s.e * 9), f(5));
      const q = (clock - c.nodT) / 0.85, nod = q > 0 && q < 1 ? Math.max(0, Math.sin(q * Math.PI * 2)) * 9 : 0;
      s.pitch = lerp(s.pitch, n(0.9, 2.3) * (2 + s.e * 6) + nod + (on ? loud * 5 : 0), f(9));
      s.roll = lerp(s.roll, dir * (on ? 0.012 : 0.03) + n(0.5, 1.4) * (0.012 + s.e * 0.03), f(4));
      s.brow = lerp(s.brow, on ? loud * 9 : 1, f(7)); s.gaze = lerp(s.gaze, dir * base * 0.75, f(5));
      if (clock > c.next + 0.2) c.next = clock + 1.6 + (Math.sin(clock * 91.7 + c.seed) + 1) * 1.6;
      const b = clamp(1 - Math.abs((clock - c.next - 0.09) / 0.09), 0, 1); s.blink = b * b * (3 - 2 * b);
    });
    this.draw(clock);
  }
  draw(clock) {
    const gl = this.gl, W = this.cv.width, H = this.cv.height, a = W / H; gl.viewport(0, 0, W, H);
    gl.useProgram(this.bgP.p); let u = this.bgP.u; const n = this.bgs.length; gl.activeTexture(gl.TEXTURE0);
    if (n > 1) { gl.disable(gl.SCISSOR_TEST); gl.clearColor(1, 1, 1, 1); gl.clear(gl.COLOR_BUFFER_BIT); }
    this.bgs.forEach((b, i) => {
      const x0 = (a / n) * i, vw = a / n, r = b.w / b.h, bw = Math.max(vw, r), bh = bw / r, line = n > 1 ? Math.max(2, Math.round(H * 0.006)) : 0;
      if (n > 1) { gl.enable(gl.SCISSOR_TEST); gl.scissor(Math.round((W / n) * i) + (i ? line : 0), 0, Math.round(W / n) - line, H); }
      gl.uniform2f(u.view, a, 1); gl.uniform1f(u.flip, 0); gl.uniform4f(u.box, x0 + vw / 2 - bw / 2, (1 - bh) * 0.62, bw, bh); gl.uniform2f(u.size, 1, 1); gl.bindTexture(gl.TEXTURE_2D, b.t); gl.uniform1i(u.t, 0); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    });
    gl.disable(gl.SCISSOR_TEST); gl.useProgram(this.chP.p); u = this.chP.u; const at = this.place(a), N = this.people.length;
    // Người ở giữa đứng lùi ra sau
    const order = this.people.map((_, i) => i).sort((i, j) => Math.abs(i - (N - 1) / 2) - Math.abs(j - (N - 1) / 2));
    order.forEach((i) => {
      const c = this.people[i], s = c.s, h = at[i].h, w = h * c.w / c.h, br = Math.sin(clock * 1.7 + c.seed), x0 = (W / N) * i;
      const key = `${s.open.toFixed(2)}|${s.wide.toFixed(2)}|${s.smile.toFixed(2)}`;
      gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, c.mt); if (key !== c.key) { c.key = key; drawMouth(c.mg, c, s); this.put(c.mc); }
      gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, c.t); gl.uniform1i(u.t, 0); gl.uniform1i(u.m, 1);
      if (n > 1) { const line = Math.max(2, Math.round(H * 0.006)); gl.enable(gl.SCISSOR_TEST); gl.scissor(Math.round(x0) + (i ? line : 0), 0, Math.round(W / N) - line, H); }
      gl.uniform2f(u.view, a, 1); gl.uniform1f(u.flip, c.flip ? 1 : 0); gl.uniform4f(u.box, at[i].x - w / 2, 1.012 - h, w, h); gl.uniform2f(u.size, c.w, c.h);
      gl.uniform4f(u.face, ...c.face); gl.uniform4f(u.eyeA, ...c.eyes[0]); gl.uniform4f(u.eyeB, ...c.eyes[1]); gl.uniform4f(u.mouth, c.mouth[0], c.mouth[1], c.mouth[2], c.mouth[2] * 0.75); gl.uniform2f(u.neck, ...c.neck);
      gl.uniform3f(u.pose, s.yaw, s.pitch, s.roll); gl.uniform4f(u.ex, s.gaze, s.blink, s.open * c.mo * 0.32, 0); gl.uniform1f(u.roll, c.roll); gl.uniform1f(u.breath, 3 + br * 3.4);
      gl.uniform1f(u.hair, c.hair * (Math.sin(clock * 1.25 + c.seed) + s.yaw * 0.08)); gl.uniform1f(u.sway, Math.sin(clock * 0.8 + c.seed) * 7 + c.side * (c.flip ? -1 : 1) * s.e * 10); gl.uniform1f(u.shade, 1); gl.uniform1f(u.brow, s.brow);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    });
    gl.disable(gl.SCISSOR_TEST);
  }
  destroy() { const x = this.gl.getExtension('WEBGL_lose_context'); if (x) x.loseContext(); }
}
