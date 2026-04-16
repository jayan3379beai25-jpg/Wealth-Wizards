export function HowItWorksSection() {
  const steps = [
    {
      num: "01",
      title: "Enter Investment",
      desc: "Search for real global tickers, ETFs, or Cryptocurrencies. Select your theoretical investment amount to simulate."
    },
    {
      num: "02",
      title: "Run Simulation",
      desc: "Watch the dashboard backtest against historical charts and run Monte Carlo simulations for future probabilities."
    },
    {
      num: "03",
      title: "Get AI Insights",
      desc: "Receive an AI-driven, easy-to-read summary of why the asset moved and what risk factors to watch out for."
    }
  ];

  return (
    <section id="how-it-works" className="bg-[#0b0b1a] py-24 border-y border-white/5">
      <div className="max-w-screen-xl mx-auto px-6 sm:px-8">
        <div className="text-center mb-20">
          <h2 className="text-3xl md:text-5xl font-bold text-white tracking-tight">
            How It Works
          </h2>
        </div>
        
        <div className="relative">
          {/* Connecting line */}
          <div className="hidden md:block absolute top-12 left-0 right-0 h-0.5 bg-gradient-to-r from-violet-900/0 via-violet-500/50 to-violet-900/0" />
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-12 text-center md:text-left relative z-10">
            {steps.map((step, i) => (
              <div key={i} className="flex flex-col items-center md:items-start group">
                <div className="w-24 h-24 rounded-3xl bg-[#080814] border-2 border-white/10 group-hover:border-violet-500/50 flex items-center justify-center text-3xl font-black text-transparent bg-clip-text bg-gradient-to-br from-white to-gray-500 mb-6 transition-all shadow-xl group-hover:shadow-violet-500/20">
                  {step.num}
                </div>
                <h3 className="text-2xl font-bold text-white mb-4">{step.title}</h3>
                <p className="text-gray-400 leading-relaxed text-center md:text-left">{step.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
