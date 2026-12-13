import { useState } from 'react';
import { Button, Input, Modal } from '../src/components/ui';
import ReviewText from '../src/components/ReviewText';
import StarRating from '../src/pages/MovieDetails/StarRating';

export default { title: 'CineCatalog/Interações' };

export const Acoes = () => <div style={{display:'flex', gap:12, flexWrap:'wrap'}}>
  <Button>Salvar alterações</Button>
  <Button variant="cancel">Cancelar</Button>
  <Button variant="danger">Remover capa</Button>
  <Button isLoading>Enviando</Button>
</div>;

export const Formulario = () => <Input label="Seu nome" error="Informe seu nome." />;

export const Spoiler = () => <ReviewText review={{hasSpoiler:true,comment:'O desfecho muda a forma de ver o primeiro ato.'}} />;

export function Avaliacao() {
  const [open, setOpen] = useState(false);
  const [score, setScore] = useState(0);
  return <>
    <Button onClick={() => setOpen(true)}>Avaliar filme</Button>
    <Modal isOpen={open} title="Sua avaliação" onClose={() => setOpen(false)}>
      <StarRating value={score} onChange={setScore}/>
      <Button variant="cancel" onClick={() => setOpen(false)}>Cancelar</Button>
    </Modal>
  </>;
}
