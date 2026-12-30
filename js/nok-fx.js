/* Nok: jonli fon (WebGL) va prujina fizikasi */
(function () {
var VERT = 'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}';
var FRAG = [
'precision highp float;',
'uniform sampler2D T,E,N,F;uniform vec2 R,ms,Hd,cur;uniform vec3 rp[4];uniform vec3 col;uniform vec4 C;uniform float t,kind,mixp,vel,bk,ey,glow,dim,lamp;',
'float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}',
'float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}',
'float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<4;i++){s+=a*n(p);p=p*2.03+vec2(17.1,9.2);a*=.5;}return s;}',
'vec3 tx(vec2 u){vec3 c=texture2D(T,u).rgb;return ey>.001?mix(c,texture2D(E,u).rgb,ey):c;}',
/* ikki fazali oqim: tekstura uzilmasdan suzadi */
'vec3 flow(vec2 u,vec2 d,float sp){float a=fract(t*sp),b=fract(t*sp+.5);return mix(tx(u-d*(a-.5)),tx(u-d*(b-.5)),abs(1.-2.*a));}',
/* qanot: rasmdan kesilgan alohida qatlam, yelkasidan buriladi. Uchi ildizdan kechroq harakat qiladi, shuning uchun egiladi */
'vec4 wing(vec2 p,vec2 rt,vec4 b,vec2 at,float L,float ph,float am,float sp){vec2 d=p-rt;float r=length(d);if(r>L*1.22)return vec4(0.);float s=r/L,k=t*sp+ph;',
'float a=am*(.30+.70*s)*(sin(k-s*1.15)+.24*sin(2.*k-s*1.7))*(.62+.38*smoothstep(-.4,.5,sin(t*.37+ph)));float st=1.-.17*(.5+.5*cos(k-s*.8))*s;float cs=cos(a),sn=sin(a);',
'vec2 q=rt+mat2(cs,-sn,sn,cs)*d/st;if(q.x<b.x||q.y<b.y||q.x>b.z||q.y>b.w)return vec4(0.);vec4 w=texture2D(E,(q-b.xy+at)/512.);w.rgb*=1.+.13*sin(k-s)*s;return w;}',
'vec4 over(vec4 a,vec4 b){return b+a*(1.-b.a);}',
/* butun gavda birdek ko'tarilib tushadi: ichki doirada siljish bir xil, yuz egilmaydi */
'float lift(vec2 u,vec2 c,vec2 r){return smoothstep(1.,.62,length((u-c)/r));}',
'float dust(vec2 v,float s,float sp){vec2 g=v*s;g.y+=t*sp;g.x+=sin(t*.3+floor(g.y))*.3;vec2 i=floor(g),f=fract(g)-.5;float r=h(i);vec2 o=vec2(h(i+3.1),h(i+7.7))-.5;float d=length(f-o*.7);return smoothstep(.07*r+.012,.0,d)*(.45+.55*sin(t*(1.+r*2.)+r*40.))*step(.62,r);}',
'void main(){float wa=0.;',
'vec2 v=gl_FragCoord.xy/R;v.y=1.-v.y;vec2 u=C.xy+(v-.5)*C.zw;float asp=R.x/R.y;vec2 q=vec2(v.x*asp,v.y);vec3 c;',
/* sichqoncha izi: ho'l bo'yoq suriladi, bosganda to'lqin tarqaladi */
'vec2 fu=gl_FragCoord.xy/R;vec4 W=texture2D(F,fu);vec2 fl=vec2(W.x,-W.y);float ring=0.;',
'for(int i=0;i<4;i++){if(rp[i].z<2.){vec2 k=(v-rp[i].xy)*vec2(asp,1.);float d=length(k)+1e-4;float g=exp(-pow((d-rp[i].z*.62)/.030,2.))*exp(-rp[i].z*2.3);ring+=g;u-=k/d*g*.030*C.zw;}}',
'u-=fl*(kind<.5||kind>3.5?.070:.028)*C.zw;vec2 u0=u;',
'if(kind<.5){',
' float dp=smoothstep(.20,.50,length(u-.5));u-=ms*(.004+.016*dp);',
' u.y+=.0050*sin(t*.95)*lift(u,vec2(.272,.278),vec2(.115,.175))+.0044*sin(t*.80+2.)*lift(u,vec2(.868,.566),vec2(.125,.170))+.0034*sin(t*1.25+4.)*lift(u,vec2(.700,.252),vec2(.085,.090));',
' vec3 m=texture2D(N,u).rgb;',
/* faqat matolar hilpiraydi */
' u.y+=m.g*.0046*sin(t*2.3-u.x*96.);u.x+=m.g*.0013*sin(t*1.8+u.y*70.);',
' vec2 dr=vec2(.052,-.008)+.050*vec2(n(u*7.+t*.03)-.5,n(u*7.+40.-t*.03)-.5);dr.x*=u.x<.5?1.:-1.;',
' c=flow(u,dr*m.r*(.45+.75*dp),.075);',
' if(abs(vel)>.002){vec3 s=c;float jt=h(gl_FragCoord.xy+fract(t));for(int i=1;i<6;i++)s+=tx(u+vec2(0.,vel*(float(i)-jt)*.0055));c=mix(c,s/6.,min(1.,abs(vel)*4.));}',
/* bosilgan joyda bulut tarqaladi va orqasidagi osmon ochiladi */
' if(W.w>.015){float e=fbm(u*vec2(23.,13.)+vec2(t*.10,-t*.06));float op=smoothstep(.16,.66,W.w*(.50+1.05*e))*m.r;vec2 g=abs(fract(u*vec2(2.7,2.1))*2.-1.);vec3 sk=mix(vec3(.33,.53,.73),vec3(.66,.78,.83),smoothstep(.12,.78,u.y));sk=mix(sk,tx(vec2(.615,.315)+g*vec2(.075,.16)),.45);c=mix(c,sk,op*.96);c+=vec3(1.,.90,.68)*op*(1.-op)*.20;}',
' if(glow>.5){vec2 p=u*vec2(2688.,1512.);vec4 w=vec4(0.);',
'  if(p.x<1060.){if(p.y<640.){w=over(wing(p,vec2(742.,402.),vec4(617.,279.,770.,426.),vec2(2.,169.),165.,0.,.30,3.3),wing(p,vec2(798.,430.),vec4(793.,362.,913.,444.),vec2(2.,320.),122.,.25,-.27,3.3));w=over(w,wing(p,vec2(170.,486.),vec4(3.,366.,198.,521.),vec2(187.,2.),178.,1.,.10,1.15));w=over(w,wing(p,vec2(961.,514.),vec4(953.,472.,1016.,531.),vec2(219.,320.),60.,2.,-.34,8.));}',
'   else if(p.y>1120.)w=wing(p,vec2(750.,1276.),vec4(737.,1204.,856.,1299.),vec2(323.,169.),118.,3.,-.17,1.7);}',
'  else if(p.x>1780.){if(p.y<470.)w=over(wing(p,vec2(1902.,398.),vec4(1883.,321.,1946.,404.),vec2(446.,169.),84.,0.,-.26,6.2),wing(p,vec2(1936.,396.),vec4(1924.,332.,2013.,401.),vec2(126.,320.),92.,.5,-.30,6.2));',
'   else if(p.x>2060.&&p.y>600.&&p.y<1080.)w=over(wing(p,vec2(2360.,846.),vec4(2333.,708.,2514.,871.),vec2(2.,2.),198.,1.2,-.24,2.8),wing(p,vec2(2292.,860.),vec4(2144.,755.,2304.,884.),vec2(159.,169.),170.,1.4,.26,2.8));}',
'  if(w.a>.003){float f=1.-texture2D(N,u).b;c=c*(1.-w.a*f)+w.rgb*f;wa=w.a*f;}}',
/* nurlar */
' vec2 s=vec2((u.x-.385)*1.78,u.y+.10);float a=atan(s.x,s.y);float L=length(s);',
' float ry=n(vec2(a*16.+t*.10,t*.05))*n(vec2(a*37.-t*.13,3.))*1.6+.35*n(vec2(a*80.+t*.2,9.));',
' ry*=smoothstep(1.05,.12,L)*smoothstep(-.35,.02,a)*smoothstep(1.15,.55,a);c+=vec3(1.,.86,.58)*ry*(.50+.16*sin(t*.5));',
' float g=length((u-vec2(.5,.525))*vec2(1.78,1.));c+=vec3(1.,.8,.42)*smoothstep(.42,.0,g)*(.06+.05*sin(t*.8));',
' c+=vec3(1.,.93,.72)*(dust(q+ms*.02,9.,.05)*.7+dust(q*1.02+4.,17.,.09)*.5)*(.5+ry*2.);',
'}else if(kind<1.5){',
' u-=ms*vec2(.012,.006)*(.4+u.y);vec3 b=texture2D(T,u).rgb;float gr=smoothstep(.02,.16,b.g-max(b.b,b.r*.93));',
' float tree=gr*smoothstep(.47,.30,u.y);float gs=gr*smoothstep(.70,1.,u.y);',
' float w=n(vec2(u.x*3.-t*.55,u.y*2.))*1.6-.3;',
' vec2 d=vec2(sin(u.y*60.+u.x*24.+t*2.1),cos(u.x*52.-t*1.7))*.0040*tree*(.5+w)+vec2(sin(t*1.9+u.x*30.+u.y*9.)*.0085*gs*(.4+w),0.);',
' vec2 z=u+d;',
/* bosh: zarba paytida qisiladi */
' vec2 hd=z-Hd;float hw=smoothstep(1.,.2,length(hd/vec2(.105,.13)));z.y-=hw*bk*(.022+hd.y*.12);z.x+=hw*bk*hd.x*.16;',
' float sk=smoothstep(.04,.14,b.b-b.r*.80)*smoothstep(.62,.5,u.y)*(1.-gr);',
' c=mix(tx(z),flow(z,vec2(.020,0.),.09),sk);float cs=smoothstep(.40,.66,fbm(vec2(u.x*2.6-t*.11,u.y*4.5)));c*=1.-.34*cs*smoothstep(.40,.62,u.y);float wv=smoothstep(.62,.80,n(vec2(u.x*4.-t*.75,u.y*7.+t*.1)));c+=vec3(.20,.19,.07)*wv*gs*(1.-cs);',
' float dp=smoothstep(.45,.72,fbm(u*vec2(9.,13.)+vec2(t*.10,sin(t*.4)*.2)));c*=1.+.16*(dp-.35)*smoothstep(.4,.62,u.y);',
' float r=n(vec2((u.x*1.3+u.y*.9)*15.+t*.12,2.));c+=vec3(1.,.88,.55)*r*r*.16*smoothstep(1.,.1,u.y)*smoothstep(.9,.2,u.x);',
' c+=vec3(1.,.95,.7)*dust(q,11.,-.03)*.5*smoothstep(.2,.5,v.y);',
'}else if(kind<2.5){',
' u-=ms*vec2(.016,.008);c=tx(u);float lum=dot(c,vec3(.3,.6,.1));',
' float s=(v.x*asp+v.y*.75);float b=n(vec2(s*5.+t*.05,t*.07))*n(vec2(s*13.-t*.09,5.));b*=smoothstep(1.05,.05,v.y);',
' float hz=fbm(q*2.2+vec2(t*.07,t*.10));c*=.86;c+=vec3(1.,.78,.42)*(b*.62+hz*b*.42);float stm=smoothstep(.46,.80,fbm(vec2(q.x*2.4+sin(t*.2),q.y*2.+t*.24)))*smoothstep(.25,.85,v.y);c=mix(c,vec3(.93,.83,.68),stm*.34);',
' c*=1.+.05*sin(t*7.+sin(t*3.1)*2.)*smoothstep(.25,.0,length((u-vec2(.6,.12))*vec2(1.7,1.)));',
' c+=vec3(1.,.86,.6)*(dust(q,8.,.035)*.9+dust(q+2.,15.,.06)*.6)*(.25+b*2.5);',
'}else if(kind>3.5){',
' vec2 w=vec2(fbm(q*1.5+vec2(t*.05,0.)),fbm(q*1.5+vec2(5.2,-t*.045)));vec2 z=vec2(fbm(q*2.+w*2.2+t*.03),fbm(q*2.+w*2.2+9.-t*.025));',
' vec3 a=texture2D(T,fract(vec2(.5)+(u-.5)*.62)+(z-.5)*.24).rgb;float l=dot(a,vec3(.3,.6,.1));float st=n(vec2(dot(q,vec2(3.,9.))+z.x*14.,z.y*5.));',
' c=col*(.60+.62*l+.20*(z.x-.5)+.08*(st-.5));c=mix(c,vec3(1.,.94,.80),smoothstep(.62,.98,l)*.16);c+=vec3(1.,.9,.66)*dust(q,8.,.05)*.5;',
'}else{',
' u-=ms*vec2(.012,.007);float aw=smoothstep(.36,.10,u.y);vec2 z=u;z.y+=aw*.012*sin(u.x*26.-t*2.6)+aw*.006*sin(u.x*61.+t*3.1);',
' vec3 b=texture2D(T,z).rgb;float sk=smoothstep(.0,.12,b.b-b.r*.92);c=mix(b,flow(z,vec2(.045,.0),.075),sk);',
' float g=length((u-Hd)*vec2(1.72,1.));c+=vec3(1.,.82,.42)*smoothstep(.34,.0,g)*glow*(.42+.10*sin(t*2.));',
' float ry=n(vec2(atan(u.x-Hd.x,u.y-Hd.y)*7.+t*.25,1.));c+=vec3(1.,.85,.5)*ry*ry*glow*.5*smoothstep(.62,.05,g)*smoothstep(.04,.2,g);',
' c+=vec3(1.,.93,.7)*dust(q,10.,.04)*(.35+glow);',
'}',
/* ho'l bo'yoq: surtma, qalin mo'yqalam izi va kursor chirog'i */
'float wk=clamp(W.z,0.,1.);if(wk>.012&&kind<3.5){vec3 s=vec3(0.);for(int i=0;i<7;i++)s+=tx(u0-fl*(float(i)/7.-.2)*(kind<.5?.09:.045)*C.zw);c=mix(c,s/7.,wk*.5*(1.-wa));}',
'vec2 px=vec2(1./160.,1./90.);vec2 gd=vec2(texture2D(F,fu+vec2(px.x,0.)).z-W.z,texture2D(F,fu+vec2(0.,px.y)).z-W.z);vec2 dn=normalize(fl+vec2(1e-4));float br=n(vec2(dot(q,vec2(-dn.y,dn.x))*95.,dot(q,dn)*7.));',
'c+=vec3(1.,.93,.76)*(clamp(dot(gd,vec2(-.75,-.65)),-.2,.28)*.75+(br-.5)*.30*(1.-.75*smoothstep(.0,.3,W.w))*wk*smoothstep(.02,.25,length(fl)))+vec3(1.,.9,.62)*ring*(kind<.5?.16:.30);',
'float cd=length((v-cur)*vec2(asp,1.));c*=1.+lamp*(kind>1.5&&kind<2.5?1.15:.34)*exp(-cd*cd*13.);c+=vec3(1.,.72,.34)*lamp*(kind>1.5&&kind<2.5?.17:.05)*exp(-cd*cd*22.);',
/* moybo'yoq matosi */
'c*=1.+.028*(h(floor(gl_FragCoord.xy*.5))-.5)+.018*sin(gl_FragCoord.x*1.55)*sin(gl_FragCoord.y*1.55);',
'c*=1.-.30*dot(v-.5,v-.5);c*=dim;',
'float al=1.;if(mixp<.999){float f=fbm(q*2.6+vec2(0.,t*.05))*.62+fbm(q*7.)*.16;float e=mixp*1.95-(1.-v.y)*1.02-f+.02;al=smoothstep(0.,.10,e);c=mix(vec3(.985,.93,.80),c,smoothstep(.03,.34,e));}',
'gl_FragColor=vec4(c*al,al);}'
].join('\n');

var FLUID = 'precision highp float;uniform sampler2D P;uniform vec2 m,o,d;uniform float as,dt,pr;void main(){vec2 px=vec2(1./160.,1./90.),v=gl_FragCoord.xy*px;vec4 a=texture2D(P,v);a=texture2D(P,v-a.xy*dt*1.15);vec4 b=(texture2D(P,v+vec2(px.x,0.))+texture2D(P,v-vec2(px.x,0.))+texture2D(P,v+vec2(0.,px.y))+texture2D(P,v-vec2(0.,px.y)))*.25;a.xyz=mix(a.xyz,b.xyz,.16);a.w=mix(a.w,b.w,.10)*exp(-dt*.50);a.xy*=exp(-dt*1.9);a.z*=exp(-dt*1.25);vec2 q=(v-o)*vec2(as,1.),l=(m-o)*vec2(as,1.);float h=clamp(dot(q,l)/max(dot(l,l),1e-6),0.,1.);q-=l*h;float s=length(d),w=exp(-dot(q,q)/.0042);a.xy+=(d-a.xy)*w*min(1.,s*1.6);a.z=max(a.z,w*min(1.,s*1.5));vec2 e=(v-m)*vec2(as,1.);float el=length(e)+1e-4,g=exp(-el*el/.036)*pr;a.xy+=e/el/vec2(as,1.)*smoothstep(.0,.07,el)*g*dt*9.;a.w=min(1.,max(a.w,exp(-el*el/.017)*pr));gl_FragColor=a;}';
/* WebGL2 da textureLod: shoxlangan kodda ham faqat kerakli sahna hisoblanadi */
function es3(src, frag) { return '#version 300 es\n' + (frag ? src.replace('precision highp float;', 'precision highp float;out vec4 oC;\n').replace(/texture2D\(/g, 'tL(').replace(/gl_FragColor/g, 'oC').replace(/(uniform vec2 [^;]+;|uniform float [^;]+;)/, '$1\nvec4 tL(sampler2D s,vec2 u){return textureLod(s,u,0.);}\n') : src.replace('attribute', 'in')); }
function NokGL(cv) {
this.cv = cv; this.ok = false; this.dead = false; this.tex = {}; this.urls = {}; this.wait = []; this.q = 1; this.rip = [];
var me = this, op = { alpha: true, antialias: false, premultipliedAlpha: true, powerPreference: 'high-performance' }, gl = this.gl = cv.getContext('webgl2', op) || cv.getContext('webgl', op);
if (!gl) { this.dead = true; return; }
cv.addEventListener('webglcontextlost', function (e) { e.preventDefault(); me.ok = false; me.dead = true; cv.style.opacity = 0; });
cv.addEventListener('webglcontextrestored', function () { var u = me.urls; me.tex = {}; me.urls = {}; me.wait = []; me.dead = false; cv.style.opacity = ''; me.init(); for (var n in u) me.load(n, u[n][0], u[n][1]); });
this.init();
}
NokGL.prototype.make = function (frag) { var gl = this.gl, two = !!gl.texStorage2D, pr = gl.createProgram(); pr.sh = [[gl.VERTEX_SHADER, VERT], [gl.FRAGMENT_SHADER, frag]].map(function (s, i) { var o = gl.createShader(s[0]); gl.shaderSource(o, two ? es3(s[1], i) : s[1]); gl.compileShader(o); gl.attachShader(pr, o); return o; }); gl.bindAttribLocation(pr, 0, 'p'); gl.linkProgram(pr); return pr; };
NokGL.prototype.good = function (pr) { var gl = this.gl; if (gl.getProgramParameter(pr, gl.LINK_STATUS)) return true; if (!gl.isContextLost()) console.error('Nok fon: ' + pr.sh.map(function (o) { return gl.getShaderInfoLog(o); }).join(' ') + gl.getProgramInfoLog(pr)); return false; };
/* shader fonda yig'iladi: sahifa ochilishida brauzer qotmaydi */
NokGL.prototype.init = function () {
var me = this, gl = this.gl, ext = gl.getExtension('KHR_parallel_shader_compile'), pr = this.make(FRAG), pf = gl.texStorage2D && (gl.getExtension('EXT_color_buffer_float') || gl.getExtension('EXT_color_buffer_half_float')) ? this.make(FLUID) : null;
(function check() { if (me.dead) return; if (ext && !gl.getProgramParameter(pr, ext.COMPLETION_STATUS_KHR)) return setTimeout(check, 24); me.begin(pr, pf); })();
};
NokGL.prototype.begin = function (pr, pf) {
var gl = this.gl; if (!this.good(pr)) { this.dead = true; return; }
gl.useProgram(pr); var b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
var u = this.u = {}; 'T,E,N,F,R,ms,Hd,C,t,kind,mixp,vel,bk,ey,glow,dim,cur,rp,col,lamp'.split(',').forEach(function (n) { u[n] = gl.getUniformLocation(pr, n); });
gl.uniform1i(u.T, 0); gl.uniform1i(u.E, 1); gl.uniform1i(u.N, 2); gl.uniform1i(u.F, 3); this.pr = pr; gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
this.white = this.mk(new Uint8Array([255, 0, 0, 255])); this.zero = this.mk(new Uint8Array([0, 0, 0, 0])); this.fb = null; try { if (pf && this.good(pf)) this.fluid(pf); } catch (e) { this.fb = null; }
this.ok = true; var me = this; this.wait.splice(0).forEach(function (a) { me.tex[a[0]] = { t: me.mk(a[1]), a: a[1].width / a[1].height }; });
};
NokGL.prototype.mk = function (src) { var gl = this.gl, t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); if (src instanceof Uint8Array) gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, src); else gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, src); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); return t; };
NokGL.prototype.load = function (name, url, pre) {
var me = this; if (this.dead || this.tex[name] !== undefined) return; this.tex[name] = null; this.urls[name] = [url, pre];
fetch(url).then(function (r) { if (!r.ok) throw r.status; return r.blob(); }).then(function (b) { return pre ? createImageBitmap(b, { premultiplyAlpha: 'premultiply' }) : createImageBitmap(b); }).then(function (b) { if (me.ok) me.tex[name] = { t: me.mk(b), a: b.width / b.height }; else me.wait.push([name, b]); }).catch(function () { setTimeout(function () { if (me.tex[name] === null) delete me.tex[name]; }, 4000); });
};
NokGL.prototype.ready = function (n) { return !!(this.ok && this.tex[n]); };
NokGL.prototype.size = function (w, h) { var k = Math.min(window.devicePixelRatio || 1, 1.25, 1920 / w) * this.q, W = Math.round(w * k), H = Math.round(h * k); if (this.cv.width !== W || this.cv.height !== H) { this.cv.width = W; this.cv.height = H; } };
/* sichqoncha tezligi maydoni (160x90), ping-pong */
NokGL.prototype.fluid = function (pr) {
var gl = this.gl; this.pf = pr;
var u = this.uf = {}; 'P,m,o,d,as,dt,pr'.split(',').forEach(function (n) { u[n] = gl.getUniformLocation(pr, n); });
this.fb = [0, 1].map(function () { var t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texStorage2D(gl.TEXTURE_2D, 1, gl.RGBA16F, 160, 90); [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]].forEach(function (a) { gl.texParameteri(gl.TEXTURE_2D, a[0], a[1]); }); var f = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); return { t: t, f: f }; });
if (gl.checkFramebufferStatus(gl.FRAMEBUFFER) !== gl.FRAMEBUFFER_COMPLETE) this.fb = null; gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.useProgram(this.pr);
};
/* x, y: 0..1 (y pastga); dt soniyada */
/* press: 0..1, bulutni tarqatish kuchi */
NokGL.prototype.stir = function (x, y, as, dt) {
this.cur = [x, y]; this.rip.forEach(function (r) { r[2] += dt; }); this.rip = this.rip.filter(function (r) { return r[2] < 2; });
var gl = this.gl; if (!this.ok || !this.fb) return; var o = this.old || [x, y], far = Math.hypot(x - o[0], y - o[1]) > .5; if (far) o = [x, y];
var d = [(x - o[0]) / Math.max(dt, .008), -(y - o[1]) / Math.max(dt, .008)], l = Math.hypot(d[0], d[1]); if (l > 1.6) { d[0] *= 1.6 / l; d[1] *= 1.6 / l; }
var u = this.uf, a = this.fb[0], b = this.fb[1]; gl.useProgram(this.pf); gl.disable(gl.BLEND); gl.bindFramebuffer(gl.FRAMEBUFFER, b.f); gl.viewport(0, 0, 160, 90); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, a.t); gl.uniform1i(u.P, 0); gl.uniform2f(u.m, x, 1 - y); gl.uniform2f(u.o, o[0], 1 - o[1]); gl.uniform2f(u.d, d[0], d[1]); gl.uniform1f(u.as, as); gl.uniform1f(u.dt, Math.min(dt, .033)); gl.uniform1f(u.pr, this.press || 0); gl.drawArrays(gl.TRIANGLES, 0, 3);
gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.enable(gl.BLEND); gl.useProgram(this.pr); this.fb = [b, a]; this.old = [x, y];
};
NokGL.prototype.ripple = function (x, y) { this.rip.push([x, y, 0]); if (this.rip.length > 4) this.rip.shift(); };
/* kadr sekinlashsa, sifatni o'zi pasaytiradi */
NokGL.prototype.pace = function (ms) { this.ema = (this.ema || 16) * .95 + ms * .05; this.cnt = (this.cnt || 0) + 1; if (this.cnt > 50 && this.ema > 25 && this.q > .5) { this.q = Math.max(.5, this.q * .8); this.cnt = 0; this.ema = 17; } };
NokGL.prototype.clear = function () { var gl = this.gl; gl.viewport(0, 0, this.cv.width, this.cv.height); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); };
/* o: {tex, alt, mask, cam:[x,y,w,h], kind, mix, vel, bonk, eyes, glow, dim, hot:[x,y], ms:[x,y], t} */
NokGL.prototype.draw = function (o) {
var gl = this.gl, u = this.u, T = this.tex[o.tex]; if (!this.ok || !T) return false;
var B = function (i, t) { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, t); };
B(3, this.fb ? this.fb[0].t : this.zero); B(0, T.t); B(1, (this.tex[o.alt] || T).t); B(2, (this.tex[o.mask] || { t: this.white }).t);
gl.uniform2f(u.R, this.cv.width, this.cv.height); gl.uniform2f(u.ms, o.ms[0], o.ms[1]); gl.uniform2f(u.Hd, o.hot ? o.hot[0] : .5, o.hot ? o.hot[1] : .5); gl.uniform4f(u.C, o.cam[0], o.cam[1], o.cam[2], o.cam[3]);
var c = this.cur || [.5, .5], rr = []; for (var i = 0; i < 4; i++) { var z = this.rip[i] || [0, 0, 9]; rr.push(z[0], z[1], z[2]); } gl.uniform2f(u.cur, c[0], c[1]); gl.uniform3fv(u.rp, rr); gl.uniform1f(u.lamp, o.lamp || 0); var k = o.col || [0, 0, 0]; gl.uniform3f(u.col, k[0] / 255, k[1] / 255, k[2] / 255);
gl.uniform1f(u.t, o.t); gl.uniform1f(u.kind, o.kind); gl.uniform1f(u.mixp, o.mix == null ? 1 : o.mix); gl.uniform1f(u.vel, o.vel || 0); gl.uniform1f(u.bk, o.bonk || 0); gl.uniform1f(u.ey, this.tex[o.alt] ? o.eyes || 0 : 0); gl.uniform1f(u.glow, o.glow || 0); gl.uniform1f(u.dim, o.dim == null ? 1 : o.dim);
gl.drawArrays(gl.TRIANGLES, 0, 3); return true;
};
/* rasmni to'liq qoplash uchun kamera: a = rasm nisbati, v = oyna nisbati */
NokGL.cam = function (a, v, x, y, z) { var w = v > a ? 1 : v / a, h = v > a ? a / v : 1; w /= z; h /= z; return [Math.max(w / 2, Math.min(1 - w / 2, x)), Math.max(h / 2, Math.min(1 - h / 2, y)), w, h]; };

/* prujina: x, v, k (qattiqlik), d (so'nish) */
function Spring(k, d) { this.k = k; this.d = d; this.x = 0; this.v = 0; this.to = 0; }
Spring.prototype.step = function (dt) { this.v += (-(this.x - this.to) * this.k - this.v * this.d) * dt; this.x += this.v * dt; return this.x; };
Spring.prototype.zero = function () { this.x = this.v = this.to = 0; };
/* ---- zarralar: kursor izi va sahna havosi ---- */
var TAU = 6.2832, rnd = function (a, b) { return a + Math.random() * (b - a); }, pick = function (a) { return a[Math.random() * a.length | 0]; };
var SC = {
sky: { rib: '#FFE7A6', trail: ['spark', 'feather'], air: ['feather', 'bird'], n: 15, col: ['#FFF3D6', '#F3C24A', '#FFFFFF'] },
meadow: { rib: '#F6D66A', trail: ['leaf', 'petal'], air: ['leaf', 'petal', 'seed', 'bird'], n: 30, col: ['#8FA63D', '#C9A53A', '#6E8B2F', '#E2A93B'] },
factory: { rib: '#FFB347', trail: ['ember', 'steam'], air: ['ember', 'steam'], n: 26, col: ['#FFB347', '#FF7A2A', '#FFE0A0'] },
stall: { rib: '#FFE08A', trail: ['spark', 'petal'], air: ['petal', 'spark', 'bird'], n: 20, col: ['#E2A93B', '#FFF3D6', '#C9452F'] },
arcade: { rib: '#FF7AE0', trail: ['spark'], air: ['spark', 'ember'], n: 16, col: ['#FF6AD5', '#FFD84A', '#9A7BFF', '#FFFFFF'] },
shop: { rib: '#FFF3D6', trail: ['drop', 'spark'], air: ['drop'], n: 10, col: ['#F3C24A', '#FFF3D6', '#D9971A'] }
};
function NokAir(cv) { this.cv = cv; this.g = cv.getContext('2d'); this.P = []; this.R = []; this.acc = 0; var s = this.puff = document.createElement('canvas'); s.width = s.height = 64; var c = s.getContext('2d'), a = c.createRadialGradient(32, 32, 0, 32, 32, 32); a.addColorStop(0, 'rgba(255,240,214,.55)'); a.addColorStop(.5, 'rgba(255,236,206,.2)'); a.addColorStop(1, 'rgba(255,236,206,0)'); c.fillStyle = a; c.fillRect(0, 0, 64, 64); }
NokAir.prototype.add = function (k, x, y, vx, vy, S, air) { var z = { feather: rnd(9, 17), bird: rnd(5, 11), leaf: rnd(7, 14), petal: rnd(4, 8), seed: rnd(2, 4), ember: rnd(1.4, 3.6), steam: rnd(26, 62), mist: rnd(40, 110), spark: rnd(3, 7), drop: rnd(3, 8) }[k]; this.P.push({ k: k, x: x, y: y, vx: vx, vy: vy, z: z, a: rnd(0, TAU), w: rnd(-2.6, 2.6), l: 0, L: air ? (k === 'bird' ? 30 : rnd(6, 12)) : k === 'mist' ? rnd(1.3, 2.4) : rnd(.8, 1.7), c: k === 'bird' ? '#2B2A33' : k === 'petal' ? pick(['#F6E7D2', '#F2B9A6', '#FFF6E6']) : pick(S.col), air: air, p: rnd(0, TAU) }); };
/* bulut parchalari nuqtadan har tomonga qochadi */
NokAir.prototype.scatter = function (x, y, n) { for (var i = 0; i < n; i++) { var a = rnd(0, TAU), v = rnd(140, 520); this.add('mist', x + Math.cos(a) * 26, y + Math.sin(a) * 20, Math.cos(a) * v, Math.sin(a) * v * .8, SC.sky, false); } };
/* o: {scene, x, y, w, h, on, v: skroll tezligi} */
NokAir.prototype.step = function (dt, o) {
var cv = this.cv, g = this.g, S = SC[o.scene], P = this.P, w = o.w, h = o.h; if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; }
g.clearRect(0, 0, w, h); var dx = this.x == null ? 0 : o.x - this.x, dy = this.y == null ? 0 : o.y - this.y, sp = Math.hypot(dx, dy); this.x = o.x; this.y = o.y; if (sp > 500) sp = dx = dy = 0;
if (this.sc !== o.scene) { this.sc = o.scene; P.forEach(function (p) { if (p.air) p.L = Math.min(p.L, p.l + .7); }); }
if (S) {
var live = 0; P.forEach(function (p) { if (p.air && p.L - p.l > .7) live++; });
if (live < S.n && Math.random() < dt * 5) { var k = pick(S.air); if (k === 'bird' && Math.random() > .35) k = S.air[0]; if (k === 'bird') { var y0 = rnd(.1, .38) * h, d = Math.random() < .5 ? 1 : -1; for (var i = 0; i < 5; i++) this.add('bird', (d > 0 ? -30 : w + 30) - d * Math.abs(i - 2) * 26, y0 + (i - 2) * 17, d * rnd(74, 82), rnd(-4, 2), S, true); } else if (k === 'steam' || k === 'ember') this.add(k, rnd(0, w), h * rnd(.8, 1.02), rnd(-14, 14), k === 'steam' ? rnd(-46, -24) : rnd(-90, -36), S, true); else this.add(k, rnd(-.1, 1) * w, -20, rnd(8, 46), rnd(26, 62), S, true); }
if (o.on) { this.acc += Math.min(sp, 90) * .055; while (this.acc > 1) { this.acc--; var f = Math.random(), a = rnd(0, TAU), m = rnd(6, 60); this.add(pick(S.trail), o.x - dx * f, o.y - dy * f, dx * 2.4 + Math.cos(a) * m, dy * 2.4 + Math.sin(a) * m - 20, S, false); } }
}
/* lenta */
var R = this.R; if (o.on) R.push([o.x, o.y, 0]); for (var i = R.length; i--;) { R[i][2] += dt; if (R[i][2] > .42) R.splice(i, 1); }
if (S && R.length > 2) { g.lineCap = 'round'; g.lineJoin = 'round'; for (i = 1; i < R.length; i++) { var q = 1 - R[i][2] / .42, r0 = R[i - 1], r1 = R[i]; if (Math.hypot(r1[0] - r0[0], r1[1] - r0[1]) > 400) continue; g.beginPath(); g.moveTo(r0[0], r0[1]); g.lineTo(r1[0], r1[1]); g.globalAlpha = q * .30; g.strokeStyle = S.rib; g.lineWidth = 1 + q * 15; g.stroke(); g.globalAlpha = q * .85; g.lineWidth = .6 + q * 3.4; g.stroke(); } }
for (i = P.length; i--;) {
var p = P[i]; p.l += dt; if (p.l > p.L || p.y > h + 60 || p.x < -140 || p.x > w + 140) { P.splice(i, 1); continue; }
if (o.on) { var ex = p.x - o.x, ey = p.y - o.y, e = ex * ex + ey * ey, rad = p.air ? 150 : 0; if (e < rad * rad) { e = Math.sqrt(e) || 1; var fo = (1 - e / rad) * dt; p.vx += ex / e * fo * 640 + dx * fo * 14; p.vy += ey / e * fo * 640 + dy * fo * 14; p.w += fo * 30 * (dx > 0 ? 1 : -1); } }
var t = p.l + p.p, lt = p.k === 'leaf' || p.k === 'petal' || p.k === 'feather' || p.k === 'seed';
if (lt) { p.vx += (24 + Math.sin(t * 1.3) * 34 - p.vx) * dt * 1.1; p.vy += ((p.k === 'feather' ? 26 : 44) + Math.cos(t * 2.1) * 20 - p.vy) * dt * 1.4; }
else if (p.k === 'ember') { p.vy += (-64 - p.vy) * dt; p.vx += Math.sin(t * 5) * 60 * dt; } else if (p.k === 'steam') { p.vx *= 1 - dt * .6; p.vy += (-34 - p.vy) * dt; } else if (p.k === 'mist') { p.vx *= 1 - dt * 2.1; p.vy += (-10 - p.vy) * dt * 2.1; } else if (p.k === 'drop') p.vy += (p.air ? 12 : 460) * dt; else if (p.k === 'spark') { p.vx *= 1 - dt * 1.4; p.vy += 26 * dt; }
p.x += p.vx * dt; p.y += (p.vy - (p.air ? o.v * 34 : 0)) * dt; p.a += p.w * dt;
var q = p.l / p.L, al = Math.min(1, p.l * (p.air ? 1.6 : 9)) * Math.min(1, (1 - q) * 3), z = p.z; g.save(); g.translate(p.x, p.y); g.globalAlpha = al;
if (p.k === 'steam' || p.k === 'mist') { g.globalAlpha = al * .75; z *= 1 + q * 1.6; g.drawImage(this.puff, -z, -z, z * 2, z * 2); }
else if (p.k === 'bird') { var f2 = Math.sin(p.l * 9 + p.p) * z * .75; g.scale(p.vx < 0 ? -1 : 1, 1); g.strokeStyle = p.c; g.lineWidth = 1.7; g.globalAlpha = al * .8; g.beginPath(); g.moveTo(-z * 1.5, -f2); g.quadraticCurveTo(-z * .6, -z * .35 - f2 * .4, 0, 0); g.quadraticCurveTo(z * .6, -z * .35 - f2 * .4, z * 1.5, -f2); g.stroke(); }
else if (p.k === 'ember' || p.k === 'spark') { g.globalCompositeOperation = 'lighter'; g.fillStyle = p.c; var tw = .55 + .45 * Math.sin(p.l * 13 + p.p); g.globalAlpha = al * tw; if (p.k === 'spark') { g.rotate(p.a); g.beginPath(); for (var j = 0; j < 8; j++) { var rr = j % 2 ? z * .28 : z * 1.25; g.lineTo(Math.cos(j * TAU / 8) * rr, Math.sin(j * TAU / 8) * rr); } g.fill(); } else { g.beginPath(); g.arc(0, 0, z, 0, TAU); g.fill(); g.globalAlpha = al * tw * .25; g.beginPath(); g.arc(0, 0, z * 3.4, 0, TAU); g.fill(); } }
else if (p.k === 'drop') { g.rotate(Math.atan2(p.vy, p.vx) - 1.5708); g.fillStyle = p.c; g.globalAlpha = al * .9; g.beginPath(); g.moveTo(0, -z * 1.7); g.quadraticCurveTo(z * 1.1, 0, 0, z); g.quadraticCurveTo(-z * 1.1, 0, 0, -z * 1.7); g.fill(); }
else { g.rotate(p.a); g.scale(1, .35 + .65 * Math.abs(Math.cos(p.l * 2.2 + p.p))); g.fillStyle = p.k === 'feather' ? '#FFF8EA' : p.k === 'seed' ? '#FFFDF2' : p.c; g.beginPath(); if (p.k === 'seed') g.arc(0, 0, z, 0, TAU); else { g.moveTo(-z, 0); g.quadraticCurveTo(0, -z * (p.k === 'feather' ? .55 : .8), z, 0); g.quadraticCurveTo(0, z * (p.k === 'feather' ? .35 : .8), -z, 0); } g.fill(); if (p.k !== 'seed' && p.k !== 'petal') { g.strokeStyle = 'rgba(60,40,16,.45)'; g.lineWidth = .9; g.beginPath(); g.moveTo(-z * 1.25, 0); g.lineTo(z * .8, 0); g.stroke(); } }
g.restore();
}
if (P.length > 260) P.splice(0, P.length - 260);
};
window.NokAir = NokAir; window.NokGL = NokGL; window.NokSpring = Spring;
})();
