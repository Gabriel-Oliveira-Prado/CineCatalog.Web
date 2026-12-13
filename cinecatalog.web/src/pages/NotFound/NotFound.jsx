import { Link } from 'react-router-dom';
import { Button } from '../../components/ui';
import styles from './NotFound.module.css';

const messages = {
  0: ['Sem conexão', 'Confira sua internet e tente carregar a página de novo.'],
  400: ['Endereço inválido', 'Confira o link ou procure o título no catálogo.'],
  401: ['Sua sessão terminou', 'Entre novamente para continuar de onde parou.'],
  403: ['Acesso restrito', 'Esta página não está disponível para a sua conta.'],
  404: ['Cena não encontrada', 'Esta página não existe ou mudou de endereço. Você pode voltar ao início ou procurar um filme no catálogo.'],
  429: ['Uma pausa na sessão', 'Recebemos muitos pedidos em pouco tempo. Aguarde um instante antes de tentar de novo.'],
  500: ['A projeção parou', 'Ocorreu um erro ao carregar esta página. Tente novamente em instantes.'],
  502: ['Sinal interrompido', 'Não foi possível obter uma resposta do servidor. Tente novamente em instantes.'],
  503: ['Intervalo na sessão', 'O serviço está temporariamente indisponível. Tente novamente em alguns minutos.'],
  504: ['A sessão atrasou', 'O servidor demorou a responder. Tente carregar a página novamente.'],
};
const missing = {
  filme: ['Filme não encontrado', 'O filme não está mais disponível neste endereço. Procure pelo título no catálogo.'],
  perfil: ['Perfil não encontrado', 'Confira o link do perfil. A conta pode não estar mais disponível.'],
};

// As mensagens são locais: respostas internas e detalhes de exceções nunca entram na página.
export default function ErrorPage({ status = 404, resource, retry }) {
  const code = Object.hasOwn(messages, status) ? Number(status) : 500;
  const [title, description] = (code === 404 && missing[resource]) || messages[code];
  const again = code === 0 || code === 429 || code >= 500;
  return <section role="alert" className={styles.page}>
    <title>{title} | CineCatalog</title>
    <div className={styles.film} aria-hidden="true">
      <div className={styles.frame}><span>{code || 'OFF'}</span></div>
    </div>
    <div className={styles.copy}>
      <p className={styles.label}>{code ? 'Erro ' + code : 'Offline'}</p>
      <h1>{title}</h1>
      <p>{description}</p>
      <div className={styles.actions}>
        {again ? <Button onClick={() => retry ? retry() : window.location.reload()}>Tentar novamente</Button>
          : code === 401 ? <Link to="/login">Entrar</Link> : <Link to="/catalogo">Ver catálogo</Link>}
        <Link to="/">Voltar ao início</Link>
      </div>
    </div>
  </section>;
}
