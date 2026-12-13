import { useEffect, useRef, useId } from 'react';
import { createPortal } from 'react-dom';
import { X } from 'lucide-react';
import styles from './Modal.module.css';

const Modal = ({
  isOpen,
  onClose,
  title,
  children,
  size = 'md',
  closeOnOverlayClick = true,
}) => {
  const modalRef = useRef(null);

  const titleId = useId();
  useEffect(() => {
    if (!isOpen) return;
    const dialog = modalRef.current;
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    dialog.showModal?.();
    return () => {
      dialog.close?.();
      document.body.style.overflow = previous;
    };
  }, [isOpen]);

  if (!isOpen) return null;

  const handleOverlayClick = (e) => {
    if (closeOnOverlayClick && e.target === e.currentTarget) {
      onClose();
    }
  };

  return createPortal(
    <dialog ref={modalRef} className={styles.overlay} onClick={handleOverlayClick}
      onCancel={event => {event.preventDefault(); onClose();}} aria-labelledby={titleId}>
      <div
        className={`${styles.modal} ${styles[size]}`}
      >
        <header className={styles.header}>
          {title && (
            <h3 id={titleId} className={styles.title}>
              {title}
            </h3>
          )}
          <button 
            type="button" 
            className={styles.closeButton} 
            onClick={onClose}
            aria-label="Fechar modal"
          >
            <X size={20} />
          </button>
        </header>
        <div className={styles.body}>{children}</div>
      </div>
    </dialog>,
    document.body
  );
};

export default Modal;
