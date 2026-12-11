import { Link } from 'react-router-dom';

export default function Legal({ privacy = false }) {
  return <article style={{maxWidth:'65ch', lineHeight:1.75, margin:'2rem auto'}}>
    <h1>{privacy ? 'Privacidade' : 'Termos de uso'}</h1>
    {privacy ? <>
      <h2>Dados da conta</h2>
      <p>Seu perfil público mostra nome, avatar, filmes avaliados, notas e comentários. Os favoritos só aparecem se você permitir nas configurações. Seu e-mail e a lista Quero assistir não são públicos. Quando você entra na conta, registramos os filmes que abre e as alterações nas listas e avaliações em Minha atividade. Esse histórico é privado e é apagado com a conta. Cookies de sessão permitem entrar e renovar o acesso.</p>
      <h2>Catálogo e serviços externos</h2>
      <p>A API consulta o TMDb para buscas e disponibilidade regional. Ao carregar capas, fontes ou trailers, o navegador se conecta aos respectivos serviços, que recebem dados técnicos como o endereço IP.</p>
      <h2>Controle dos seus dados</h2>
      <p>Nas <Link to="/configuracoes"><u>configurações da conta</u></Link> você pode corrigir dados, controlar a visibilidade dos favoritos e excluir a conta. Nas páginas dos filmes você pode editar e apagar avaliações e favoritos. Evite incluir dados pessoais nos comentários públicos.</p>
      {import.meta.env.VITE_PRIVACY_EMAIL && <p>Para pedidos de acesso, correção ou eliminação, escreva para <a href={'mailto:' + import.meta.env.VITE_PRIVACY_EMAIL}>{import.meta.env.VITE_PRIVACY_EMAIL}</a>.</p>}
      <p><a href="https://www.gov.br/anpd/pt-br/assuntos/titular-de-dados/direito-dos-titulares"><u>Conheça os direitos do titular na ANPD</u></a>.</p>
    </> : <>
      <p>Use o CineCatalog para descobrir filmes e compartilhar avaliações próprias. Respeite os direitos autorais, a privacidade e as outras pessoas da comunidade.</p>
      <h2>Avaliações e acesso</h2><p>Mantenha sua senha em sigilo. Você pode editar ou excluir suas avaliações e encerrar sua conta nas configurações.</p>
      <h2>Onde assistir</h2><p>As ofertas variam por região e data. Confirme preço e condições na plataforma antes de contratar. Os links abrem serviços de terceiros.</p>
      <Link to="/privacidade"><u>Consultar a política de privacidade</u></Link>
    </>}
  </article>;
}
