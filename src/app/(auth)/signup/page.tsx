import { Metadata } from 'next';
import { SignupForm } from '@/components/auth/SignupForm';

export const metadata: Metadata = {
  title: 'Cadastro | Financial Dashboard',
  description: 'Crie sua conta',
};

export default function SignupPage() {
  return <SignupForm />;
}