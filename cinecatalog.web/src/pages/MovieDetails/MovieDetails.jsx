import TextareaAutosize from 'react-textarea-autosize';
import { ReportButton } from './ReportButton';
/** Carrega a ficha do filme e integra listas pessoais, avaliações, streaming e trailer. */
import { useScreenDirectory } from '../../context/ScreenDirectory';
import { useState, useEffect, useRef, useId } from 'react';
import { useParams, Link, useLocation } from 'react-router-dom';
import { useInfiniteQuery, useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import FilmSeries from './FilmSeries';
import ErrorPage from '../NotFound/NotFound';
import ReviewText from '../../components/ReviewText';
import Discussion, {Mention, TagPicker} from '../Community/Discussion';
import CompactCount from '../../components/CompactCount';
import { ListPicker } from '../Community/Lists';
import { Clock, Calendar, Film, Edit, Trash2, Heart, ArrowLeft, Play } from 'lucide-react';
import { confirmAction } from '../../utils/confirmAction';
import { toast } from 'react-hot-toast';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { useFavorites } from '../../hooks/useFavorites';
import { Button, Modal, Spinner, Skeleton } from '../../components/ui';
import {avatarSource} from '../../utils/avatarSource';
import styles from './MovieDetails.module.css';
import ReviewTimestamp from './ReviewTimestamp';
import WatchlistButton from './WatchlistButton';
import WatchedButton from './WatchedButton';
import {useMediaConsent,setMediaAllowed} from '../../hooks/useMediaConsent';
import CastPanel from './CastPanel';
import { Grade, GradePicker } from '../../components/Grade/Grade';

const commentLimit = 2000;

function CommentField({ value, onChange, placeholder }) {
  const id = useId();
  return <>
    <TextareaAutosize minRows={3} maxRows={9} aria-label="Comentário" aria-describedby={id} placeholder={placeholder}
      value={value} onChange={e => onChange(e.target.value)}
      className={styles.commentTextarea} maxLength={commentLimit} />
    {value.length > 0 && <progress className={styles.progress} aria-label="Caracteres usados" value={value.length} max={commentLimit}/>}
    <small className={styles.counter} id={id}>{value.length}/{commentLimit} caracteres</small>
  </>;
}

function validComment(value) {
  if (!/[^\s\p{Cf}]/u.test(value)) {
    if (!value.trim()) return true;
    toast.error('Use texto visível ou envie somente a nota.');
    return false;
  }
  if (value.length > commentLimit || /\p{Cc}/u.test(value.replace(/[\t\r\n]/g, ''))) {
    toast.error('Use até 2.000 caracteres, sem caracteres de controle.');
    return false;
  }
  return true;
}

const MovieDetails = () => {
  const directory=useScreenDirectory();
  const canLog=!directory || directory.find("/perfil/atividade")?.allowed;
  const allowMedia=useMediaConsent();
  const { id } = useParams();
  const queryClient = useQueryClient();
  const { user, isAuthenticated } = useAuth();

  // Estados locais
  const [ratingInput, setRatingInput] = useState(0);
  const [commentInput, setCommentInput] = useState('');
  const [tag,setTag] = useState(null);
  const [editTag,setEditTag] = useState(null);
  const social = isAuthenticated && user && (!directory || directory.visible('/seguindo'));
  const [spoiler, setSpoiler] = useState(false);
  const [editSpoiler, setEditSpoiler] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [editingReview, setEditingReview] = useState(null);
  const [editRating, setEditRating] = useState(0);
  const [editComment, setEditComment] = useState('');
  const [heartPulse, setHeartPulse] = useState(0);
  const location = useLocation();
  const [isPlayModalOpen, setIsPlayModalOpen] = useState(location.state?.showProviders === true);

  // A ficha não precisa aguardar os comentários.
  const { data: movie, isLoading, isError, error, refetch } = useQuery({
    queryKey: ['movie', id],
    staleTime: 60_000,
    queryFn: async () => {
      const response = await api.get(`/api/films/${id}`);
      return response.data;
    },
  });

  const conversation = new URLSearchParams(location.search).get('conversa');
  const target = useQuery({
    queryKey:['conversation',id,conversation], enabled:!!conversation, retry:false, gcTime:0,
    queryFn:async ({signal})=>(await api.get('/api/films/'+id+'/reviews/'+encodeURIComponent(conversation),{signal})).data,
  });
  const comments = useInfiniteQuery({
    queryKey: ['film-reviews', id, user?.id ?? 'guest'], gcTime:0,
    enabled: !!movie && (isAuthenticated || movie.reviewsCount > 0),
    initialPageParam: null,
    queryFn: async ({ pageParam, signal }) => (await api.get('/api/films/' + id + '/reviews',
      { params: { cursor: pageParam }, signal })).data,
    getNextPageParam: last => last.nextCursor ?? undefined,
  });

  // 2. Busca lista de favoritos do usuário para saber se este filme está favoritado
  const lastOpen = useRef(null);
  useEffect(() => {
    const key = user?.id && movie?.id === id ? user.id + ':' + id : null;
    if (!canLog || !key || lastOpen.current === key) return;
    lastOpen.current = key;
    api.post(`/api/me/activity/opened/${id}`).catch(() => {
      if (lastOpen.current === key) lastOpen.current = null;
    });
  }, [id, movie?.id, user?.id, canLog]);
  const { data: favorites = [] } = useFavorites();

  // 3. Busca a disponibilidade de streaming sob demanda quando o modal for aberto
  const credits = useQuery({
    queryKey: ['credits', id],
    enabled: Boolean(movie?.cast || movie?.director),
    staleTime: 6 * 60 * 60 * 1000,
    retry: false,
    queryFn: async ({signal}) => (await api.get('/api/Movies/' + id + '/cast?includeDirection=true', {signal})).data,
  });

  const { data: streamingAvailability, isLoading: isStreamingLoading, isError: streamingFailed, refetch: retryStreaming } = useQuery({
    queryKey: ['streaming-platforms', id],
    queryFn: async () => {
      const response = await api.get(`/api/Movies/${id}/streaming-platforms`);
      return response.data;
    },
    enabled: isPlayModalOpen,
  });

  const isFavorited = favorites.some((fav) => fav.id === id);

  // Mutation: Alternar Favorito
  const toggleFavoriteMutation = useMutation({
    mutationFn: async () => {
      if (isFavorited) {
        await api.delete(`/api/Favorites/${id}`);
      } else {
        await api.post(`/api/Favorites/${id}`);
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['favorites'] });
      queryClient.invalidateQueries({ queryKey: ['social-profile', user?.id] });
      queryClient.invalidateQueries({ queryKey: ['recommendations', user?.id] });
      toast.success(isFavorited ? 'Removido dos favoritos!' : 'Adicionado aos favoritos!');
    },
    onError: (err) => {
      toast.error(err.message || 'Erro ao atualizar favoritos.');
    },
  });

  function refreshReviewData() {
    queryClient.resetQueries({ queryKey: ['film-reviews', id] });
    queryClient.invalidateQueries({ queryKey:['conversation',id] });
    queryClient.invalidateQueries({ queryKey:['feed'] });
    queryClient.invalidateQueries({ queryKey: ['recommendations', user?.id] });
    queryClient.invalidateQueries({ queryKey: ['social-profile', user?.id] });
    queryClient.invalidateQueries({ queryKey: ['watchlist', user?.id] });
    queryClient.invalidateQueries({ queryKey: ['movie', id] });
    queryClient.invalidateQueries({ queryKey: ['movies'] });
    queryClient.invalidateQueries({ queryKey: ['favorites', user?.id] });
    queryClient.invalidateQueries({ queryKey: ['review-activity', user?.id] });
  }

  // Mutation: Criar Avaliação
  const addReviewMutation = useMutation({
    mutationFn: async (newReview) => {
      const response = await api.post(`/api/Movies/${id}/reviews`, newReview);
      return response.data;
    },
    onSuccess: () => {
      refreshReviewData();
      setCommentInput('');
      setTag(null);
      setSpoiler(false);
      setRatingInput(0);
      toast.success('Avaliação enviada com sucesso!');
    },
    onError: (err) => {
      toast.error(err.message || 'Erro ao enviar avaliação.');
    },
  });

  // Mutation: Editar Avaliação
  const updateReviewMutation = useMutation({
    mutationFn: async ({ reviewId, updatedFields }) => {
      const response = await api.put(`/api/Movies/${id}/reviews/${reviewId}`, updatedFields);
      return response.data;
    },
    onSuccess: () => {
      refreshReviewData();
      setIsEditing(false);
      setEditingReview(null);
      toast.success('Avaliação atualizada!');
    },
    onError: (err) => {
      toast.error(err.message || 'Erro ao atualizar avaliação.');
    },
  });

  // Mutation: Excluir Avaliação
  const deleteReviewMutation = useMutation({
    mutationFn: async (reviewId) => {
      await api.delete(`/api/Movies/${id}/reviews/${reviewId}`);
    },
    onSuccess: () => {
      refreshReviewData();
      toast.success('Avaliação removida.');
    },
    onError: (err) => {
      toast.error(err.message || 'Erro ao excluir avaliação.');
    },
  });

  // Helper para converter link comum do YouTube para embed iframe
  const getYouTubeEmbedUrl = (url) => {
    if (!url) return null;
    let videoId = null;

    try {
      const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|&v=)([^#&?]*).*/;
      const match = url.match(regExp);

      if (match && /^[\w-]{11}$/.test(match[2])) {
        videoId = match[2];
      }
    } catch (e) {
      console.error('Erro ao extrair ID do trailer:', e);
    }

    return videoId ? `https://www.youtube-nocookie.com/embed/${videoId}` : null;
  };

  // Verifica se o usuário logado já avaliou este filme
  const userReview = comments.data?.pages[0]?.viewerReview;
  const publicReviews = comments.data?.pages.flatMap(p => p.items) ?? [];
  const pinned = target.data?.id === conversation && !target.isError ? target.data : null;
  const reviews = [pinned, userReview?.id !== pinned?.id && userReview,
    ...publicReviews.filter(r=>r?.id && r.id !== pinned?.id)].filter(Boolean);
  const waitingReviews = (isAuthenticated || movie?.reviewsCount > 0) && comments.isPending;
  const linked = useRef(null);
  useEffect(()=>{
    if (pinned && !waitingReviews) linked.current?.scrollIntoView({block:'center'});
  },[pinned,waitingReviews]);

  const handleAddReviewSubmit = (e) => {
    e.preventDefault();
    if (!ratingInput) {
      toast.error('Selecione uma nota de S a F.');
      return;
    }
    if (!validComment(commentInput)) return;
    addReviewMutation.mutate({
      rating: ratingInput,
      comment: commentInput.trim(),
      hasSpoiler: spoiler,
      mentionId: tag?.id,
    });
  };

  const handleEditClick = (review) => {
    setEditingReview(review);
    setEditRating(review.rating);
    setEditComment(review.comment);
    setEditSpoiler(Boolean(review.hasSpoiler));
    setEditTag(review.mention ?? null);
    setIsEditing(true);
  };

  const handleEditSubmit = (e) => {
    e.preventDefault();
    if (!validComment(editComment)) return;
    updateReviewMutation.mutate({
      reviewId: editingReview.id,
      updatedFields: {
        rating: editRating,
        comment: editComment.trim(),
        hasSpoiler: editSpoiler,
        mentionId: editTag?.id,
      },
    });
  };

  const handleDeleteClick = async (reviewId) => {
    if (await confirmAction({
      title: 'Excluir avaliação?', text: 'Sua nota e seu comentário serão removidos.', confirm: 'Excluir avaliação',
    })) deleteReviewMutation.mutate(reviewId);
  };

  if (isLoading) {
    return (
      <div className={`page-fade-in ${styles.container}`}>
        <div className={styles.backLink}>
          <ArrowLeft size={16} />
          <span>Voltar para o Catálogo</span>
        </div>

        <section className={styles.banner}>
          <div className={styles.bannerOverlay}></div>
          <div className={styles.headerContent}>
            <div className={styles.posterWrapper}>
              <Skeleton variant="rect" height="345px" />
            </div>
            <div className={styles.mainInfo}>
              <Skeleton variant="title" width="60%" />
              <div style={{ display: 'flex', gap: '16px', marginTop: '16px', marginBottom: '16px' }}>
                <Skeleton variant="text" width="60px" />
                <Skeleton variant="text" width="80px" />
                <Skeleton variant="text" width="80px" />
              </div>
              <div style={{ display: 'flex', gap: '8px' }}>
                <Skeleton variant="text" width="80px" />
                <Skeleton variant="text" width="80px" />
              </div>
            </div>
          </div>
        </section>

        <div className={styles.bodyGrid}>
          <div className={styles.leftCol}>
            <div>
              <Skeleton variant="title" width="150px" />
              <Skeleton variant="text" width="100%" />
              <Skeleton variant="text" width="100%" />
              <Skeleton variant="text" width="80%" />
            </div>
            <div style={{ marginTop: '30px' }}>
              <Skeleton variant="title" width="150px" />
              <Skeleton variant="text" width="90%" />
            </div>
          </div>
          <div className={styles.rightCol}>
            <Skeleton variant="rect" height="200px" style={{ borderRadius: 'var(--border-radius-lg)', marginBottom: '20px' }} />
            <Skeleton variant="rect" height="150px" style={{ borderRadius: 'var(--border-radius-lg)' }} />
          </div>
        </div>
      </div>
    );
  }

  if (isError || !movie) return <ErrorPage status={error?.status ?? 404} resource="filme" retry={refetch}/>;

  const embedTrailerUrl = getYouTubeEmbedUrl(movie.trailerUrl);

  const getRatingStyle = (rating) => {
    const cleanRating = rating?.toString().replace('+', '').trim().toUpperCase();
    switch (cleanRating) {
      case 'L':
      case 'LIVRE':
        return { backgroundColor: '#00A859', color: '#FFFFFF' };
      case '10':
        return { backgroundColor: '#0F9FD7', color: '#FFFFFF' };
      case '12':
        return { backgroundColor: '#ECC31F', color: '#FFFFFF' };
      case '14':
        return { backgroundColor: '#E87C24', color: '#FFFFFF' };
      case '16':
        return { backgroundColor: '#E11A22', color: '#FFFFFF' };
      case '18':
        return { backgroundColor: '#1D1D1B', color: '#FFFFFF' };
      default:
        return { backgroundColor: 'var(--accent-color)', color: 'var(--text-dark)' };
    }
  };

  const streamingPlatforms = streamingAvailability?.platforms ?? [];

  return (
    <div className={`page-fade-in ${styles.container}`}>
      {/* Botão flutuante para voltar */}
      <Link to="/catalogo" className={styles.backLink}>
        <ArrowLeft size={16} />
        <span>Voltar para o Catálogo</span>
      </Link>

      {/* Banner de Cabeçalho decorativo */}
      <section className={styles.banner}>
        {movie.backdropUrl && (
          <img src={movie.backdropUrl} fetchPriority="high" alt="" className={styles.bannerBg} onError={e=>{e.currentTarget.hidden=true;}} key={movie.backdropUrl}/>
        )}
        <div className={styles.bannerOverlay}></div>

        <div className={styles.headerContent}>
          <div className={styles.posterWrapper}>
            {movie.imageUrl ? (
              <img src={movie.imageUrl} alt={movie.title} className={styles.poster} />
            ) : (
              <div className={styles.posterPlaceholder}>
                <Film size={48} />
                <span>Sem Foto</span>
              </div>
            )}
          </div>

          <div className={styles.mainInfo}>
            <h1 className={styles.title}>{movie.title}</h1>

            <div className={styles.metaRow}>
              {movie.rating && (
                <span className={styles.ratingBadge} style={getRatingStyle(movie.rating)}>{movie.rating}</span>
              )}
              <div className={styles.metaItem}>
                <Calendar size={16} />
                <span>{movie.releaseYear}</span>
              </div>
              <div className={styles.metaItem}>
                <Clock size={16} />
                <span>{movie.durationMinutes > 0 ? movie.durationMinutes + ' min' : 'Duração indisponível'}</span>
              </div>
              <div className={styles.scores} role="group" aria-label="Notas do filme">
                <div className={styles.scoreWrapper}>
                  <span>Média geral</span>
                  <Grade value={movie.averageRating} label="Nota média"/>
                  <CompactCount value={movie.reviewsCount} singular="avaliação" plural="avaliações"/>
                </div>
                {userReview && <div className={styles.scoreWrapper}>
                  Sua nota <Grade value={userReview.rating} label="Sua nota"/>
                </div>}
              </div>
            </div>

            {/* Favorito Button */}
            {isAuthenticated && (
              <div className={styles.saveActions}>
              {(!directory || directory.visible("/favoritos")) && <Button
                variant={isFavorited ? 'danger' : 'primary'}
                onClick={() => {
                  setHeartPulse((n) => n + 1);
                  toggleFavoriteMutation.mutate();
                }}
                leftIcon={
                  <Heart
                    key={heartPulse}
                    size={16}
                    fill={isFavorited ? 'currentColor' : 'none'}
                    className={heartPulse > 0 ? styles.heartPulse : undefined}
                  />
                }
                isLoading={toggleFavoriteMutation.isPending}
              >
                {isFavorited ? 'Favoritado' : 'Favoritar'}
              </Button>}
              {(!directory || directory.visible("/quero-assistir")) && <WatchlistButton movieId={id} />}
              {(!directory || directory.visible('/perfil/atividade')) && <WatchedButton key={'watched:'+id} movieId={id} userId={user?.id}/>}
              {(!directory || directory.visible('/listas')) && <ListPicker key={'lists:'+id} movieId={id} />}
              </div>
            )}

            <div className={styles.genres}>
              {movie.genres?.map((g) => (
                <span key={g.id} className={styles.genreTag}>
                  {g.name}
                </span>
              ))}
            </div>
          </div>

          {/* Botão de Play Grande e Redondo Transparente no canto direito */}
          <button 
            className={styles.playButton} 
            onClick={() => setIsPlayModalOpen(true)} 
            title="Assistir Filme"
          >
            <Play size={28} fill="currentColor" style={{ marginLeft: '4px' }} />
          </button>
        </div>
      </section>

      {/* Corpo Detalhado */}
      <div className={styles.bodyGrid}>
        <div className={styles.leftCol}>
          {/* Sinopse */}
          <div>
            <h3 className={styles.sectionTitle}>Sinopse</h3>
            <p className={styles.synopsis}>
              {movie.synopsis || 'Nenhuma sinopse disponível para este filme.'}
            </p>
          </div>

          {/* Elenco */}
          {movie.cast && <CastPanel key={movie.id} movie={movie} query={credits}/>}
          <FilmSeries key={'series-' + movie.id} id={movie.id} />

          {/* Trailer (Vídeo Embed) */}
          {embedTrailerUrl && (
            <div>
              <h3 className={styles.sectionTitle}>Trailer Oficial</h3>
              {allowMedia ? <div className={styles.trailerWrapper}>
                <iframe
                  className={styles.trailerIframe}
                  src={embedTrailerUrl}
                  title={`Trailer de ${movie.title}`}
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                ></iframe>
              </div> : <div><p>O player do YouTube só se conecta se você permitir mídia externa neste navegador.</p><Button onClick={()=>setMediaAllowed(true)}>Permitir e carregar trailer</Button> <Link to="/cookies">Preferências de cookies</Link></div>}
            </div>
          )}
        </div>

        {/* Ficha Técnica Lateral */}
        <div className={styles.rightCol}>
          <div className={styles.detailCard}>
            <h3 style={{ fontSize: '1.2rem', marginBottom: '20px', fontFamily: 'var(--font-body)' }}>Ficha Técnica</h3>

            <div className={styles.technicalItem}>
              <p className={styles.techLabel}>Direção</p>
              <p className={styles.techVal}>{credits.data?.directors?.join(', ') || movie.director || 'Não informado'}</p>
            </div>

            <div className={styles.technicalItem}>
              <p className={styles.techLabel}>Ano de Lançamento</p>
              <p className={styles.techVal}>{movie.releaseYear}</p>
            </div>

            <div className={styles.technicalItem}>
              <p className={styles.techLabel}>Duração</p>
              <p className={styles.techVal}>{movie.durationMinutes} minutos</p>
            </div>

            <div className={styles.technicalItem}>
              <p className={styles.techLabel}>Classificação</p>
              <p className={styles.techVal}>{movie.rating || 'Livre'}</p>
            </div>
          </div>
        </div>

        {/* Seção de Comentários / Reviews */}
        <div className={styles.reviewsSection}>
          <h3 className={styles.sectionTitle}>Avaliações da Comunidade</h3>

          {/* Formulário para adicionar nova review */}
          {isAuthenticated ? (
            waitingReviews ? <p role="status">Consultando sua nota…</p> : comments.isError && !comments.data ? null : !userReview ? (
              <div className={styles.reviewFormCard}>
                <h4 style={{ marginBottom: '16px' }}>Sua avaliação</h4>
                <form onSubmit={handleAddReviewSubmit}>
                  <GradePicker value={ratingInput} onChange={setRatingInput} />

                  <CommentField value={commentInput} onChange={setCommentInput}
                    placeholder="Comentário opcional. O que achou do filme?" />
                  {social && <TagPicker person={tag} select={setTag}/>}
                  <label className={styles.spoilerCheck}><input type="checkbox" checked={spoiler}
                    onChange={event => setSpoiler(event.target.checked)}/>Este comentário contém spoiler</label>

                  <Button
                    type="submit"
                    variant="primary"
                    disabled={!ratingInput}
                    isLoading={addReviewMutation.isPending}
                  >
                    {addReviewMutation.isPending ? 'Enviando Avaliação' : 'Enviar Avaliação'}
                  </Button>
                </form>
              </div>
            ) : (
              <div style={{
                padding: '16px',
                backgroundColor: 'rgba(255, 255, 255, 0.02)',
                border: '1px solid rgba(255, 255, 255, 0.05)',
                borderRadius: 'var(--border-radius-lg)',
                marginBottom: '32px',
                fontSize: '0.9rem',
                color: 'var(--text-muted)'
              }}>
                Você já avaliou este filme. Você pode editar ou remover sua avaliação existente na lista abaixo.
              </div>
            )
          ) : (
            <div style={{
              padding: '20px',
              backgroundColor: 'rgba(0, 123, 181, 0.05)',
              border: '1px dashed rgba(0, 123, 181, 0.2)',
              borderRadius: 'var(--border-radius-lg)',
              textAlign: 'center',
              marginBottom: '32px'
            }}>
              <span style={{ marginRight: '8px', color: 'var(--text-muted)' }}>Quer deixar sua opinião?</span>
              <Link to="/login" style={{ color: 'var(--primary-color)', fontWeight: 700 }}>Faça Login</Link>
            </div>
          )}

          {/* Lista de Reviews */}
          {conversation && target.isError && <p role="status">Esta conversa não está mais disponível.</p>}
          <div className={styles.reviewList}>
            {waitingReviews ? <Skeleton height="84px" /> : comments.isError && !comments.data ? null : reviews.length === 0 ? (
              <p style={{ color: 'var(--text-muted)', fontStyle: 'italic' }}>
                Nenhuma avaliação escrita. Seja o primeiro a opinar!
              </p>
            ) : (
              reviews.map((review) => {
                const isOwner = review.userId === user?.id;

                return (
                  <div key={review.id} ref={pinned?.id===review.id?linked:null} className={styles.reviewCard}>
                    <div className={styles.reviewHeader}>
                      <div className={styles.author}>
                        <img
                          src={avatarSource(review.userAvatarUrl)}
                          alt={`Avatar de ${review.userName}`}
                          className={styles.reviewAvatar}
                          onError={(e) => { e.target.src = '/brand/apoio/avatar.svg'; }}
                        />
                        <div>
                          <p className={styles.reviewUser}>
                            <Link to={`/perfil/${review.userId}`}>{review.userName}</Link> {isOwner && <span style={{ fontSize: '0.75rem', color: 'var(--primary-color)', marginLeft: '4px', backgroundColor: 'rgba(0, 123, 181, 0.1)', padding: '2px 6px', borderRadius: '4px' }}>Você</span>}
                          </p>
                          <span className={styles.reviewMeta}>
                            Publicada em <ReviewTimestamp value={review.createdAt} />
                            {review.updatedAt && <> · Editada em <ReviewTimestamp value={review.updatedAt} withTime /></>}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className={styles.reviewGrade}><Grade value={review.rating}/></div>

                    <Mention person={review.mention}/>
                    <ReviewText key={review.updatedAt || review.id} review={review} className={styles.reviewComment}
                      actions={isOwner ? (
                        <div className={styles.reviewActions}>
                          <button
                            onClick={() => handleEditClick(review)}
                            className={styles.actionBtn}
                            title="Editar avaliação"
                          >
                            <Edit size={14} />
                            <span>Editar</span>
                          </button>
                          <button
                            onClick={() => handleDeleteClick(review.id)}
                            className={`${styles.actionBtn} ${styles.actionBtnDanger}`}
                            title="Excluir avaliação"
                          >
                            <Trash2 size={14} />
                            <span>Excluir</span>
                          </button>
                        </div>
                      ) : isAuthenticated && review.comment ? <ReportButton reviewId={review.id}/> : null} />
                    {social && review.comment && <Discussion key={user.id+':'+(pinned?.id===review.id)} review={review} highlighted={pinned?.id===review.id}/>}
                  </div>
                );
              })
            )}
          </div>
          {comments.isError ? <Button onClick={() => comments.refetch()}>Tentar carregar avaliações novamente</Button>
            : comments.hasNextPage && <Button isLoading={comments.isFetchingNextPage}
              onClick={() => comments.fetchNextPage()}>Mostrar mais avaliações</Button>}
        </div>
      </div>

      <FilmSeries key={'similar-' + movie.id} id={movie.id} similar />

      {/* Modal de Edição de Review */}
      <Modal
        isOpen={isEditing}
        onClose={() => {
          setIsEditing(false);
          setEditingReview(null);
        }}
        title="Editar Avaliação"
        size="md"
      >
        {editingReview && (
          <form onSubmit={handleEditSubmit}>
            <GradePicker value={editRating} onChange={setEditRating} />

            <CommentField value={editComment} onChange={setEditComment} placeholder="Edite seu comentário..." />
            {social && <TagPicker person={editTag} select={setEditTag}/>}
            <label className={styles.spoilerCheck}><input type="checkbox" checked={editSpoiler}
              onChange={event => setEditSpoiler(event.target.checked)}/>Este comentário contém spoiler</label>

            <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end' }}>
              <Button
                variant="cancel"
                onClick={() => {
                  setIsEditing(false);
                  setEditingReview(null);
                }}
              >
                Cancelar
              </Button>
              <Button
                type="submit"
                variant="primary"
                isLoading={updateReviewMutation.isPending}
              >
                Salvar Alterações
              </Button>
            </div>
          </form>
        )}
      </Modal>

      {/* Modal Onde Assistir (Play) */}
      <Modal
        isOpen={isPlayModalOpen}
        onClose={() => setIsPlayModalOpen(false)}
        title="Onde Assistir"
        size="sm"
      >
        <div className={styles.platformsContainer}>
          {isStreamingLoading ? (
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '30px 0', gap: '12px' }}>
              <Spinner size="md" variant="accent" />
              <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>Buscando plataformas atualizadas...</p>
            </div>
          ) : streamingFailed ? (
            <div role="status">
              <p>Não foi possível consultar as plataformas agora.</p>
              <Button onClick={() => retryStreaming()}>Tentar novamente</Button>
            </div>
          ) : streamingPlatforms.length > 0 ? (
            <>
              <p className={styles.platformsSubtitle}>Disponibilidade em {streamingAvailability.region} · {streamingAvailability.source}</p>
              <div className={styles.platformsList}>
                {streamingPlatforms.map((platform, idx) => (
                  <div key={idx} className={styles.platformItem}>
                    <span className={styles.platformName}>{platform.name}<small style={{display:'block'}}>{platform.availability}</small></span>
                    <a
                      href={platform.link || streamingAvailability.link}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={styles.platformPlayBtn}
                    >
                      <Play size={12} fill="currentColor" />
                      <span>Acessar</span>
                    </a>
                  </div>
                ))}
              </div>
            </>
          ) : (
            <div style={{ textAlign: 'center', padding: '20px 0' }}>
              <Film size={36} style={{ color: 'var(--text-muted)', marginBottom: '12px', opacity: 0.5 }} />
              <p style={{ color: 'var(--text-muted)' }}>Nenhuma oferta informada para este filme em {streamingAvailability?.region}.</p>
            </div>
          )}
        </div>
      </Modal>
    </div>
  );
};

export default MovieDetails;
