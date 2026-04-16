import Link from 'next/link';
import { Play } from 'lucide-react';

export function DemoPreviewSection() {
  return (
    <section className="bg-[#080814] py-24 overflow-hidden relative">
      <div className="absolute inset-0 bg-violet-600/5 blur-[150px] pointer-events-none rounded-full top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px]" />
      
      <div className="max-w-screen-xl mx-auto px-6 sm:px-8 relative z-10">
        <div className="text-center mb-16">
          <h2 className="text-3xl md:text-5xl font-bold text-white tracking-tight mb-6">
            Experience the Dashboard
          </h2>
          <p className="text-gray-400 max-w-2xl mx-auto text-lg mb-8">
            Access professional-grade tools, simplified for beginners. Real charts, real insights, no real risk.
          </p>
          <Link 
            href="/simulator" 
            className="inline-flex items-center gap-2 px-8 py-4 bg-violet-600 hover:bg-violet-500 text-white font-semibold rounded-2xl transition-all hover:scale-105 active:scale-95 shadow-lg shadow-violet-600/30"
          >
            <Play className="w-5 h-5 fill-current" />
            Launch Live Demo
          </Link>
        </div>
        
        {/* Dashboard Mockup */}
        <div className="relative mx-auto w-full max-w-5xl rounded-t-[2rem] border border-white/10 bg-[#0d0d1a] shadow-2xl p-4 sm:p-6 pb-0 overflow-hidden group">
           {/* Mock Header */}
           <div className="flex items-center gap-4 mb-6 border-b border-white/5 pb-4">
              <div className="flex gap-2">
                 <div className="w-3 h-3 rounded-full bg-red-400/80" />
                 <div className="w-3 h-3 rounded-full bg-yellow-400/80" />
                 <div className="w-3 h-3 rounded-full bg-emerald-400/80" />
              </div>
              <div className="flex-1 bg-white/5 h-8 rounded-lg max-w-sm border border-white/5 flex items-center px-4">
                 <div className="w-4 h-4 rounded bg-white/20 mr-2" />
                 <div className="w-24 h-2 rounded bg-white/10" />
              </div>
           </div>
           
           {/* Mock Grid */}
           <div className="grid grid-cols-1 md:grid-cols-3 gap-6 opacity-70 group-hover:opacity-100 transition-opacity duration-700">
             <div className="md:col-span-2 space-y-6">
                <div className="h-24 rounded-2xl bg-gradient-to-r from-violet-500/10 to-indigo-500/10 border border-white/5" />
                <div className="h-64 rounded-2xl bg-[#080814] border border-white/5 p-4 flex items-end">
                   {/* Mock graph line */}
                   <svg viewBox="0 0 200 100" className="w-full h-full text-violet-500" preserveAspectRatio="none">
                      <path d="M0,80 L20,70 L40,85 L60,50 L80,55 L100,30 L120,40 L140,15 L160,25 L180,5 L200,10" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round"/>
                   </svg>
                </div>
             </div>
             
             <div className="space-y-6 hidden md:block">
               <div className="h-40 rounded-2xl bg-[#121226] border border-white/5 p-4">
                 <div className="w-1/2 h-4 bg-white/10 rounded mb-4" />
                 <div className="space-y-3">
                   <div className="h-8 bg-white/5 rounded" />
                   <div className="h-8 bg-white/5 rounded" />
                   <div className="h-8 bg-white/5 rounded" />
                 </div>
               </div>
               <div className="h-52 rounded-2xl bg-gradient-to-b from-[#121226] to-[#080814] border border-white/5 p-4" />
             </div>
           </div>
           
           <div className="absolute inset-0 bg-gradient-to-t from-[#080814] via-transparent to-transparent pointer-events-none" />
        </div>
      </div>
    </section>
  );
}
