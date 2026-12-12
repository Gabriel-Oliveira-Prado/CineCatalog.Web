import { useSyncExternalStore } from 'react';

const cookie='cine_media';
const event='cinecatalog:media-preference';
// Só reconhece a versão e os valores previstos. Sem escolha válida, nenhum player externo é carregado.
export function mediaAllowed() {
  return document.cookie.split(';').some(part=>part.trim()===cookie+'=v1:on');
}
export function setMediaAllowed(allow) {
  if(typeof allow!=='boolean') throw new TypeError('Preferência de mídia inválida.');
  document.cookie=cookie+'=v1:'+(allow?'on':'off')+'; Path=/; Max-Age=15552000; SameSite=Lax'+(location.protocol==='https:'?'; Secure':'');
  window.dispatchEvent(new Event(event));
}
function subscribe(callback) {
  window.addEventListener(event,callback); window.addEventListener('focus',callback);
  return ()=>{window.removeEventListener(event,callback);window.removeEventListener('focus',callback);};
}
export const useMediaConsent=()=>useSyncExternalStore(subscribe,mediaAllowed,()=>false);
