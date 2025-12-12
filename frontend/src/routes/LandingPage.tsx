import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '../components/Common/Button';
import { GlassContainer } from '../components/Layout/GlassContainer';
import { Package, User, Shield } from 'lucide-react';

export const LandingPage: React.FC = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen flex items-center justify-center p-6 relative overflow-hidden">
      <div className="animated-bg" />
      <div className="relative z-10 max-w-4xl w-full">
        <div className="text-center mb-12">
          <div className="inline-flex items-center gap-3 mb-6">
            <div className="p-4 bg-gradient-to-br from-red-600 to-red-700 rounded-2xl">
              <Package className="w-12 h-12 text-white" />
            </div>
            <h1 className="text-5xl font-bold gradient-text text-glow">
              Autonomous Returns & Exchange
            </h1>
          </div>
          <p className="text-xl text-white/80 mb-2">
            AI-Powered Return Resolution System
          </p>
          <p className="text-white/60">
            Experience seamless returns with intelligent decision-making
          </p>
        </div>

        <div className="grid md:grid-cols-2 gap-6 relative z-10">
          <GlassContainer hover className="p-8 cursor-pointer relative z-10" onClick={(e) => {
            // Only navigate if click is directly on container, not on children
            if (e.target === e.currentTarget) {
              navigate('/user');
            }
          }}>
            <div className="flex flex-col items-center text-center gap-4 relative z-10">
              <div className="p-4 bg-gradient-to-br from-red-600/20 to-red-700/20 rounded-2xl border border-red-500/30">
                <User className="w-12 h-12 text-red-400" />
              </div>
              <h2 className="text-2xl font-bold">User Simulation</h2>
              <p className="text-white/70">
                Browse orders, submit return requests, and track AI-powered decisions
              </p>
              <Button 
                variant="primary" 
                size="lg" 
                className="mt-4 relative z-20"
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  console.log('Button clicked - navigating to /user');
                  navigate('/user');
                }}
                onMouseDown={(e) => {
                  e.stopPropagation();
                }}
                onMouseUp={(e) => {
                  e.stopPropagation();
                }}
              >
                Enter User Portal
              </Button>
            </div>
          </GlassContainer>

          <GlassContainer hover className="p-8 cursor-pointer relative z-10" onClick={(e) => {
            // Only navigate if click is directly on container, not on children
            if (e.target === e.currentTarget) {
              navigate('/admin');
            }
          }}>
            <div className="flex flex-col items-center text-center gap-4 relative z-10">
              <div className="p-4 bg-gradient-to-br from-red-600/20 to-red-700/20 rounded-2xl border border-red-500/30">
                <Shield className="w-12 h-12 text-red-400" />
              </div>
              <h2 className="text-2xl font-bold">Admin Simulation</h2>
              <p className="text-white/70">
                Review functional damage cases and make manual decisions
              </p>
              <Button 
                variant="secondary" 
                size="lg" 
                className="mt-4 relative z-20"
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  console.log('Button clicked - navigating to /admin');
                  navigate('/admin');
                }}
                onMouseDown={(e) => {
                  e.stopPropagation();
                }}
                onMouseUp={(e) => {
                  e.stopPropagation();
                }}
              >
                Enter Admin Portal
              </Button>
            </div>
          </GlassContainer>
        </div>
      </div>
    </div>
  );
};

