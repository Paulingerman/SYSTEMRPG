import React, { useState } from 'react';

interface LoginScreenProps {
  onLogin: (email: string, password: string) => void;
  onNavigateToSignUp: () => void;
  authSuccess?: string | null;
  authError?: string | null;
}

const LoginScreen: React.FC<LoginScreenProps> = ({ onLogin, onNavigateToSignUp, authSuccess, authError }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (email.trim() && password.trim()) {
      onLogin(email.trim(), password.trim());
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-900">
      <div className="w-full max-w-md p-8 space-y-8 bg-gray-800 rounded-2xl shadow-2xl">
        <div className="text-center">
          <h1 className="text-4xl font-bold text-purple-400 tracking-wider font-mono">
            Mestre de RPG Gemini
          </h1>
          <p className="mt-2 text-gray-400">Seu companheiro de campanha com IA</p>
        </div>

        {authSuccess && (
            <div className="bg-green-900/50 border-l-4 border-green-500 text-green-300 p-4 text-center" role="alert">
                <p>{authSuccess}</p>
            </div>
        )}

        {authError && (
            <div className="bg-red-900/50 border-l-4 border-red-500 text-red-300 p-4 text-center" role="alert">
                <p>{authError}</p>
            </div>
        )}

        <form className="mt-8 space-y-6" onSubmit={handleSubmit}>
          <div className="rounded-md shadow-sm -space-y-px">
            <div>
              <label htmlFor="email-address" className="sr-only">
                Endereço de e-mail
              </label>
              <input
                id="email-address"
                name="email"
                type="email"
                autoComplete="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="appearance-none rounded-t-lg relative block w-full px-3 py-3 border border-gray-700 bg-gray-900 placeholder-gray-500 text-white focus:outline-none focus:ring-purple-500 focus:border-purple-500 focus:z-10 text-lg"
                placeholder="Endereço de e-mail"
              />
            </div>
            <div>
              <label htmlFor="password" className="sr-only">
                Senha
              </label>
              <input
                id="password"
                name="password"
                type="password"
                autoComplete="current-password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="appearance-none rounded-b-lg relative block w-full px-3 py-3 border border-gray-700 bg-gray-900 placeholder-gray-500 text-white focus:outline-none focus:ring-purple-500 focus:border-purple-500 focus:z-10 text-lg"
                placeholder="Senha"
              />
            </div>
          </div>


          <div>
            <button
              type="submit"
              className="group relative w-full flex justify-center py-3 px-4 border border-transparent text-lg font-medium rounded-lg text-white bg-purple-600 hover:bg-purple-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-gray-800 focus:ring-purple-500 transition-all duration-300 ease-in-out transform hover:scale-105"
            >
              Entrar no Reino
            </button>
          </div>
        </form>
         <p className="mt-6 text-center text-sm text-gray-400">
            Não tem uma conta?{' '}
            <button onClick={onNavigateToSignUp} className="font-medium text-purple-400 hover:text-purple-300 focus:outline-none">
                Cadastre-se
            </button>
        </p>
      </div>
    </div>
  );
};

export default LoginScreen;
