import { Link } from 'react-router-dom';
import { ArrowLeft, Compass } from 'lucide-react';
import { Button } from '../components/ui/Button';

export const NotFoundPage = () => (
  <div className="flex min-h-screen flex-col items-center justify-center bg-slate-50 px-4 text-center">
    <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-brand-50 text-brand-600">
      <Compass className="h-8 w-8" />
    </div>
    <h1 className="mt-5 text-4xl font-bold tracking-tight text-slate-900">
      404
    </h1>
    <p className="mt-2 max-w-sm text-sm text-slate-500">
      The page you are looking for doesn&apos;t exist or has been moved.
    </p>
    <Link to="/" className="mt-6">
      <Button>
        <ArrowLeft className="h-4 w-4" />
        Go Home
      </Button>
    </Link>
  </div>
);
