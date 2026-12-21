import {Link,NavLink} from 'react-router-dom';
import {useMediaConsent,setMediaAllowed} from '../hooks/useMediaConsent';
import {useBehaviorConsent,chooseBehavior} from '../hooks/useBehavior';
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
  ['O que outras pessoas veem', <>Seu nome, foto, capa, bio, número de seguidores, notas e comentários aparecem no perfil público. Quem segue você também pode ver suas avaliações em Seguindo. O aviso de spoiler oculta o texto até o clique, mas não torna o comentário privado. Favoritos e destaques só ficam públicos se você habilitar essa opção em Preferências.</>],
  ['O que fica privado', <>Listas personalizadas começam privadas. Em Listas personalizadas, “Exibir no perfil” torna públicos o nome e os filmes atuais e futuros da lista. Use “Retirar do perfil” para ocultá-la novamente. Só você pode consultar Quero assistir, o histórico de atividade e a relação de perfis que segue. Você pode deixar de seguir alguém pelo perfil dessa pessoa.</>],
  ['Histórico e listas', <>Ao usar uma conta, registramos os filmes que você abre, as alterações nas listas e as avaliações para compor Minha atividade. Não inclua dados sensíveis em comentários públicos.</>],
  ['Serviços externos', <>O navegador busca capas nos servidores de imagens e fontes no Google Fonts. Esses serviços recebem dados técnicos da conexão, como o endereço IP. O player de trailer só é carregado após você permitir mídia externa nas <Link to="/cookies">preferências de cookies</Link>.</>],
  ['Avaliações e moderação', <>O comentário da sua avaliação é público. Participantes podem denunciá-lo à moderação, que pode remover o texto sem apagar sua nota.</>],
  ['Diagnóstico opcional', <>Com a análise autorizada, o PostHog pode receber eventos de visita e o Sentry, falhas de exibição na página inicial e no catálogo sem busca. Os eventos não incluem sua avaliação ou termos pesquisados. Esses provedores recebem dados técnicos da conexão e têm retenção própria.</>],
  ['Análise opcional de navegação', <>Com autorização neste navegador, o CineCatalog registra cliques e faixas de rolagem de visitantes na página inicial e no catálogo sem busca. O relatório agrupa posições em uma grade e reproduz a sequência de ações, sem capturar a tela. As amostras não incluem nome, conta, endereço de página, IP, campos digitados ou comentários. São excluídas após sete dias na próxima limpeza horária. Você pode interromper a coleta em <Link to="/cookies">Preferências de cookies</Link>.</>],
  ['Seus controles', <>Nas configurações é possível corrigir seus dados, excluir a conta e abrir Preferências para escolher a visibilidade dos favoritos. Você pode editar ou excluir comentários na ficha do filme. Consulte também os <a href="https://www.gov.br/anpd/pt-br/assuntos/titular-de-dados/direito-dos-titulares">direitos dos titulares na ANPD</a>.</>],
];
function Preferences(){
  const allowed=useMediaConsent(),analytics=useBehaviorConsent();
  return <><p>Você pode usar o catálogo sem permitir trailers incorporados.</p>
    <section><h2>Sessão da conta</h2><p>Os cookies essenciais de acesso e renovação são enviados ao servidor para manter o login. O JavaScript não pode lê-los. A sessão pode ser renovada por até 30 dias após o login ou a última renovação. Sair da conta encerra a sessão neste navegador.</p></section>
    <section><h2>Trailers do YouTube</h2><p>Permitir mídia externa conecta seu navegador ao YouTube quando a página contém um trailer. A preferência vale por até 180 dias neste navegador. Você pode alterá-la aqui a qualquer momento.</p>
    <fieldset><legend>Permitir o carregamento de mídia externa?</legend>
      <label><input type="radio" name="media" checked={!allowed} onChange={()=>setMediaAllowed(false)}/> Não permitir</label>
      <label><input type="radio" name="media" checked={allowed} onChange={()=>setMediaAllowed(true)}/> Permitir</label>
    </fieldset><p role="status">{allowed?'Mídia externa permitida.':'Mídia externa bloqueada.'}</p></section>
    <section><h2>Mapa de cliques e rolagem</h2><p>Opcional e desligado por padrão. A escolha fica no armazenamento local deste navegador. Nenhuma imagem da tela é gravada. Sinais de não rastrear do navegador têm prioridade. Quando configurados, PostHog e Sentry também recebem eventos de acesso e falhas nas páginas públicas de início e catálogo, sem busca, após sua permissão.</p>
      <fieldset><legend>Permitir análise de navegação como visitante?</legend>
      <label><input type="radio" name="analytics" checked={!analytics} onChange={()=>chooseBehavior(false)}/>Não permitir</label>
      <label><input type="radio" name="analytics" checked={analytics} onChange={()=>chooseBehavior(true)}/>Permitir análise</label></fieldset></section></>;
}
export default function Legal({privacy:privatePage=false,cookies=false}){
  const sections=privatePage?privacy:terms;
  return <div className={styles.frame}><nav className={styles.documents} aria-label="Documentos do CineCatalog"><strong>Informações</strong>
      <NavLink to="/termos">Termos de uso</NavLink><NavLink to="/privacidade">Privacidade</NavLink><NavLink to="/cookies">Preferências de cookies</NavLink></nav>
    <article className={styles.legal}><header><p>CineCatalog · Informações</p><h1>{cookies?'Preferências de cookies':privatePage?'Política de privacidade':'Termos de uso'}</h1><small>Atualizado em 13 de dezembro de 2026</small></header>
    {cookies?<Preferences/>:<><nav aria-label="Nesta página"><strong>Nesta página</strong><ol>{sections.map(([title],i)=><li key={title}><a href={'#sec-'+(i+1)}>{title}</a></li>)}</ol></nav>
      {sections.map(([title,body],i)=><section key={title} id={'sec-'+(i+1)}><h2>{i+1}. {title}</h2><p>{body}</p></section>)}</>}
    {privatePage && import.meta.env.VITE_PRIVACY_EMAIL && <p>Contato sobre dados pessoais: <a href={'mailto:'+import.meta.env.VITE_PRIVACY_EMAIL}>{import.meta.env.VITE_PRIVACY_EMAIL}</a>.</p>}
  </article></div>;
}
