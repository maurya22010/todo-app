import { CheckSquare2, ShieldCheck, Sparkles, Zap } from 'lucide-react';
import { Outlet } from 'react-router-dom';

export const AuthLayout = () => (
  <div className="min-h-screen w-full grid lg:grid-cols-2 bg-slate-50 overflow-x-hidden">
    {/* Left brand panel */}
    <div className="relative hidden lg:flex flex-col justify-between overflow-hidden bg-gradient-to-br from-brand-600 via-indigo-700 to-slate-900 p-12 text-white">
      <div className="absolute -right-24 -top-24 h-80 w-80 rounded-full bg-white/10 blur-3xl" />
      <div className="absolute -bottom-24 -left-24 h-80 w-80 rounded-full bg-indigo-400/20 blur-3xl" />

      <div className="relative flex items-center gap-3">
        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-white/15 backdrop-blur-sm ring-1 ring-white/25">
          <CheckSquare2 className="h-6 w-6 text-white" />
        </div>
        <div>
          <span className="text-xl font-bold tracking-tight">TaskFlow</span>
          <p className="text-xs text-indigo-200">Workspace &amp; Task Management</p>
        </div>
      </div>

      <div className="relative space-y-6">
        <h1 className="text-4xl font-bold leading-tight tracking-tight">
          Plan your day. Get more done with less stress.
        </h1>
        <p className="max-w-md text-base text-indigo-100/90 leading-relaxed">
          Keep all your daily tasks, deadlines, and reminders in one simple place so nothing slips through the cracks.
        </p>
        <div className="grid gap-4 pt-2">
          {[
            { icon: ShieldCheck, text: 'Your personal list stays private and easy to access' },
            { icon: Zap, text: 'Quickly find, sort, and mark tasks as done' },
            { icon: Sparkles, text: 'Clean, easy-to-read design built for everyday focus' },
          ].map(({ icon: Icon, text }) => (
            <div key={text} className="flex items-center gap-3 text-sm text-indigo-100">
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-white/10">
                <Icon className="h-4 w-4" />
              </div>
              <span>{text}</span>
            </div>
          ))}
        </div>
      </div>

      <p className="relative text-xs text-indigo-200/80">
        © {new Date().getFullYear()} TaskFlow. All rights reserved.
      </p>
    </div>

    {/* Right form panel */}
    <div className="flex min-h-screen flex-col justify-center overflow-y-auto px-6 py-10 sm:px-12">
      <div className="mx-auto w-full max-w-md">
        <div className="mb-8 flex items-center gap-2.5 lg:hidden">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-600 text-white">
            <CheckSquare2 className="h-5 w-5" />
          </div>
          <span className="text-lg font-bold text-slate-900">TaskFlow</span>
        </div>
        <Outlet />
      </div>
    </div>
  </div>
);
