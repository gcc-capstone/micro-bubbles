import AuthForm, { type ScreenProps } from '../../components/AuthForm';
import { login } from '../services/auth';

export default function Login(props: ScreenProps) {
  return <AuthForm {...props} registering={false} submit={login} />;
}
