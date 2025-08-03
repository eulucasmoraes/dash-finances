import { Metadata } from 'next';
import { LoginForm } from '@/components/auth/LoginForm';

export const metadata: Metadata = {
  title: 'Login | Financial Dashboard',
  description: 'Faça login em sua conta',
};

export default function LoginPage() {
  return <LoginForm />;
}