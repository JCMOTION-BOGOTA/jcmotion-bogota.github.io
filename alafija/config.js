// JC Motion · configuración compartida (catálogo y app del dueño)
// La clave "publishable" es pública por diseño: la seguridad la ponen las reglas de la base de datos.
window.JCM = {
  url: 'https://lxfgrcqcprmiamnzgaob.supabase.co',
  key: 'sb_publishable_yhcg4S3vNKsLTMPeUpSuxQ_PI_jjlpl',
  slug: 'alafija',
  envioGratisDesde: 70000,
  envio: 8000
};
window.JCM.fmt = n => '$' + Math.round(n || 0).toLocaleString('es-CO');
window.JCM.store = (k, v) => { try { if (v === undefined) return localStorage.getItem(k); if (v === null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch (e) { return null; } };
