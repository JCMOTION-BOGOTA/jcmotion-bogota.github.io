/* Arma tu plato · JC Motion · usa window.BM (P y add) que expone la carta */
{
const g=id=>document.getElementById(id);
const cop=n=>"$"+Math.round(n).toLocaleString("es-CO");

/* ---------- degradados y sombras (una sola vez) ---------- */
const lin=(id,s,v=1)=>`<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="${v}">${s.map(([o,c])=>`<stop offset="${o}" stop-color="${c}"/>`).join("")}</linearGradient>`;
const rad=(id,s,cx=.4,cy=.35,r=.75)=>`<radialGradient id="${id}" cx="${cx}" cy="${cy}" r="${r}">${s.map(([o,c])=>`<stop offset="${o}" stop-color="${c}"/>`).join("")}</radialGradient>`;
const DEFS=[
 lin("zBun",[[0,"#f6c27a"],[.5,"#d9883a"],[1,"#9a4f1c"]]),
 lin("zCut",[[0,"#fbe6bd"],[1,"#e5b06c"]]),
 rad("zTop",[[0,"#ffe0a8"],[.35,"#f0a34a"],[.75,"#c46a22"],[1,"#8a4416"]],.36,.22,.85),
 lin("zMeatS",[[0,"#3d1b0d"],[1,"#1c0b05"]]),
 rad("zBeef",[[0,"#8a4626"],[.6,"#52250f"],[1,"#2e140a"]]),
 rad("zChk",[[0,"#ffc56a"],[.55,"#e08a2e"],[1,"#a65316"]]),
 lin("zChkS",[[0,"#b8601c"],[1,"#7a3a0e"]]),
 rad("zPork",[[0,"#c45a35"],[.6,"#8e301a"],[1,"#5a1b0e"]]),
 lin("zChs",[[0,"#ffe07a"],[1,"#ffad1f"]]),
 lin("zBac",[[0,"#d2483a"],[1,"#86201a"]]),
 rad("zYolk",[[0,"#fff0b0"],[.45,"#ffb20f"],[1,"#d96f00"]],.38,.3,.7),
 rad("zWht",[[0,"#ffffff"],[.75,"#f1ebdf"],[1,"#d7cdbb"]],.45,.4,.7),
 lin("zMad",[[0,"#f6c158"],[1,"#b85e18"]]),
 rad("zPina",[[0,"#fff4a8"],[.6,"#ffd23f"],[1,"#d99a14"]],.5,.5,.6),
 rad("zAvo",[[0,"#eef7b0"],[.5,"#aed35a"],[1,"#3f6d1c"]],.5,.5,.65),
 rad("zTom",[[0,"#ff9a76"],[.55,"#e8352c"],[1,"#a01b14"]],.5,.5,.6),
 lin("zLet",[[0,"#a8ea74"],[1,"#2f8a24"]]),
 lin("zWood",[[0,"#7a4c2a"],[1,"#3e2614"]]),
 rad("zWoodT",[[0,"#c08a56"],[.6,"#93603a"],[1,"#6a4226"]],.45,.4,.75),
 rad("zSteak",[[0,"#9a5530"],[.5,"#62301a"],[1,"#341509"]],.42,.38,.7),
 rad("zRib",[[0,"#d0602e"],[.55,"#8a2e14"],[1,"#4e1608"]],.42,.35,.75),
 lin("zFry",[[0,"#ffe696"],[1,"#e19a34"]]),
 rad("zArepa",[[0,"#fde9b4"],[.65,"#ebb862"],[1,"#c4863a"]],.45,.4,.7),
 rad("zPot",[[0,"#fff3cf"],[.55,"#e7c17a"],[1,"#a87a3a"]],.35,.3,.75),
 lin("zYuca",[[0,"#fff3c8"],[1,"#e2ad52"]]),
 lin("zBowl",[[0,"#f8efe2"],[1,"#c8b89e"]]),
 rad("zChimi",[[0,"#8fd35a"],[1,"#356b1e"]],.5,.5,.6),
 rad("zGlow",[[0,"#ff8a3d"],[1,"#ff8a3d00"]],.5,.5,.5),
 `<filter id="zSh" x="-20%" y="-30%" width="140%" height="180%"><feDropShadow dx="0" dy="3" stdDeviation="2.5" flood-color="#000" flood-opacity=".45"/></filter>`,
 `<filter id="zSoft"><feGaussianBlur stdDeviation="6"/></filter>`
].join("");
document.body.insertAdjacentHTML("beforeend",`<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>${DEFS}</defs></svg>`);

/* ---------- capas de la hamburguesa (ancho 260) ---------- */
const disc=(top,side,extra="")=>`<path d="M14 16Q14 40 130 42Q246 40 246 16Z" fill="url(#${side})"/><ellipse cx="130" cy="16" rx="116" ry="15" fill="url(#${top})"/>${extra}<ellipse cx="104" cy="11" rx="52" ry="4" fill="#fff" opacity=".13"/>`;
const grill=`<g stroke="#1a0904" stroke-width="5" stroke-linecap="round" opacity=".55"><path d="M48 12l26 9M90 6l36 13M140 5l38 13M190 8l28 10"/></g>`;
const LAY={
 bunB:{h:48,t:30,d:`<path d="M18 18Q18 46 130 47Q242 46 242 18Z" fill="url(#zBun)"/><ellipse cx="130" cy="18" rx="112" ry="14" fill="url(#zCut)"/><ellipse cx="130" cy="18" rx="108" ry="12" fill="none" stroke="#c98a45" stroke-width="2" opacity=".5"/>`},
 res:{h:44,t:29,d:disc("zBeef","zMeatS",grill+`<g fill="#2a1007"><circle cx="70" cy="18" r="2.5"/><circle cx="165" cy="20" r="2"/><circle cx="205" cy="15" r="2.5"/></g>`)},
 res2:{h:44,t:29,d:disc("zBeef","zMeatS",grill)},
 pollo:{h:46,t:30,d:`<path d="M10 17Q12 42 130 44Q248 42 250 17Z" fill="url(#zChkS)"/><ellipse cx="130" cy="16" rx="120" ry="16" fill="url(#zChk)"/><g fill="#ffd58a" opacity=".9"><circle cx="48" cy="16" r="5"/><circle cx="78" cy="9" r="6"/><circle cx="112" cy="15" r="5"/><circle cx="150" cy="8" r="6"/><circle cx="188" cy="14" r="5"/><circle cx="216" cy="18" r="4"/><circle cx="96" cy="23" r="4"/><circle cx="168" cy="23" r="4"/></g><ellipse cx="104" cy="10" rx="50" ry="4" fill="#fff" opacity=".18"/>`},
 cerdo:{h:44,t:29,d:disc("zPork","zMeatS",grill+`<g fill="#f3c9a8" opacity=".75"><ellipse cx="66" cy="16" rx="5" ry="2.5"/><ellipse cx="120" cy="22" rx="4" ry="2"/><ellipse cx="176" cy="12" rx="5" ry="2.5"/><ellipse cx="210" cy="20" rx="4" ry="2"/></g>`)},
 queso:{h:38,t:9,d:`<path d="M14 8H246L238 14Q234 32 226 32Q219 32 217 17L172 18Q168 36 158 36Q149 36 147 18L94 18Q90 29 82 29Q74 29 72 17L22 15Z" fill="url(#zChs)"/><path d="M14 8H246L238 14L22 15Z" fill="#ffe9a6"/>`},
 tocineta:{h:30,t:10,d:`<path d="M20 12q18-10 36 0t36 0 36 0 36 0 36 0 36 0v8q-18 10-36 0t-36 0-36 0-36 0-36 0-36 0z" fill="url(#zBac)"/><path d="M20 15q18-8 36 0t36 0 36 0 36 0 36 0 36 0" stroke="#f8c2ae" stroke-width="3" fill="none" opacity=".85"/>`},
 huevo:{h:34,t:11,d:`<path d="M26 18Q30 4 92 6Q130 0 176 6Q236 4 236 18Q232 30 168 28Q130 34 90 28Q24 32 26 18Z" fill="url(#zWht)"/><ellipse cx="138" cy="15" rx="30" ry="11" fill="url(#zYolk)"/><ellipse cx="130" cy="11" rx="10" ry="3.5" fill="#fff" opacity=".6"/>`},
 maduro:{h:28,t:10,d:`<g stroke="#8e4410" stroke-width="2.5"><ellipse cx="66" cy="14" rx="48" ry="10" fill="url(#zMad)"/><ellipse cx="194" cy="14" rx="48" ry="10" fill="url(#zMad)"/><ellipse cx="130" cy="13" rx="48" ry="10" fill="url(#zMad)"/></g><g fill="#5a2a0a" opacity=".35"><ellipse cx="120" cy="12" rx="22" ry="3"/><ellipse cx="60" cy="13" rx="18" ry="3"/><ellipse cx="200" cy="13" rx="18" ry="3"/></g>`},
 pina:{h:26,t:8,d:`<ellipse cx="130" cy="13" rx="96" ry="11" fill="url(#zPina)" stroke="#c98a10" stroke-width="2"/><ellipse cx="130" cy="13" rx="24" ry="4.5" fill="#3a1c0a" opacity=".55"/><g stroke="#e8a81c" stroke-width="1.5" opacity=".6"><path d="M60 13h40M160 13h40M130 4v5M130 17v5"/></g>`},
 aguacate:{h:28,t:9,d:`<g stroke="#2f5414" stroke-width="2.5">${[54,96,138,180].map((x,i)=>`<path d="M${x} ${16-i%2} q24-14 52-2 q-24 14-52 2z" fill="url(#zAvo)"/>`).join("")}</g>`},
 tomate:{h:26,t:8,d:[66,130,194].map(x=>`<ellipse cx="${x}" cy="13" rx="46" ry="10" fill="url(#zTom)"/><g fill="#ffd2a6" opacity=".9"><ellipse cx="${x-16}" cy="12" rx="5" ry="2"/><ellipse cx="${x+14}" cy="14" rx="5" ry="2"/><ellipse cx="${x}" cy="10" rx="4" ry="1.6"/></g>`).join("")},
 cebolla:{h:22,t:5,d:`<g fill="none" stroke-width="5"><ellipse cx="82" cy="11" rx="38" ry="7" stroke="#b678e0"/><ellipse cx="160" cy="11" rx="42" ry="7" stroke="#a064cf"/><ellipse cx="122" cy="11" rx="22" ry="4.5" stroke="#d9b3f2"/></g>`},
 lechuga:{h:36,t:10,d:`<path d="M6 16q12-12 24 0t24 0 24 0 24 0 24 0 24 0 24 0 24 0 24 0 24 2l-6 10q-12 10-24 2t-24 0-24 0-24 0-24 0-24 0-24 0-24 0-24-2z" fill="url(#zLet)"/><path d="M12 15q12-9 24 0t24 0 24 0 24 0 24 0 24 0 24 0 24 0 24 0" stroke="#c6f59a" stroke-width="3" fill="none" opacity=".8"/>`},
 bunT:{h:92,t:78,d:`<path d="M14 78Q8 6 130 4Q252 6 246 78Q130 92 14 78Z" fill="url(#zTop)"/><path d="M20 76Q130 88 240 76" stroke="#7a3a12" stroke-width="3" fill="none" opacity=".6"/><ellipse cx="96" cy="26" rx="52" ry="14" fill="#fff" opacity=".18"/><g>${[[76,32],[118,20],[158,30],[200,44],[100,48],[142,52],[62,56],[184,62],[124,70]].map(([x,y])=>`<ellipse cx="${x}" cy="${y+1.5}" rx="6" ry="2.6" fill="#7a3a12" opacity=".35"/><ellipse cx="${x}" cy="${y}" rx="6" ry="2.6" fill="#fff6dc"/>`).join("")}</g>`}
};
const ORDER=["bunB","base","queso","tocineta","huevo","maduro","pina","aguacate","tomate","cebolla","lechuga"];

/* ---------- tabla de carne (360 x 280) ---------- */
const SIDE={
 chimichurri:{x:58,y:150,d:`<ellipse cy="12" rx="28" ry="10" fill="#000" opacity=".35"/><path d="M-27 0Q-25 20 0 21Q25 20 27 0Z" fill="url(#zBowl)"/><ellipse rx="27" ry="9" fill="#efe3cf"/><ellipse cy="1" rx="23" ry="7" fill="url(#zChimi)"/><g fill="#c0392b"><circle cx="-8" r="1.6"/><circle cx="7" cy="2" r="1.6"/></g><g fill="#1f4a10"><circle cx="-2" cy="2" r="1.5"/><circle cx="12" r="1.3"/><circle cx="-14" cy="2" r="1.3"/></g>`},
 papasalada:{x:98,y:214,d:[[-18,0],[2,-6],[20,2],[-2,10]].map(([x,y])=>`<ellipse cx="${x}" cy="${y+4}" rx="12" ry="5" fill="#000" opacity=".3"/><circle cx="${x}" cy="${y}" r="12" fill="url(#zPot)"/><circle cx="${x-3}" cy="${y-4}" r="1.2" fill="#fff"/><circle cx="${x+4}" cy="${y-1}" r="1" fill="#fff"/>`).join("")},
 arepa:{x:180,y:238,d:`<ellipse cy="6" rx="38" ry="13" fill="#000" opacity=".3"/><ellipse rx="38" ry="15" fill="url(#zArepa)"/><g stroke="#8a5a20" stroke-width="3" opacity=".45" stroke-linecap="round"><path d="M-20 -4l10 8M-2 -8l12 10M16 -6l10 8"/></g><rect x="-8" y="-6" width="16" height="9" rx="3" fill="#fff4b8"/>`},
 aguacate:{x:266,y:214,d:`<ellipse cy="8" rx="30" ry="9" fill="#000" opacity=".3"/>${[-16,-5,6,17].map((x,i)=>`<path d="M${x-10} ${4-i} q10-18 22-4 q-10 12-22 4z" fill="url(#zAvo)" stroke="#2f5414" stroke-width="2"/>`).join("")}`},
 papafrancesa:{x:302,y:148,d:`<ellipse cy="14" rx="34" ry="10" fill="#000" opacity=".35"/>${[[-24,4,-30],[-14,-2,-12],[-4,0,8],[6,-4,-20],[14,2,22],[22,-2,-6],[-18,8,14],[2,8,-28],[18,8,4]].map(([x,y,r])=>`<rect x="${x-4}" y="${y-16}" width="8" height="30" rx="2" transform="rotate(${r} ${x} ${y})" fill="url(#zFry)" stroke="#b8741f" stroke-width="1"/>`).join("")}`},
 yuca:{x:250,y:78,d:`<ellipse cy="10" rx="34" ry="9" fill="#000" opacity=".3"/>${[[-20,0,-10],[-6,-3,6],[8,0,-6],[20,2,10]].map(([x,y,r])=>`<rect x="${x-8}" y="${y-8}" width="16" height="22" rx="5" transform="rotate(${r+80} ${x} ${y})" fill="url(#zYuca)" stroke="#c48a2a" stroke-width="1.5"/>`).join("")}`},
 ensalada:{x:108,y:82,d:`<ellipse cy="12" rx="32" ry="10" fill="#000" opacity=".35"/><path d="M-31 0Q-29 22 0 23Q29 22 31 0Z" fill="url(#zBowl)"/><ellipse rx="31" ry="10" fill="#efe3cf"/><g><ellipse cx="-10" cy="-2" rx="14" ry="7" fill="url(#zLet)"/><ellipse cx="10" cy="-1" rx="14" ry="7" fill="url(#zLet)"/><circle cx="-4" cy="-3" r="5" fill="url(#zTom)"/><circle cx="12" cy="-4" r="4.5" fill="url(#zTom)"/><ellipse cx="2" cy="2" rx="8" ry="3" fill="none" stroke="#b678e0" stroke-width="2.5"/></g>`}
};
const MEAT={
 churrasco:`<ellipse cx="182" cy="168" rx="80" ry="26" fill="#000" opacity=".4" filter="url(#zSoft)"/><path d="M108 150Q100 110 160 102Q232 94 254 128Q266 168 218 186Q150 206 116 182Q106 168 108 150Z" fill="url(#zSteak)"/><path d="M118 176Q150 200 216 184Q252 170 254 136" stroke="#f0d3a6" stroke-width="6" fill="none" opacity=".75" stroke-linecap="round"/><g stroke="#1a0904" stroke-width="6" stroke-linecap="round" opacity=".6"><path d="M128 128l40 34M156 112l48 40M190 106l46 38M124 156l28 22"/></g><ellipse cx="160" cy="122" rx="40" ry="9" fill="#fff" opacity=".12" transform="rotate(-8 160 122)"/>`,
 costillas:`<ellipse cx="182" cy="172" rx="86" ry="26" fill="#000" opacity=".4" filter="url(#zSoft)"/>${[118,146,174,202,230].map(x=>`<rect x="${x+6}" y="88" width="10" height="26" rx="5" fill="#f3e6cf" stroke="#c9b38c" stroke-width="1.5"/>`).join("")}<path d="M104 120Q180 96 258 120L262 170Q182 196 100 172Z" fill="url(#zRib)"/>${[134,162,190,218].map(x=>`<path d="M${x} 112L${x+2} 182" stroke="#3a1006" stroke-width="3" opacity=".55"/>`).join("")}<path d="M110 124Q180 102 254 124" stroke="#ffb07a" stroke-width="4" fill="none" opacity=".5"/><g fill="#f6ebdc" opacity=".8"><ellipse cx="150" cy="140" rx="2.5" ry="1.4"/><ellipse cx="200" cy="150" rx="2.5" ry="1.4"/><ellipse cx="230" cy="136" rx="2.5" ry="1.4"/><ellipse cx="176" cy="162" rx="2.5" ry="1.4"/></g>`
};
const board=`<ellipse cx="180" cy="166" rx="174" ry="104" fill="#000" opacity=".45" filter="url(#zSoft)"/><ellipse cx="180" cy="160" rx="172" ry="102" fill="url(#zWood)"/><ellipse cx="180" cy="152" rx="168" ry="96" fill="url(#zWoodT)"/><g fill="none" stroke="#5a361c" stroke-width="2" opacity=".28"><path d="M40 130Q180 80 320 130"/><path d="M30 165Q180 115 330 165"/><path d="M50 200Q180 150 310 200"/></g>`;

/* ---------- datos (precios de ejemplo) ---------- */
const CFG={
 burger:{t:"Arma tu hamburguesa",name:"Hamburguesa armada",
  groups:[
   {id:"base",t:"1. Escoge la carne",hint:"obligatorio",type:"one",items:[["res","Res a la brasa",22900],["pollo","Pollo a la brasa",19900],["cerdo","Cerdo y chorizo",21900],["doble","Doble carne de res",29900]]},
   {id:"extra",t:"2. Agrégale",hint:"opcional",type:"many",items:[["queso","Queso cheddar",3000],["tocineta","Tocineta",4000],["huevo","Huevo frito",2500],["maduro","Maduro",3000],["pina","Piña asada",2500],["aguacate","Aguacate",4000]]},
   {id:"veg",t:"3. Vegetales",hint:"toca para quitar",type:"remove",items:[["tomate","Tomate",0],["cebolla","Cebolla morada",0],["lechuga","Lechuga",0]]},
   {id:"sal",t:"4. Salsas",hint:"hasta 3",type:"many",max:3,items:[["rosada","Rosada",0],["bbq","BBQ",0],["chimi","Chimichurri",0],["ajo","Ajo",0],["pinas","Piña",0],["picante","Picante",0]]},
   {id:"combo",t:"5. ¿En combo?",type:"many",items:[["combo","Papas a la francesa + limonada",9000]]}
  ]},
 carne:{t:"Arma tu carne",name:"",
  groups:[
   {id:"base",t:"1. Escoge el corte",hint:"obligatorio",type:"one",items:[["churrasco","Churrasco 350 g",34900],["costillas","Costillas BBQ (media rack)",32900]]},
   {id:"term",t:"2. Término",hint:"obligatorio",type:"one",only:"churrasco",items:[["azul","Azul",0],["medio","Medio",0],["tres","Tres cuartos",0],["bien","Bien asado",0]]},
   {id:"side",t:"3. Acompañantes",hint:"cada uno suma",type:"many",items:[["chimichurri","Chimichurri",2000],["papasalada","Papa salada",4000],["arepa","Arepa",3000],["aguacate","Aguacate",5000],["papafrancesa","Papa francesa",6000],["yuca","Yuca frita",6000],["ensalada","Ensalada",5000]]}
  ]}
};
const DEF={burger:{base:"res",extra:[],veg:[],sal:[],combo:[]},carne:{base:"churrasco",term:"medio",side:[]}};

let kind=null,st=null,shown=[],closed=false,busy=false;
const clone=o=>JSON.parse(JSON.stringify(o));
const grp=id=>CFG[kind].groups.find(x=>x.id===id);
const item=(gid,k)=>grp(gid).items.find(i=>i[0]===k);
function price(){let p=0;for(const gr of CFG[kind].groups){if(gr.only&&st.base!==gr.only)continue;const v=st[gr.id];if(gr.type==="one")p+=item(gr.id,v)[2];else if(gr.type==="many")v.forEach(k=>p+=item(gr.id,k)[2])}return p}

/* ---------- dibujo ---------- */
function burgerKeys(s,closedB){const ks=[];ORDER.forEach(k=>{
  if(k==="bunB")ks.push(k);
  else if(k==="base"){if(s.base==="doble")ks.push("res","queso2","res2");else ks.push(s.base)}
  else if(["tomate","cebolla","lechuga"].includes(k)){if(!s.veg.includes(k))ks.push(k)}
  else if(s.extra.includes(k))ks.push(k)});
 if(closedB)ks.push("bunT");return ks}
LAY.queso2=LAY.queso;
function burgerSVG(s,closedB,animate){
 const ks=burgerKeys(s,closedB);let y=376,h="";
 h+=`<ellipse cx="130" cy="378" rx="128" ry="14" fill="#000" opacity=".5" filter="url(#zSoft)"/><ellipse cx="130" cy="372" rx="124" ry="12" fill="#3b3330"/><ellipse cx="130" cy="369" rx="118" ry="9" fill="#4d4440"/>`;
 ks.forEach((k,i)=>{const L=LAY[k];const top=y-L.h;const anim=animate&&!shown.includes(k)?` class="bdrop" style="animation-delay:${animate===2?0:0}s"`:"";
  h+=`<g transform="translate(0 ${top})"><g${anim} filter="url(#zSh)">${L.d}</g></g>`;y-=L.t});
 return {svg:`<svg viewBox="-10 78 280 318" role="img" aria-label="Tu hamburguesa"><ellipse cx="130" cy="250" rx="150" ry="120" fill="url(#zGlow)" opacity=".25"/>${h}</svg>`,ks}
}
function carneSVG(s,animate){
 let h=board+MEAT[s.base];
 if(s.base==="churrasco"&&s.term){const tt={azul:"AZUL",medio:"MEDIO",tres:"3/4",bien:"BIEN"}[s.term];h+=`<g><path d="M236 150V96" stroke="#e9d3a8" stroke-width="3"/><path d="M236 96h40l-8 9 8 9h-40z" fill="#ff6a1a"/><text x="252" y="109" text-anchor="middle" font-family="DM Sans,sans-serif" font-weight="800" font-size="11" fill="#1a0d05">${tt}</text></g>`}
 CFG.carne.groups[2].items.forEach(([k])=>{if(!s.side.includes(k))return;const S=SIDE[k];const a=animate&&!shown.includes(k)?' class="bpop"':"";h+=`<g transform="translate(${S.x} ${S.y})"><g${a}>${S.d}</g></g>`});
 return {svg:`<svg viewBox="0 30 360 250" role="img" aria-label="Tu plato">${h}</svg>`,ks:[...s.side]}
}
function art(animate){const r=kind==="burger"?burgerSVG(st,closed,animate):carneSVG(st,animate);g("bldArt").innerHTML=r.svg;shown=r.ks}

/* ---------- miniaturas de opciones ---------- */
function mini(gid,k){
 if(kind==="burger"){const key=gid==="base"?(k==="doble"?"res":k):k;const L=LAY[key];if(!L||gid==="sal"||gid==="combo")return"";return `<svg viewBox="0 -6 260 ${L.h+12}" aria-hidden="true">${L.d}</svg>`}
 if(gid==="side"){const S=SIDE[k];return `<svg viewBox="-45 -30 90 60" aria-hidden="true">${S.d}</svg>`}
 if(gid==="base")return `<svg viewBox="95 85 175 115" aria-hidden="true">${MEAT[k]}</svg>`;
 return"";
}
function opts(){
 g("bldOpts").innerHTML=CFG[kind].groups.map(gr=>{
  if(gr.only&&st.base!==gr.only)return"";
  const v=st[gr.id],cnt=gr.max?` · ${v.length} de ${gr.max}`:"";
  return `<h3>${gr.t}${gr.hint?`<em>${gr.hint}${cnt}</em>`:""}</h3><div class="bchips">`+gr.items.map(([k,n,p])=>{
   const on=gr.type==="one"?v===k:gr.type==="remove"?!v.includes(k):v.includes(k);
   const sub=gr.type==="remove"?(on?"Incluido":"Sin "+n.toLowerCase()):p?(gr.type==="one"?cop(p):"+"+cop(p)):"";
   return `<button class="bchip${gr.id==="combo"?" wide":""}${gr.type==="remove"&&!on?" off":""}" data-g="${gr.id}" data-k="${k}" aria-pressed="${on}">${mini(gr.id,k)}<span><b>${n}</b>${sub?`<small>${sub}</small>`:""}</span></button>`}).join("")+`</div>`}).join("");
}
function info(delta){
 const p=price();g("bldP").textContent=cop(p);g("bldAddP").textContent=cop(p);
 g("bldD").textContent=delta?(delta>0?"+ ":"− ")+cop(Math.abs(delta)):"";
 g("bldTag").textContent=kind==="burger"?item("base",st.base)[1]:(st.base==="churrasco"?"Término "+item("term",st.term)[1].toLowerCase():"Costillas BBQ");
}
function render(delta,animate=true){opts();info(delta);art(animate)}

/* ---------- abrir, tocar, agregar ---------- */
function open(k){kind=k;st=clone(DEF[k]);shown=[];closed=false;busy=false;g("bldT").textContent=CFG[k].t;
 g("bldAdd").classList.remove("ok");g("bldAddT").textContent="Agregar al pedido";g("bld").classList.remove("hide");document.body.style.overflow="hidden";g("bldOpts").parentElement.scrollTop=0;render(0,false);g("bldX").focus()}
function close(){g("bld").classList.add("hide");document.body.style.overflow=""}
g("bldX").onclick=close;
document.addEventListener("keydown",e=>{if(e.key==="Escape"&&!g("bld").classList.contains("hide"))close()});
g("bldOpts").addEventListener("click",e=>{const b=e.target.closest(".bchip");if(!b||busy)return;
 const gr=grp(b.dataset.g),k=b.dataset.k,before=price();
 if(gr.type==="one")st[gr.id]=k;
 else{const a=st[gr.id],i=a.indexOf(k);if(i>=0)a.splice(i,1);else{if(gr.max&&a.length>=gr.max){b.animate&&b.animate([{transform:"translateX(-6px)"},{transform:"translateX(6px)"},{transform:"none"}],{duration:250});return}a.push(k)}}
 if(kind==="burger"&&gr.id==="base")shown=shown.filter(x=>!["res","res2","queso2","pollo","cerdo"].includes(x));
 if(kind==="carne"&&gr.id==="base"&&k==="churrasco"&&!st.term)st.term="medio";
 render(price()-before)});
function details(){const d=[];
 if(kind==="burger"){st.extra.forEach(k=>d.push("+ "+item("extra",k)[1]));st.veg.forEach(k=>d.push("SIN "+item("veg",k)[1].toLowerCase()));
  if(st.sal.length)d.push("Salsas: "+st.sal.map(k=>item("sal",k)[1].toLowerCase()).join(", "));if(st.combo.length)d.push("COMBO: papas a la francesa + limonada")}
 else{if(st.base==="churrasco")d.push("Término: "+item("term",st.term)[1].toLowerCase());st.side.forEach(k=>d.push("+ "+item("side",k)[1]));if(!st.side.length)d.push("Sin acompañantes")}
 return d}
g("bldAdd").onclick=()=>{if(busy)return;busy=true;
 const nm=kind==="burger"?"Hamburguesa armada · "+item("base",st.base)[1]:item("base",st.base)[1]+" armado";
 const id="x"+Date.now().toString(36);
 window.BM.P.push([id,"arma",nm,"Armado por el cliente",price(),"","",details()]);
 if(kind==="burger"){closed=true;art(true)}
 g("bldAdd").classList.add("ok");g("bldAddT").textContent=kind==="burger"?"¡Agregada a tu pedido!":"¡Agregado a tu pedido!";
 setTimeout(()=>{window.BM.add(id);close();const bar=g("bar");if(bar){bar.classList.remove("bump");void bar.offsetWidth;bar.classList.add("bump")}},1150)};

/* ---------- portada de la sección ---------- */
document.querySelectorAll("[data-build]").forEach(b=>{b.onclick=()=>{const M=window.BM;if(M&&M.isOut&&M.isOut("arma:"+b.dataset.build)){M.toast&&M.toast("Se agotó por hoy");return}open(b.dataset.build)}});
const tb=g("armaBurger"),tc=g("armaCarne");
if(tb)tb.outerHTML=burgerSVG({base:"res",extra:["queso","tocineta"],veg:[],sal:[],combo:[]},true,false).svg.replace('<svg ','<svg id="armaBurger" ');
if(tc)tc.outerHTML=carneSVG({base:"churrasco",term:"medio",side:["chimichurri","arepa","papafrancesa","aguacate"]},false).svg.replace('<svg ','<svg id="armaCarne" ');
}
