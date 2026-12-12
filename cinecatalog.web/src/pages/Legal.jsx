import {Link} from 'react-router-dom';
import {useMediaConsent,setMediaAllowed} from '../hooks/useMediaConsent';
import styles from './Legal.module.css';

// Documentos próprios do CineCatalog: cada seção tem endereço direto e descreve recursos disponíveis.
const terms = [
  ['O serviço', <>O CineCatalog é um catálogo para descobrir filmes, organizar listas e publicar avaliações. Não hospedamos os filmes nem vendemos assinaturas das plataformas indicadas.</>],
  ['Sua conta', <>Use um nome e e-mail próprios, mantenha a senha em sigilo e revise os dados nas configurações. Não use a identidade de outra pessoa nem tente acessar contas ou áreas sem autorização.</>],
  ['Avaliações e convivência', <>Publique comentários de sua autoria. Não compartilhe dados pessoais de terceiros, ameaças, spam ou material que você não tem direito de publicar. Você pode editar ou apagar a sua avaliação na página do filme.</>],
  ['Créditos e disponibilidade', <>Imagens e fichas vêm do <a href="https://www.themoviedb.org/">TMDB</a>. As opções de “Onde assistir” podem mudar conforme o país e a data. Confira catálogo, preço e condições no próprio serviço antes de assinar.</>],
  ['Encerramento e privacidade', <>Você pode encerrar a conta nas configurações. A <Link to="/privacidade">Política de privacidade</Link> explica quais informações são públicas e como controlar os seus dados.</>],
];
const privacy = [
  ['Conta e autenticação', <>Usamos seu nome, e-mail e informações de autenticação para manter sua conta. O e-mail não é exibido no perfil público. Cookies essenciais identificam e renovam sua sessão.</>],
  ['O que outras pessoas veem', <>Seu nome, foto, bio, notas e comentários aparecem no perfil público. Seus favoritos só são exibidos se essa opção estiver habilitada nas configurações. A lista Quero assistir e o histórico de atividade não são públicos.</>],
  ['Histórico e listas', <>Ao usar uma conta, registramos os filmes que você abre, as alterações nas listas e as avaliações para compor Minha atividade. Não inclua dados sensíveis em comentários públicos.</>],
  ['Serviços externos', <>O navegador busca capas nos servidores de imagens e fontes no Google Fonts. Esses serviços recebem dados técnicos da conexão, como o endereço IP. O player de trailer só é carregado após você permitir mídia externa nas <Link to="/cookies">preferências de cookies</Link>.</>],
  ['Seus controles', <>Nas configurações é possível corrigir seus dados, alterar a publicidade dos favoritos e excluir a conta. Você pode editar ou excluir comentários na ficha do filme. Consulte também os <a href="https://www.gov.br/anpd/pt-br/assuntos/titular-de-dados/direito-dos-titulares">direitos dos titulares na ANPD</a>.</>],
];
function Preferences(){
  const allowed=useMediaConsent();
  return <><p>Você pode usar o catálogo sem permitir trailers incorporados.</p>
    <section><h2>Sessão da conta</h2><p>Os cookies essenciais de acesso e renovação são enviados ao servidor para manter o login. O JavaScript não pode lê-los. Sair da conta encerra a sessão neste navegador.</p></section>
    <section><h2>Trailers do YouTube</h2><p>Permitir mídia externa conecta seu navegador ao YouTube quando a página contém um trailer. A preferência vale por até 180 dias neste navegador. Você pode alterá-la aqui a qualquer momento.</p>
    <fieldset><legend>Permitir o carregamento de mídia externa?</legend>
      <label><input type="radio" name="media" checked={!allowed} onChange={()=>setMediaAllowed(false)}/> Não permitir</label>
      <label><input type="radio" name="media" checked={allowed} onChange={()=>setMediaAllowed(true)}/> Permitir</label>
    </fieldset><p role="status">{allowed?'Mídia externa permitida.':'Mídia externa bloqueada.'}</p></section></>;
}
export default function Legal({privacy:privatePage=false,cookies=false}){
  const sections=privatePage?privacy:terms;
  return <article className={styles.legal}><header><p>CineCatalog · Informações</p><h1>{cookies?'Preferências de cookies':privatePage?'Política de privacidade':'Termos de uso'}</h1></header>
    {cookies?<Preferences/>:<><nav aria-label="Nesta página"><strong>Nesta página</strong><ol>{sections.map(([title],i)=><li key={title}><a href={'#sec-'+(i+1)}>{title}</a></li>)}</ol></nav>
      {sections.map(([title,body],i)=><section key={title} id={'sec-'+(i+1)}><h2>{title}</h2><p>{body}</p></section>)}</>}
    {privatePage && import.meta.env.VITE_PRIVACY_EMAIL && <p>Contato sobre dados pessoais: <a href={'mailto:'+import.meta.env.VITE_PRIVACY_EMAIL}>{import.meta.env.VITE_PRIVACY_EMAIL}</a>.</p>}
    <aside><Link to="/termos">Termos de uso</Link><Link to="/privacidade">Privacidade</Link><Link to="/cookies">Cookies</Link></aside>
  </article>;
}
