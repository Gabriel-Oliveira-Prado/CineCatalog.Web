import {useEffect, useState} from 'react';

// Ignora pequenas oscilações do toque e mantém a navegação acessível quando o menu está aberto.
export function useHeaderScroll(route) {
  const [position,setPosition]=useState({hidden:false, scrolled:false});
  useEffect(()=>{
    let last=Math.max(0,window.scrollY);
    setPosition({hidden:false,scrolled:last>60});
    function scroll(){
      const y=Math.max(0,window.scrollY);
      if(y>10 && Math.abs(y-last)<8) return;
      const hidden=y>80 && y>last && !document.querySelector('dialog[open]') && document.activeElement?.tagName!=='INPUT';
      last=y;
      setPosition(prev=>prev.hidden===hidden && prev.scrolled===(y>60)?prev:{hidden,scrolled:y>60});
    }
    window.addEventListener('scroll',scroll,{passive:true});
    return ()=>window.removeEventListener('scroll',scroll);
  },[route]);
  return position;
}
