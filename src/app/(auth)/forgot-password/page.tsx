import { Metadata } from 'next';
import { ForgotPasswordForm } from '@/components/auth/ForgotPasswordForm';

export const metadata: Metadata = {
  title: 'Recuperar Senha | Financial Dashboard',
  description: 'Recupere sua senha',
};

export default function ForgotPasswordPage() {
  return <ForgotPasswordForm />;
}