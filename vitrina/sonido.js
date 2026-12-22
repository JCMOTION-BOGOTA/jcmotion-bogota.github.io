/* JC Motion · kit de sonidos para todas las apps (página del cliente y app del dueño).
   Sonidos hechos con código (Web Audio): no hay archivos ni licencias.
   - Solo con incluir este archivo, cada toque en un botón o enlace hace un "tic" suave.
   - JCSound.pop()   agregar al carrito
   - JCSound.quitar() quitar del carrito
   - JCSound.enviar() pedido o cita enviada (barrido + campanita)
   - JCSound.ok()    algo salió bien
   - JCSound.error() algo falta
   - JCSound.whoosh() cambio de pantalla (barrido)
   - JCSound.nuevo() llegó un pedido (app del dueño)
   - JCSound.silencio(true|false) apagar o prender
   Un botón con data-mudo no hace tic. En Android también vibra un poquito; en iPhone no vibra (Apple no lo deja). */
(function(){
 let ac=null,mudo=false,ult=0;
 try{mudo=localStorage.getItem('jc-mudo')==='1'}catch(e){}
 const ctx=()=>{try{ac=ac||new (window.AudioContext||window.webkitAudioContext)();if(ac.state==='suspended')ac.resume()}catch(e){ac=null}return ac};
 const vib=p=>{try{navigator.vibrate&&navigator.vibrate(p)}catch(e){}};
 function tono(f,t0,dur,{tipo='sine',vol=.12,f2=null,ataque=.006}={}){const a=ctx();if(!a||mudo)return;const t=a.currentTime+t0,o=a.createOscillator(),g=a.createGain();
  o.type=tipo;o.frequency.setValueAtTime(f,t);if(f2)o.frequency.exponentialRampToValueAtTime(f2,t+dur);
  g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(vol,t+ataque);g.gain.exponentialRampToValueAtTime(.0001,t+dur);
  o.connect(g).connect(a.destination);o.start(t);o.stop(t+dur+.02)}
 function ruido(t0,dur,{desde=400,hasta=3000,vol=.08}={}){const a=ctx();if(!a||mudo)return;const t=a.currentTime+t0,n=Math.floor(a.sampleRate*dur),b=a.createBuffer(1,n,a.sampleRate),d=b.getChannelData(0);
  for(let i=0;i<n;i++)d[i]=(Math.random()*2-1)*(1-i/n);const s=a.createBufferSource();s.buffer=b;const fl=a.createBiquadFilter();fl.type='bandpass';fl.Q.value=1.2;
  fl.frequency.setValueAtTime(desde,t);fl.frequency.exponentialRampToValueAtTime(hasta,t+dur);const g=a.createGain();g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.0001,t+dur);
  s.connect(fl).connect(g).connect(a.destination);s.start(t)}
 const S={
  tic(){const now=Date.now();if(now-ult<40)return;ult=now;tono(2200,0,.035,{tipo:'sine',vol:.05,f2:1600});vib(8)},
  pop(){tono(420,0,.12,{tipo:'sine',vol:.16,f2:980});tono(1320,.05,.09,{tipo:'triangle',vol:.06});vib(15)},
  quitar(){tono(700,0,.1,{tipo:'sine',vol:.1,f2:320});vib(10)},
  enviar(){ruido(0,.32,{desde:300,hasta:4200,vol:.07});[784,988,1319].forEach((f,i)=>tono(f,.22+i*.09,.28,{tipo:'triangle',vol:.11}));vib([20,40,40])},
  ok(){[660,990].forEach((f,i)=>tono(f,i*.08,.22,{tipo:'triangle',vol:.1}));vib(20)},
  error(){tono(220,0,.14,{tipo:'square',vol:.04});tono(180,.12,.18,{tipo:'square',vol:.04});vib([30,30,30])},
  whoosh(){ruido(0,.38,{desde:180,hasta:5200,vol:.09});tono(240,0,.32,{tipo:'sine',vol:.05,f2:880});vib(12)},
  nuevo(){[880,1175,1568].forEach((f,i)=>tono(f,i*.11,.3,{tipo:'triangle',vol:.16}));vib([120,60,120])},
  silencio(v){mudo=!!v;try{localStorage.setItem('jc-mudo',mudo?'1':'0')}catch(e){}},
  get mudo(){return mudo},
  desbloquear(){ctx()}
 };
 /* tic automático en cada toque */
 addEventListener('pointerdown',e=>{const el=e.target.closest&&e.target.closest('button,a,[role=button],summary,label,select,input[type=checkbox],input[type=radio]');if(!el||el.closest('[data-mudo]'))return;S.tic()},true);
 window.JCSound=S;
})();
