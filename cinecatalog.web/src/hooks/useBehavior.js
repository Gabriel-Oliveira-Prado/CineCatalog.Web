import {useEffect,useSyncExternalStore} from 'react';
import { observePublicPage } from '../services/observability';
const key='cinecatalog:behavior:v2',event='cinecatalog:behavior-change';
export function allowed(){
  try{return localStorage.getItem(key)==='on' && navigator.doNotTrack!=='1' && navigator.globalPrivacyControl!==true;}catch{return false;}
}
export function chooseBehavior(on){
  try {if(on)localStorage.setItem(key,'on');else localStorage.removeItem(key);} finally {window.dispatchEvent(new Event(event));}
}
function subscribe(cb){window.addEventListener(event,cb);window.addEventListener('storage',cb);return()=>{window.removeEventListener(event,cb);window.removeEventListener('storage',cb);};}
export const useBehaviorConsent=()=>useSyncExternalStore(subscribe,allowed,()=>false);
export function startSampling(path,send){
  if(!allowed() || !['/','/catalogo'].includes(path) || !window.crypto?.randomUUID)return ()=>{};
  const visit=crypto.randomUUID(),start=Date.now();let step=0,lastScroll=-1;
  const bin=n=>Math.min(9,Math.max(0,Math.floor(n*10)));
  function record(action,x,y){
    const seconds=Math.floor((Date.now()-start)/1000);
    if(!allowed()||location.pathname!==path||location.search||document.querySelector('dialog[open]')||step>=80||seconds>1800)return;
    send({visit,step:++step,page:path==='/'?'home':'catalog',device:innerWidth<=700?'mobile':'desktop',action,x,y,seconds});
  }
  function click(e){if(!e.isTrusted||!e.detail||!e.target.closest?.('main')||e.target.closest('form,input,textarea,[contenteditable]'))return;
    record('click',bin(e.clientX/innerWidth),bin((scrollY+e.clientY)/document.documentElement.scrollHeight));}
  function scroll(){const y=bin(scrollY/Math.max(1,document.documentElement.scrollHeight-innerHeight));if(y!==lastScroll){lastScroll=y;record('scroll',0,y);}}
  window.addEventListener('click',click,true);window.addEventListener('scroll',scroll,{passive:true});
  return()=>{window.removeEventListener('click',click,true);window.removeEventListener('scroll',scroll);};
}
export function useBehavior(path,guest){
  const consent=useBehaviorConsent();
  useEffect(()=>{
    if(!consent||!guest)return;
    const stopObserving = observePublicPage(path, allowed);
    const abort=new AbortController();
    const stop=startSampling(path,p=>{
      fetch((import.meta.env.VITE_API_URL||'')+'/api/behavior',{method:'POST',credentials:'omit',referrerPolicy:'no-referrer',signal:abort.signal,
        headers:{'Content-Type':'application/json','X-Cine-Consent':'behavior-v1'},body:JSON.stringify(p)}).catch(()=>{});
    });
    return()=>{stopObserving?.();stop();abort.abort();};
  },[path,guest,consent]);
}
