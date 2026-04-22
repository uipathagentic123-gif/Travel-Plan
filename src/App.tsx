import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Plane, 
  MapPin, 
  Calendar, 
  Users, 
  Wallet, 
  Heart, 
  Compass, 
  ChefHat, 
  Hotel as HotelIcon, 
  Car, 
  Download, 
  ArrowRight, 
  ArrowLeft,
  Loader2,
  CheckCircle2,
  X
} from 'lucide-react';
import { TravelDetails, Itinerary, generateItinerary } from './services/gemini';
import { exportToPDF } from './utils/pdfExport';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

const INTERESTS_OPTIONS = [
  { id: 'adventure', label: 'Adventure', icon: Compass },
  { id: 'nature', label: 'Nature', icon: Heart },
  { id: 'food', label: 'Food & Dining', icon: ChefHat },
  { id: 'shopping', label: 'Shopping', icon: CheckCircle2 },
  { id: 'culture', label: 'Culture & Arts', icon: MapPin },
  { id: 'nightlife', label: 'Nightlife', icon: Heart },
];

export default function App() {
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [itinerary, setItinerary] = useState<Itinerary | null>(null);
  const [formData, setFormData] = useState<TravelDetails>({
    source: '',
    destination: '',
    startDate: '',
    endDate: '',
    budget: 'medium',
    travelType: 'solo',
    interests: [],
  });

  const handleNext = () => setStep(s => s + 1);
  const handleBack = () => setStep(s => s - 1);

  const handleSubmit = async () => {
    setLoading(true);
    try {
      const data = await generateItinerary(formData);
      setItinerary(data);
      setStep(4);
    } catch (error) {
      console.error("Failed to generate itinerary:", error);
      alert("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const toggleInterest = (id: string) => {
    setFormData(prev => ({
      ...prev,
      interests: prev.interests.includes(id) 
        ? prev.interests.filter(i => i !== id) 
        : [...prev.interests, id]
    }));
  };

  return (
    <div className="min-h-screen bg-[#fcfcf9] text-[#1a1a1a] font-sans">
      {/* Navbar */}
      <nav className="fixed top-0 w-full z-50 bg-white/80 backdrop-blur-md border-b border-gray-100 px-6 py-4 flex justify-between items-center">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 bg-black rounded-lg flex items-center justify-center">
            <Plane className="text-white w-5 h-5" />
          </div>
          <span className="font-bold text-xl tracking-tight">Voyager AI</span>
        </div>
        {itinerary && (
          <button 
            onClick={() => {
              setItinerary(null);
              setStep(1);
            }}
            className="text-sm font-medium text-gray-500 hover:text-black transition-colors"
          >
            Start New Plan
          </button>
        )}
      </nav>

      <main className="pt-24 pb-12 px-6 max-w-4xl mx-auto">
        <AnimatePresence mode="wait">
          {step === 1 && (
            <motion.div 
              key="step1"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="space-y-8"
            >
              <div className="space-y-2">
                <h1 className="text-4xl md:text-5xl font-bold tracking-tight text-center">Where do we go next?</h1>
                <p className="text-gray-500 text-center max-w-lg mx-auto">Plan your perfect getaway with AI. Just tell us your preferences and we'll handle the rest.</p>
              </div>

              <div className="bg-white p-8 rounded-3xl shadow-sm border border-gray-100 grid md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="text-xs font-bold uppercase tracking-wider text-gray-400">Departing From</label>
                  <div className="relative">
                    <MapPin className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5" />
                    <input 
                      type="text" 
                      placeholder="City, Country"
                      value={formData.source}
                      onChange={e => setFormData({...formData, source: e.target.value})}
                      className="w-full pl-12 pr-4 py-4 bg-gray-50 rounded-2xl border-none focus:ring-2 focus:ring-black outline-none transition-all"
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-bold uppercase tracking-wider text-gray-400">Destination</label>
                  <div className="relative">
                    <Compass className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5" />
                    <input 
                      type="text" 
                      placeholder="Where to?"
                      value={formData.destination}
                      onChange={e => setFormData({...formData, destination: e.target.value})}
                      className="w-full pl-12 pr-4 py-4 bg-gray-50 rounded-2xl border-none focus:ring-2 focus:ring-black outline-none transition-all"
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-bold uppercase tracking-wider text-gray-400">Start Date</label>
                  <div className="relative">
                    <Calendar className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5" />
                    <input 
                      type="date"
                      value={formData.startDate}
                      onChange={e => setFormData({...formData, startDate: e.target.value})}
                      className="w-full pl-12 pr-4 py-4 bg-gray-50 rounded-2xl border-none focus:ring-2 focus:ring-black outline-none transition-all"
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-bold uppercase tracking-wider text-gray-400">End Date</label>
                  <div className="relative">
                    <Calendar className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5" />
                    <input 
                      type="date"
                      value={formData.endDate}
                      onChange={e => setFormData({...formData, endDate: e.target.value})}
                      className="w-full pl-12 pr-4 py-4 bg-gray-50 rounded-2xl border-none focus:ring-2 focus:ring-black outline-none transition-all"
                    />
                  </div>
                </div>
              </div>

              <div className="flex justify-center">
                <button 
                  disabled={!formData.source || !formData.destination || !formData.startDate || !formData.endDate}
                  onClick={handleNext}
                  className="bg-black text-white px-8 py-4 rounded-full font-bold flex items-center gap-2 hover:scale-105 active:scale-95 transition-all disabled:opacity-30 disabled:cursor-not-allowed"
                >
                  Continue <ArrowRight className="w-5 h-5" />
                </button>
              </div>
            </motion.div>
          )}

          {step === 2 && (
            <motion.div 
              key="step2"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="space-y-8"
            >
              <div className="space-y-2">
                <h1 className="text-4xl md:text-5xl font-bold tracking-tight text-center">Your Style</h1>
                <p className="text-gray-500 text-center max-w-lg mx-auto">How do you like to travel? This helps us curate the best spots for you.</p>
              </div>

              <div className="space-y-8">
                {/* Travel Type */}
                <div className="space-y-4">
                  <h3 className="text-sm font-bold uppercase tracking-widest text-gray-400 text-center">Travel Group</h3>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    {(['solo', 'couple', 'family', 'friends'] as const).map(type => (
                      <button
                        key={type}
                        onClick={() => setFormData({...formData, travelType: type})}
                        className={cn(
                          "p-4 rounded-2xl border-2 transition-all flex flex-col items-center gap-2 capitalize",
                          formData.travelType === type 
                            ? "border-black bg-black text-white" 
                            : "border-gray-100 bg-white hover:border-gray-300"
                        )}
                      >
                        <Users className="w-6 h-6" />
                        <span className="font-bold">{type}</span>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Budget */}
                <div className="space-y-4">
                  <h3 className="text-sm font-bold uppercase tracking-widest text-gray-400 text-center">Budget Range</h3>
                  <div className="grid grid-cols-3 gap-4">
                    {(['low', 'medium', 'luxury'] as const).map(b => (
                      <button
                        key={b}
                        onClick={() => setFormData({...formData, budget: b})}
                        className={cn(
                          "p-4 rounded-2xl border-2 transition-all flex flex-col items-center gap-2 capitalize",
                          formData.budget === b 
                            ? "border-black bg-black text-white" 
                            : "border-gray-100 bg-white hover:border-gray-300"
                        )}
                      >
                        <Wallet className="w-6 h-6" />
                        <span className="font-bold">{b}</span>
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div className="flex justify-center gap-4">
                <button onClick={handleBack} className="p-4 rounded-full border border-gray-200 hover:bg-gray-50 transition-all"><ArrowLeft className="w-6 h-6" /></button>
                <button 
                  onClick={handleNext}
                  className="bg-black text-white px-8 py-4 rounded-full font-bold flex items-center gap-2 hover:scale-105 transition-all"
                >
                  Almost there <ArrowRight className="w-5 h-5" />
                </button>
              </div>
            </motion.div>
          )}

          {step === 3 && (
            <motion.div 
              key="step3"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="space-y-8"
            >
              <div className="space-y-2">
                <h1 className="text-4xl md:text-5xl font-bold tracking-tight text-center">What Interests You?</h1>
                <p className="text-gray-500 text-center max-w-lg mx-auto">Select all that apply. We'll prioritize these in your itinerary.</p>
              </div>

              <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                {INTERESTS_OPTIONS.map(({ id, label, icon: Icon }) => (
                  <button
                    key={id}
                    onClick={() => toggleInterest(id)}
                    className={cn(
                      "p-6 rounded-2xl border-2 transition-all flex flex-col items-center gap-3 text-center",
                      formData.interests.includes(id) 
                        ? "border-black bg-black text-white" 
                        : "border-gray-100 bg-white hover:border-gray-300"
                    )}
                  >
                    <Icon className="w-8 h-8" />
                    <span className="font-bold">{label}</span>
                  </button>
                ))}
              </div>

              <div className="flex flex-col items-center gap-6">
                <div className="flex justify-center gap-4 w-full">
                  <button onClick={handleBack} className="p-4 rounded-full border border-gray-200 hover:bg-gray-50 transition-all"><ArrowLeft className="w-6 h-6" /></button>
                  <button 
                    disabled={formData.interests.length === 0 || loading}
                    onClick={handleSubmit}
                    className="flex-1 max-w-xs bg-black text-white px-8 py-4 rounded-full font-bold flex items-center justify-center gap-2 hover:scale-105 transition-all disabled:opacity-30"
                  >
                    {loading ? (
                      <><Loader2 className="w-5 h-5 animate-spin" /> Crafting...</>
                    ) : (
                      "Generate Itinerary"
                    )}
                  </button>
                </div>
                {loading && (
                  <motion.p 
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="text-sm font-medium text-gray-400 animate-pulse"
                  >
                    Finding hidden gems and local favorites...
                  </motion.p>
                )}
              </div>
            </motion.div>
          )}

          {step === 4 && itinerary && (
            <motion.div 
              key="itinerary"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="space-y-12"
            >
              {/* Itinerary Header */}
              <div className="bg-white rounded-[2.5rem] p-10 shadow-sm border border-gray-100 flex flex-col md:flex-row md:items-center justify-between gap-8">
                <div className="space-y-2">
                  <div className="flex items-center gap-2 text-indigo-600 font-bold text-sm uppercase tracking-widest">
                    <Compass className="w-4 h-4" /> Your Global Pass
                  </div>
                  <h1 className="text-4xl md:text-5xl font-black">{itinerary.destination}</h1>
                  <div className="flex flex-wrap gap-4 text-gray-500 font-medium">
                    <span className="flex items-center gap-1"><Calendar className="w-4 h-4" /> {itinerary.duration}</span>
                    <span className="flex items-center gap-1"><Wallet className="w-4 h-4" /> {itinerary.totalEstimatedBudget}</span>
                  </div>
                </div>
                <button 
                  onClick={() => exportToPDF(itinerary)}
                  className="bg-black text-white px-8 py-4 rounded-2xl font-bold flex items-center justify-center gap-2 hover:bg-indigo-600 transition-colors shadow-lg shadow-indigo-200"
                >
                  <Download className="w-5 h-5" /> Download PDF
                </button>
              </div>

              {/* Day Wise Timeline */}
              <section className="space-y-8">
                <h2 className="text-2xl font-bold border-l-4 border-black pl-4">Daily Schedule</h2>
                <div className="space-y-12 relative before:absolute before:left-8 before:top-4 before:bottom-4 before:w-[2px] before:bg-gray-100">
                  {itinerary.days.map((day, idx) => (
                    <div key={day.day} className="relative pl-20 space-y-6">
                      <div className="absolute left-0 top-0 w-16 h-16 bg-black text-white rounded-2xl flex flex-col items-center justify-center shadow-lg z-10 transition-transform hover:scale-110">
                        <span className="text-[10px] uppercase font-bold text-gray-400">Day</span>
                        <span className="text-2xl font-black leading-tight">{day.day}</span>
                      </div>
                      <div className="space-y-4">
                        <h3 className="text-xl font-bold text-gray-900">{day.title}</h3>
                        <div className="grid gap-4">
                          {day.activities.map((act, i) => (
                            <div key={i} className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm transition-hover hover:shadow-md">
                              <div className="flex justify-between items-start gap-4 mb-2">
                                <h4 className="font-bold text-indigo-600">{act.place}</h4>
                                <span className="text-xs font-bold px-3 py-1 bg-gray-50 rounded-full text-gray-400 whitespace-nowrap">{act.time}</span>
                              </div>
                              <p className="text-gray-600 leading-relaxed text-sm">{act.description}</p>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </section>

              {/* Hotels */}
              <section className="space-y-6">
                <h2 className="text-2xl font-bold border-l-4 border-emerald-500 pl-4">Recommended Stay</h2>
                <div className="grid md:grid-cols-3 gap-6">
                  {itinerary.hotels.map((hotel, i) => (
                    <div key={i} className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm space-y-4">
                      <div className="flex justify-between items-start">
                        <HotelIcon className="w-10 h-10 text-emerald-500 bg-emerald-50 p-2 rounded-xl" />
                        <div className="text-right">
                          <span className="block text-xs font-bold text-gray-400 uppercase tracking-tighter">Rating</span>
                          <span className="font-black text-emerald-600">{hotel.rating}</span>
                        </div>
                      </div>
                      <div className="space-y-1">
                        <h4 className="font-bold text-lg leading-tight">{hotel.name}</h4>
                        <p className="text-gray-500 text-sm">{hotel.priceRange}</p>
                      </div>
                      <p className="text-gray-600 text-sm leading-relaxed">{hotel.description}</p>
                    </div>
                  ))}
                </div>
              </section>

              {/* Food */}
              <section className="space-y-6">
                <h2 className="text-2xl font-bold border-l-4 border-amber-500 pl-4">Culinary Highlights</h2>
                <div className="bg-amber-50 p-8 rounded-[2rem] border border-amber-100 grid md:grid-cols-2 gap-8">
                  {itinerary.foodRecommendations.map((food, i) => (
                    <div key={i} className="flex gap-4">
                      <div className="w-12 h-12 bg-white rounded-2xl flex-shrink-0 flex items-center justify-center shadow-sm">
                        <ChefHat className="w-6 h-6 text-amber-500" />
                      </div>
                      <div className="space-y-2">
                        <div className="flex items-center gap-2">
                          <h4 className="font-bold text-gray-900">{food.dish}</h4>
                          {food.bestPlace && <span className="text-[10px] bg-amber-200/50 px-2 py-0.5 rounded-full font-bold text-amber-700">@ {food.bestPlace}</span>}
                        </div>
                        <p className="text-amber-800/70 text-sm leading-relaxed">{food.description}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </section>

              {/* Transport & Footer */}
              <section className="bg-black text-white p-10 rounded-[2.5rem] grid md:grid-cols-2 gap-12">
                <div className="space-y-6">
                  <div className="flex items-center gap-2 text-indigo-400 font-bold uppercase tracking-widest text-xs">
                    <Car className="w-4 h-4" /> Travel Tips
                  </div>
                  <h2 className="text-3xl font-black">Local Transit Guide</h2>
                  <ul className="space-y-4">
                    {itinerary.transportTips.map((tip, i) => (
                      <li key={i} className="flex gap-3 text-gray-300 text-sm border-b border-white/10 pb-4 last:border-0 italic">
                        <span className="text-indigo-400 font-bold">•</span> {tip}
                      </li>
                    ))}
                  </ul>
                </div>
                <div className="bg-white/10 p-8 rounded-3xl flex flex-col justify-between">
                  <div className="space-y-2">
                    <span className="text-white/40 text-xs font-bold uppercase tracking-widest">Investment Summary</span>
                    <h3 className="text-4xl font-black">{itinerary.totalEstimatedBudget}</h3>
                    <p className="text-white/60 text-sm leading-relaxed">{itinerary.budgetSummary}</p>
                  </div>
                  <button 
                    onClick={() => {
                      setItinerary(null);
                      setStep(1);
                      window.scrollTo(0,0);
                    }}
                    className="mt-8 bg-white text-black py-4 rounded-xl font-bold hover:bg-indigo-400 hover:text-white transition-all text-center"
                  >
                    Plan Another Adventure
                  </button>
                </div>
              </section>
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* Background Decor */}
      <div className="fixed inset-0 -z-10 overflow-hidden pointer-events-none">
        <div className="absolute top-[-10%] right-[-10%] w-[50%] h-[50%] bg-indigo-50 rounded-full blur-3xl opacity-50" />
        <div className="absolute bottom-[-10%] left-[-10%] w-[50%] h-[50%] bg-amber-50 rounded-full blur-3xl opacity-50" />
      </div>
    </div>
  );
}
