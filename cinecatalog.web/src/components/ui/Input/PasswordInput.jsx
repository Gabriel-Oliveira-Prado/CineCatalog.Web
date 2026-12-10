import { forwardRef, useId, useState } from 'react';
import { Eye, EyeOff } from 'lucide-react';
import Input from './Input';
import styles from './Input.module.css';

const PasswordInput = forwardRef(({ visibilityLabel = 'senha', ...props }, ref) => {
  const id = useId();
  const [visible, setVisible] = useState(false);
  const Icon = visible ? EyeOff : Eye;
  return <Input {...props} ref={ref} id={id} type={visible ? 'text' : 'password'} rightIcon={
    <button className={styles.eyeButton} type="button" aria-controls={id}
      aria-label={`${visible ? 'Ocultar' : 'Exibir'} ${visibilityLabel}`}
      onClick={() => setVisible(previous => !previous)}>
      <Icon size={20} aria-hidden="true" />
    </button>
  } />;
});

PasswordInput.displayName = 'PasswordInput';
export default PasswordInput;
