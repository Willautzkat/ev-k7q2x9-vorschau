/* eq-valent · 09 Über uns: Planetensystem
   - Corona: Flammenkranz hinter der Sonne (WebGL)
   - Orb: drehbare Glas-Sonne. Das Glas kommt aus zwei gerenderten Bildern (ua-glas-a, ua-glas-b), der Kern mit Maserung und Schriftzug wird gerechnet.
   - Umlauf: die Personen kreisen in gleichem Abstand (so viele, wie Knöpfe .u-pl im HTML stehen), vorne blendet eine kleine Vorschau ein, Antippen öffnet den Steckbrief.
   Alles läuft nur, solange der Abschnitt im Bild oder kurz davor ist. Bewegt werden nur transform und opacity.
   Personen stehen in der Liste P, in derselben Reihenfolge wie die Knöpfe im HTML. */

(function(){
'use strict';
var $=function(s,r){return (r||document).querySelector(s)},$$=function(s,r){return [].slice.call((r||document).querySelectorAll(s))};
var reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
var F='<span class="u-todo2">folgt</span>';
var P=[{n:'Fabienne Fiederling',r:'eq-valent · Gersthofen',img:'assets/img/fabienne-fiederling.webp',t:'Ein Kollege nannte sie einmal Markenarchäologin: Sie gräbt, bis sie versteht, was ein Unternehmen im Innersten ausmacht – und gestaltet erst dann.',f:[['Erfahrung','16 Jahre in Branding, Design und digitaler Kommunikation'],['eq-valent','Seit vier Jahren mit eigener Agentur'],['Standort','Gersthofen'],['Schwerpunkt',F]]},
 {n:'Stefan Willautzkat',r:'Fairwilly · Gröbenzell',img:'assets/img/stefan-willautzkat.webp',t:'Stefan Willautzkat hat Fairwilly gegründet und begleitet Unternehmen seit 19 Jahren im Netz.',f:[['Rolle','Gründer und Inhaber von Fairwilly'],['Erfahrung','Begleitet Unternehmen seit 19 Jahren im Netz'],['Standort','Gröbenzell bei München']]}   /* Zeile ['Bei eq-valent','…'] fehlt noch: Stefans Rolle bei eq-valent ist offen */];
/* Dritte Person (seit 23.12.2026 vorerst nicht gezeigt). Wieder einsetzen, sobald die Angaben da sind:
   {n:'Name',r:'Rolle · Ort',img:'assets/img/<datei>.webp',t:'Ein Satz zur Person.',f:[['Rolle','…'],['Schwerpunkt','…'],['Im Team seit','…']]} */
var X='<svg viewBox="0 0 12 12" aria-hidden="true"><path d="M2 2l8 8M10 2l-8 8" fill="none" stroke="currentColor" stroke-width="1.4"/></svg>';
function ball(p){return '<span class="u-ball"><span>'+(p.img?'<img src="'+p.img+'" alt="">':'folgt')+'</span></span>'}
function dl(p){return '<dl>'+p.f.map(function(f){return '<div><dt>'+f[0]+'</dt><dd>'+f[1]+'</dd></div>'}).join('')+'</dl>'}
function sb(p){return '<div class="u-sb"><div class="u-sb__top">'+ball(p)+'<div><p class="u-sb__n">'+p.n+'</p><p class="u-sb__r">'+p.r+'</p></div><button class="u-sb__x" type="button" data-x aria-label="Steckbrief schließen">'+X+'</button></div>'+(p.t?'<p class="u-sb__p">'+p.t+'</p>':'')+dl(p)+'</div>'}

/* ── Flammenkranz hinter der gerenderten Glaskugel: läuft auf der Grafikkarte, deshalb gestochen scharf ── */
function Corona(cv){
 var dark=cv.getAttribute('data-corona')==='dark',gl=cv.getContext('webgl',{premultipliedAlpha:true,alpha:true,antialias:false});
 if(!gl){cv.style.background='radial-gradient(closest-side,rgba(226,231,238,'+(dark?.5:.0)+') 38%,rgba(226,231,238,0) 72%)';return}
 var vs='attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}';
 var fs='precision highp float;uniform vec2 R;uniform float T;uniform vec3 C;uniform float K;'+
 'float h(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}'+
 'float n(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h(i),h(i+vec3(1,0,0)),f.x),mix(h(i+vec3(0,1,0)),h(i+vec3(1,1,0)),f.x),f.y),mix(mix(h(i+vec3(0,0,1)),h(i+vec3(1,0,1)),f.x),mix(h(i+vec3(0,1,1)),h(i+vec3(1,1,1)),f.x),f.y),f.z);}'+
 'float fbm(vec3 p){return n(p)*.5+n(p*2.03+7.)*.27+n(p*4.1+3.)*.15+n(p*8.3+1.)*.08;}'+
 'void main(){vec2 q=(gl_FragCoord.xy-.5*R)/(.5*R.y);float r=length(q)/.36;if(r>2.75){gl_FragColor=vec4(0.);return;}vec2 d=normalize(q);'+
 'float tong=fbm(vec3(d*2.6+4.,T*.11));float reach=.22+1.45*tong*tong;float x=(r-.96)/1.75;float fall=clamp(1.-x/reach,0.,1.);'+
 'float fl=fbm(vec3(d*1.5*r,r*1.9-T*.22));float wisp=fbm(vec3(d*4.2*r+2.,r*3.3-T*.34));'+
 'float a=pow(fall,1.6)*(.22+1.15*fl)*(.55+.75*wisp);float rim=pow(clamp(1.-x,0.,1.),9.)*.7;a=(a+rim)*K*smoothstep(.9,.99,r);a=clamp(a,0.,1.);gl_FragColor=vec4(C*a,a);}';
 function sh(t,src){var o=gl.createShader(t);gl.shaderSource(o,src);gl.compileShader(o);return o}
 var pr=gl.createProgram();gl.attachShader(pr,sh(gl.VERTEX_SHADER,vs));gl.attachShader(pr,sh(gl.FRAGMENT_SHADER,fs));gl.linkProgram(pr);gl.useProgram(pr);
 var b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),gl.STATIC_DRAW);var lp=gl.getAttribLocation(pr,'p');gl.enableVertexAttribArray(lp);gl.vertexAttribPointer(lp,2,gl.FLOAT,false,0,0);
 var uR=gl.getUniformLocation(pr,'R'),uT=gl.getUniformLocation(pr,'T');gl.uniform3fv(gl.getUniformLocation(pr,'C'),dark?[.89,.91,.94]:[.42,.46,.53]);gl.uniform1f(gl.getUniformLocation(pr,'K'),dark?.95:.7);
 function fit(){var w=cv.clientWidth,d=Math.min(Math.max(.75,(devicePixelRatio||1)*.5),650/(w||1));   /* halbe Geräte-Auflösung, höchstens 650 Bildpunkte Kante: am Handy scharf genug für den Rand, am Rechner weiter sparsam */if(!w)return;var px=Math.round(w*d);if(cv.width!==px){cv.width=cv.height=px;gl.viewport(0,0,px,px)}gl.uniform2f(uR,cv.width,cv.height)}
 function draw(t){fit();gl.uniform1f(uT,t);gl.drawArrays(gl.TRIANGLE_STRIP,0,4)}
 var on=false,t0=performance.now(),tl=0;function loop(now){if(!on)return;if(now-tl>=32){tl=now;draw((now-t0)/1000)}requestAnimationFrame(loop)}
 cv._draw=function(){draw((performance.now()-t0)/1000)};draw(0);if(reduce)return;
 new IntersectionObserver(function(es){var v=es[0].isIntersecting;if(v&&!on){on=true;requestAnimationFrame(loop)}else if(!v)on=false}).observe(cv);
}
$$('[data-corona]').forEach(Corona);

/* ── Drehbare Glas-Sonne ──
   Das Glas (Spiegelungen, Glanzlichter, Rand) kommt aus zwei Blender-Bildern und steht still.
   Der Kern mit Maserung und Logo wird auf der Grafikkarte gerechnet, durch das Glas gebrochen, und kann sich deshalb stufenlos drehen. */
function Orb(cv, base){
 var gl=cv.getContext('webgl',{premultipliedAlpha:true,alpha:true,antialias:false});if(!gl)return null;
 var HI=(devicePixelRatio||1)>=1.5;   /* feine Bildschirme: zwei statt vier Abtastungen je Bildpunkt reichen */
 var vs='attribute vec2 p;varying vec2 v;void main(){v=p;gl_Position=vec4(p,0.,1.);}';
 var fs='precision highp float;varying vec2 v;uniform sampler2D tA,tB,tL,tM;uniform float ang,px;'+
 'const float D=4.4722,SP=.98,HW=.21818;const vec3 L1=vec3(-.3613,.3613,.8603),L2=vec3(.4319,-.2592,.8639);'+
 'vec3 rot(vec3 q){float c=cos(ang),s=sin(ang);return vec3(c*q.x+s*q.z,q.y,-s*q.x+c*q.z);}'+
 'float one(float lon,float lat){vec2 u=vec2(lon/(2.*SP)+.5,(lat+.09)/(2.*SP*HW)+.5);if(u.x<0.||u.x>1.||u.y<0.||u.y>1.)return 0.;return texture2D(tL,u).r;}'+
 'float logo(vec3 q){q=rot(normalize(q));float lat=asin(clamp(q.y,-1.,1.)),lon=atan(q.x,q.z);float l2=lon>0.?lon-3.14159265:lon+3.14159265;return max(one(lon,lat),one(l2,lat));}'+
 'float hit(vec3 P,vec3 T,float r){float b=dot(P,T),d=b*b-(1.-r*r);return d<0.?-1.:-b-sqrt(d);}'+
 'vec3 lit(vec3 nn,vec3 alb,float e){return alb*(e+.42+.66*max(dot(nn,L1),0.)+.3*max(dot(nn,L2),0.));}'+
 'vec3 inner(vec2 uv){vec3 ro=vec3(0.,0.,D),rd=normalize(vec3(uv*1.15,-D));float b=dot(ro,rd),d=b*b-(D*D-1.);if(d<0.)return vec3(0.);vec3 P=ro+rd*(-b-sqrt(d));vec3 T=refract(rd,P,1./1.45);'+
 ' float t0=hit(P,T,.635);if(t0<0.)return vec3(.2,.215,.24);'+
 ' vec3 q=P+T*t0;float a=smoothstep(.42,.58,logo(q));vec3 top=lit(normalize(q),vec3(.86),0.);if(a>.995)return top;'+
 ' vec3 under=vec3(.2,.215,.24);float got=0.;'+
 ' for(int k=1;k<5;k++){float t=hit(P,T,.635-.00875*float(k));if(t<0.)break;vec3 w=P+T*t;if(logo(w)>.5){under=vec3(.86)*(.34+.22*float(4-k)/4.);got=1.;break;}}'+
 ' if(got<.5){float tc=hit(P,T,.6);if(tc>0.){vec3 c=P+T*tc,nn=normalize(c),o=rot(nn);float m=texture2D(tM,vec2(atan(o.x,o.z)/6.2831853+.5,asin(clamp(o.y,-1.,1.))/3.14159265+.5)).r;'+
 '   vec3 alb=mix(vec3(.035,.04,.05),vec3(.27,.30,.36),smoothstep(.3,.74,m));float sh=smoothstep(.3,.7,logo(nn*.6+L1*.05));under=lit(nn,alb,.12)*(1.-.5*sh);}}'+
 ' return mix(under,top,a);}'+
 'void main(){vec2 uv=v;vec2 tc=uv*.5+.5;vec4 A=texture2D(tA,tc);vec3 B=pow(texture2D(tB,tc).rgb,vec3(2.2));if(A.a<.003){gl_FragColor=vec4(0.);return;}'+
 (HI?' vec3 I=(inner(uv+vec2(-.25,-.25)*px)+inner(uv+vec2(.25,.25)*px))*.5;':' vec3 I=(inner(uv+vec2(-.25,-.25)*px)+inner(uv+vec2(.25,-.25)*px)+inner(uv+vec2(-.25,.25)*px)+inner(uv+vec2(.25,.25)*px))*.25;')+
 ' vec3 c=pow(A.rgb,vec3(2.2))+B*I;c=pow(clamp(c/A.a,0.,1.),vec3(1./2.2))*A.a;gl_FragColor=vec4(c,A.a);}';
 function sh(t,src){var o=gl.createShader(t);gl.shaderSource(o,src);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))console.error(gl.getShaderInfoLog(o));return o}
 var pr=gl.createProgram();gl.attachShader(pr,sh(gl.VERTEX_SHADER,vs));gl.attachShader(pr,sh(gl.FRAGMENT_SHADER,fs));gl.linkProgram(pr);if(!gl.getProgramParameter(pr,gl.LINK_STATUS))return null;gl.useProgram(pr);
 var bf=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,bf);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),gl.STATIC_DRAW);var lp=gl.getAttribLocation(pr,'p');gl.enableVertexAttribArray(lp);gl.vertexAttribPointer(lp,2,gl.FLOAT,false,0,0);
 var uAng=gl.getUniformLocation(pr,'ang'),uPx=gl.getUniformLocation(pr,'px'),ready=0,api={ang:0,ok:false};
 gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,true);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false);
 /* Die vier Bilder der Sonne (zusammen rund 170 KB) laden erst, wenn die Seite steht oder der Abschnitt näher kommt (api.load, Aufruf unten):
    So nehmen sie dem Film im Hero an langsamen Leitungen nichts weg. */
 api.load=function(){if(api.loading)return;api.loading=true;['ua-glas-a.webp','ua-glas-b.webp','ua-logo.png','ua-kern.webp'].forEach(function(f,i){var im=new Image();im.onload=function(){gl.activeTexture(gl.TEXTURE0+i);var t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,im);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,i===3?gl.REPEAT:gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);gl.uniform1i(gl.getUniformLocation(pr,['tA','tB','tL','tM'][i]),i);if(++ready===4){api.ok=true;api.draw();cv.classList.add('is-ready')}};im.src=base+f})};
 api.draw=function(){if(!api.ok)return;var w=cv.clientWidth,d=Math.min(3,devicePixelRatio||1,760/(w||1)),s=Math.round(w*Math.max(1,d));   /* volle Geräte-Auflösung bis 760 Bildpunkte Kante, damit der Glasrand am Handy scharf bleibt */if(!s)return;if(cv.width!==s){cv.width=cv.height=s;gl.viewport(0,0,s,s)}gl.uniform1f(uPx,2/s);gl.uniform1f(uAng,api.ang);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT);gl.drawArrays(gl.TRIANGLE_STRIP,0,4)};
 return api;
}

/* ── A: Umlauf ── */
(function(){
 var sys=$('[data-sys]'),stage=$('[data-stage]'),card=$('[data-card]'),pls=$$('.u-pl',sys),sel=-1,ang=0,last=0,on=false,a=0,b=0;
 function size(){var w=stage.clientWidth,m=w<700;mob=m;a=m?Math.min(w*.4,150):Math.min(w*.31,400);b=a*(m?.5:.3);var sun=m?150:Math.min(340,stage.clientHeight*.5);if(!m)b=Math.min(a*.34,stage.clientHeight*.24);sys.style.setProperty('--sun',sun+'px');stage.style.setProperty('--pl',(m?78:118)+'px');sys.style.setProperty('--pl',(m?78:118)+'px')}
 function place(){pls.forEach(function(p,i){var th=ang+i*6.2832/pls.length,x=Math.cos(th)*a,z=Math.sin(th),y=z*b+x*.07,s=.78+.3*(z+1)/2,f=Math.max(0,Math.min(1,(z-.5)/.28));p.style.transform='translate('+x.toFixed(1)+'px,'+y.toFixed(1)+'px) scale('+s.toFixed(3)+')';var zi=z<0?2:(f>0?5:4),fo=f.toFixed(2);if(zi!==p._z){p._z=zi;p.style.zIndex=zi}if(fo!==p._f){p._f=fo;p._pv.style.opacity=fo;p._n.style.opacity=mob?1:(1-f).toFixed(2)}var pv=f>=.5;if(pv!==p._c){p._c=pv;p.classList.toggle('is-pv',pv)}})}   /* is-pv: Der Knopf „Steckbrief ansehen“ ist sichtbar und lässt sich drücken */
 function loop(t){if(!on)return;var dt=last?Math.min(60,t-last):0;last=t;if(sel<0)ang+=dt*.000085;place();requestAnimationFrame(loop)}
 function open(i){sel=i;pls.forEach(function(p,k){p.classList.toggle('is-sel',k===i)});card.innerHTML=sb(P[i]);card.classList.add('is-on');stage.classList.add('is-open')}
 function close(){sel=-1;pls.forEach(function(p){p.classList.remove('is-sel')});card.classList.remove('is-on');stage.classList.remove('is-open')}
 var mob=false;pls.forEach(function(p){p._pv=$('.u-pl__pv',p);p._n=$('.u-pl__n',p)});
 pls.forEach(function(p,i){p.addEventListener('click',function(){sel===i?close():open(i)});});
 card.addEventListener('click',function(e){if(e.target.closest('[data-x]'))close()});
 addEventListener('resize',function(){size();place()});
 ang=1.15;size();place();
 /* Sonne: dreht sich langsam. Sie startet, kurz bevor die Bühne ins Bild kommt, mit dem Schriftzug leicht rechts der Mitte, damit er beim Ankommen gut zu lesen ist. */
 var orb=Orb($('[data-orb]',sys),'assets/img/'),START=-.5,SPEED=.0873,near=false,olast=0;if(orb)orb.ang=reduce?0:START;
 var odraw=0;function spin(t){if(!near)return;var dt=olast?Math.min(80,t-olast):0;olast=t;orb.ang+=dt*.001*SPEED;if(on&&t-odraw>=32){odraw=t;orb.draw()}requestAnimationFrame(spin)}   /* der Winkel läuft schon vor dem Abschnitt, gezeichnet wird erst im Bild und mit 30 Bildern pro Sekunde */
 /* Ohne Grafikkarten-Unterstützung: gerendertes Standbild zeigen */
 if(!orb){var fb=$('.u-sun img',sys);if(fb){fb.src=fb.getAttribute('data-src');fb.alt='Glaskugel mit dem Schriftzug eq-valent';fb.hidden=false}}
 addEventListener('resize',function(){if(orb)orb.draw()});
 /* Bilder der Sonne: sobald der Film im Hero die Leitung nicht mehr braucht (Zeichen ev-film-frei aus intro.js, spätestens nach 25 Sekunden),
    oder sofort, wenn der Abschnitt bis auf zwei Bildschirmhöhen herangekommen ist */
 if(orb){var ld=function(){orb.load()};if(window.evFilmFrei||!document.documentElement.classList.contains('intro'))setTimeout(ld,1500);else{addEventListener('ev-film-frei',function(){setTimeout(ld,1500)});setTimeout(ld,25000)}
  if('IntersectionObserver' in window)new IntersectionObserver(function(es){if(es[0].isIntersecting)ld()},{rootMargin:'200% 0px'}).observe(stage);else ld()}
 if(reduce)return;
 if(orb)new IntersectionObserver(function(es){var v=es[0].isIntersecting;if(v&&!near){near=true;orb.ang=START;olast=0;requestAnimationFrame(spin)}else if(!v)near=false},{rootMargin:'70% 0px'}).observe(stage);
 new IntersectionObserver(function(es){var v=es[0].isIntersecting;if(v&&!on){on=true;last=0;requestAnimationFrame(loop)}else if(!v)on=false}).observe(stage);
 
})();

})();
