import {afterEach,describe,expect,it} from 'vitest';
import {mediaAllowed,setMediaAllowed} from './useMediaConsent';

// Usa o cookie real do ambiente de teste para cobrir valor ausente, inválido e revogação.
describe('Consentimento para mídia externa',()=>{
  afterEach(()=>{document.cookie='cine_media=; Path=/; Max-Age=0';});
  it('bloqueia por padrão e não aceita versões desconhecidas',()=>{
    expect(mediaAllowed()).toBe(false);
    document.cookie='cine_media=v2:on; Path=/';
    expect(mediaAllowed()).toBe(false);
    expect(()=>setMediaAllowed('on')).toThrow();
  });
  it('persiste somente uma escolha explícita e permite revogar',()=>{
    setMediaAllowed(true); expect(mediaAllowed()).toBe(true);
    setMediaAllowed(false); expect(mediaAllowed()).toBe(false);
  });
});
