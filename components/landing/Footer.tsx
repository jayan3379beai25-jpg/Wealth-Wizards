export function Footer() {
  return (
    <footer className="bg-[#040409] border-t border-white/5 pt-16 pb-8">
      <div className="max-w-screen-xl mx-auto px-6 sm:px-8">
        <div className="flex flex-col md:flex-row justify-between items-center gap-6 mb-12">
          <div className="flex flex-col gap-2">
            <h2 className="text-xl font-bold text-white tracking-tight">RiskWise <span className="text-violet-400">AI</span></h2>
            <p className="text-gray-500 text-sm">Simulate, Learn, and Invest Smarter.</p>
          </div>
          
          <div className="flex gap-8 text-sm font-medium text-gray-400">
            <a href="#" className="hover:text-white transition-colors">Features</a>
            <a href="#how-it-works" className="hover:text-white transition-colors">How it Works</a>
            <a href="/simulator" className="hover:text-violet-400 transition-colors">Demo</a>
          </div>
        </div>
        
        <div className="block h-px w-full bg-gradient-to-r from-transparent via-white/10 to-transparent mb-8" />
        
        <div className="flex flex-col md:flex-row justify-between items-center gap-4 text-xs text-gray-600">
          <p>© {new Date().getFullYear()} RiskWise AI. For educational and simulation purposes only.</p>
          <div className="flex items-center gap-2 px-3 py-1 rounded-full bg-white/5 border border-white/5">
            <span>Built for <span className="text-white font-medium">Hackathon 2026</span></span>
          </div>
        </div>
      </div>
    </footer>
  );
}
