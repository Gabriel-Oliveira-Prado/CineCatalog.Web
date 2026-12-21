import {render,screen} from '@testing-library/react';
import {expect,it} from 'vitest';
import RatingBadge from './RatingBadge';

it('mantém a nota pessoal visível sem confundi-la com a média dos favoritos',()=>{
  render(<><RatingBadge personal value={4}/><RatingBadge value={3.5}/></>);
  expect(screen.getByRole('img',{name:'Nota do perfil: B'})).toHaveTextContent('B');
  expect(screen.getByRole('img',{name:'Nota média: B'})).toBeVisible();
});
