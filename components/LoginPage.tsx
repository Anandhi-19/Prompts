
import React from 'react';
import { AspvionLogo, GoogleIcon } from './Icons';

interface LoginPageProps {
  onLogin: () => void;
}

const LoginPage: React.FC<LoginPageProps> = ({ onLogin }) => {
  return (
    <div className="flex flex-col items-center justify-center min-h-screen p-4">
      <div className="absolute top-8 left-8">
        <AspvionLogo className="h-10 w-auto text-white" />
      </div>

      <div className="w-full max-w-md text-center">
        <div className="flex justify-center mb-6">
          <AspvionLogo className="w-32 h-auto text-white" />
        </div>
        <h1 className="text-5xl font-bold text-white mb-2">Welcome</h1>
        <p className="text-lg text-gray-300 mb-8">Sign in to craft your unique AI prompts</p>

        <div className="bg-black/30 backdrop-blur-lg rounded-xl p-8 border border-white/10 shadow-2xl">
          <button
            onClick={onLogin}
            className="w-full bg-gradient-to-r from-teal-400 to-green-500 hover:from-teal-500 hover:to-green-600 text-white font-semibold py-3 px-4 rounded-lg flex items-center justify-center transition-all duration-300 transform hover:scale-105"
          >
            <GoogleIcon className="w-6 h-6 mr-3" />
            Sign in with Gmail
          </button>
          <a href="#" className="block mt-4 text-gray-400 hover:text-white transition-colors">
            Learn more
          </a>
        </div>
      </div>

      <div className="absolute bottom-0 left-0 right-0 p-6 bg-black/20 backdrop-blur-sm">
        <div className="container mx-auto flex justify-between items-center text-gray-400">
           <AspvionLogo className="h-8 w-auto" />
           <div className="flex space-x-6">
              <a href="#" className="hover:text-white transition-colors">Privacy Policy</a>
              <a href="#" className="hover:text-white transition-colors">Terms</a>
              <a href="#" className="hover:text-white transition-colors">Terms of Service</a>
              <a href="#" className="hover:text-white transition-colors">About Us</a>
           </div>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;
