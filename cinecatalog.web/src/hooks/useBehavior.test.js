import {afterEach,expect,it,vi} from 'vitest';
import {allowed,chooseBehavior,startSampling} from './useBehavior';

afterEach(()=>{localStorage.clear();vi.unstubAllGlobals();window.history.replaceState({},'','/');});
it('não coleta por padrão e não começa em páginas de conta',()=>{
  const send=vi.fn();
  expect(allowed()).toBe(false);
  chooseBehavior(true);
  window.history.replaceState({},'','/configuracoes');
  const stop=startSampling('/configuracoes',send);
  window.dispatchEvent(new Event('scroll'));stop();
  expect(send).not.toHaveBeenCalled();
});
it('interrompe durante a visita quando a escolha é revogada',()=>{
  chooseBehavior(true);
  const send=vi.fn(),stop=startSampling('/',send);
  window.dispatchEvent(new Event('scroll'));
  expect(send).toHaveBeenCalledTimes(1);
  expect(send.mock.calls[0][0]).toEqual(expect.objectContaining({page:'home',action:'scroll',step:1}));
  chooseBehavior(false);expect(allowed()).toBe(false);stop();
});
