/* Brasa Mayor · versión de muestra para la Vitrina de JC Motion
   Misma forma que la conexión en vivo, pero todo se queda en este navegador:
   no se conecta a la base de datos del restaurante real. La carta y la app
   del dueño se hablan entre sí con localStorage y BroadcastChannel. */
(function(){
 const KEY='brasa-mayor-v1',CK='brasa-vitrina-'+KEY;
 const clone=v=>v==null?v:JSON.parse(JSON.stringify(v));
 const ch={};let latest={};
 try{const c=JSON.parse(localStorage.getItem(CK)||'null');if(c)latest=c}catch(e){}
 let bc=null;try{bc=new BroadcastChannel('brasa-vitrina')}catch(e){}
 const fire=k=>(ch[k]||[]).forEach(f=>{try{f()}catch(e){console.error(e)}});
 const reload=()=>{try{const c=JSON.parse(localStorage.getItem(CK)||'null');if(c)latest=c}catch(e){}fire(KEY)};
 if(bc)bc.onmessage=reload;
 addEventListener('storage',e=>{if(e.key===CK)reload()});
 function get(key,def){if(key!==KEY){try{const v=localStorage.getItem(key);if(v!=null)return JSON.parse(v)}catch(e){}return def}return clone(latest)||def}
 function set(key,val){if(key!==KEY){try{localStorage.setItem(key,JSON.stringify(val))}catch(e){}return}
  latest=clone(val);try{localStorage.setItem(CK,JSON.stringify(latest))}catch(e){}if(bc)bc.postMessage(KEY)}
 function on(key,cb){(ch[key]=ch[key]||[]).push(cb)}
 function ready(fn){setTimeout(fn,0)}
 function onStatus(fn){fn('ok')}
 window.BrasaStore={get,set,on,ready,onStatus,KEY};
 setTimeout(()=>fire(KEY),0);
})();
