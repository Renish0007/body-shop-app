
import React from 'react';
import { LayoutDashboard, Truck, Settings, Activity, Kanban, Search } from 'lucide-react';

interface NavbarProps {
  currentView: string;
  onNavigate: (view: string) => void;
  searchQuery: string;
  setSearchQuery: (q: string) => void;
}

const Navbar: React.FC<NavbarProps> = ({ currentView, onNavigate, searchQuery, setSearchQuery }) => {
  const navItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'operations', label: 'Repair Pipeline', icon: Kanban },
    { id: 'workflow', label: 'AI Dispatch', icon: Activity },
    { id: 'data', label: 'Fleet & Staff', icon: Truck },
  ];

  return (
    <nav className="w-64 bg-slate-900 text-white h-screen fixed left-0 top-0 flex flex-col border-r border-slate-800 z-50">
      <div className="p-6 border-b border-slate-800">
        <h1 className="text-2xl font-black bg-gradient-to-r from-amber-400 to-red-500 text-transparent bg-clip-text italic tracking-tighter">
          OZONE AUTOBODY
        </h1>
        <p className="text-[10px] text-slate-400 mt-1 uppercase tracking-widest font-bold">Queens, NY • Body & Mech</p>
      </div>

      <div className="px-4 pt-4">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" size={14} />
          <input 
            type="text" 
            placeholder="Search Global..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-slate-800 border border-slate-700 rounded-lg py-2 pl-9 pr-4 text-sm focus:outline-none focus:ring-1 focus:ring-amber-500"
          />
        </div>
      </div>
      
      <div className="flex-1 py-4">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = currentView === item.id;
          return (
            <button
              key={item.id}
              onClick={() => onNavigate(item.id)}
              className={`w-full flex items-center px-6 py-3 mb-1 transition-colors ${
                isActive 
                  ? 'bg-amber-600/20 text-amber-400 border-r-2 border-amber-400' 
                  : 'text-slate-400 hover:bg-slate-800 hover:text-white'
              }`}
            >
              <Icon size={18} className="mr-3" />
              <span className="font-semibold text-sm">{item.label}</span>
            </button>
          );
        })}
      </div>

      <div className="p-6 border-t border-slate-800">
        <div className="flex items-center text-[10px] text-slate-500 uppercase font-bold tracking-widest">
          <div className="w-2 h-2 rounded-full bg-emerald-500 mr-2 animate-pulse"></div>
          2 Shops Active
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
