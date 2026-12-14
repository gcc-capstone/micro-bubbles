import AuthForm, { type ScreenProps } from '../../components/AuthForm';
import { register } from '../services/auth';

export default function Register(props: ScreenProps) {
  return (
    <AuthForm {...props} registering submit={(email, password, name) => register(name, email, password)} />
  );
}
