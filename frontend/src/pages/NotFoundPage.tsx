import React from 'react';
import { Link } from 'react-router-dom';
import { Compass, ArrowRight } from 'lucide-react';

export const NotFoundPage: React.FC = () => {
  return (
    <div className="min-h-screen bg-cream flex flex-col items-center justify-center p-6 text-center">
      <div className="w-16 h-16 rounded-2xl bg-warm-brown/10 border border-warm-brown/30 flex items-center justify-center text-warm-brown mb-4 shadow-warm-sm">
        <Compass className="w-8 h-8" />
      </div>
      <h1 className="font-serif text-4xl font-bold text-deep-brown mb-2">
        Page Not Found
      </h1>
      <p className="text-sm text-muted-brown max-w-sm mb-6 leading-relaxed">
        The destination you are looking for doesn't exist or has moved. Discover live student opportunities tailored to your profile.
      </p>
      <Link
        to="/"
        className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-warm-brown text-white text-xs font-bold hover:bg-warm-brown-hover transition-colors shadow-warm-sm"
      >
        <span>Return to Homepage</span>
        <ArrowRight className="w-4 h-4" />
      </Link>
    </div>
  );
};
