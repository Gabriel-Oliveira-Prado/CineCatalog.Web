import { forwardRef, useId } from 'react';
import styles from './Input.module.css';

const Input = forwardRef(({
  label,
  error,
  type = 'text',
  leftIcon = null,
  rightIcon = null,
  className = '',
  id,
  ...props
}, ref) => {
  const generated = useId();
  const inputId = id || generated;

  return (
    <div className={`${styles.container} ${error ? styles.hasError : ''} ${className}`}>
      {label && (
        <label htmlFor={inputId} className={styles.label}>
          {label}
        </label>
      )}
      <div className={styles.wrapper}>
        {leftIcon && <span className={styles.leftIcon}>{leftIcon}</span>}
        <input
          ref={ref}
          type={type}
          id={inputId}
          aria-invalid={!!error}
          aria-describedby={error ? inputId + '-error' : undefined}
          className={`${styles.input} ${leftIcon ? styles.hasLeftIcon : ''} ${rightIcon ? styles.hasRightIcon : ''}`}
          {...props}
        />
        {rightIcon && <span className={styles.rightIcon}>{rightIcon}</span>}
      </div>
      {error && <span id={inputId + '-error'} className={styles.errorText} role="alert">{error}</span>}
    </div>
  );
});

Input.displayName = 'Input';

export default Input;
