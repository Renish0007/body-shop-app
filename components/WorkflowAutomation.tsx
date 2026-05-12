
import React, { useState } from 'react';
import { Warehouse, PurchaseOrder, RepairStatus, AiDecision, VehicleStatus } from '../types';
import { MOCK_WAREHOUSES } from '../constants';
import { optimizeWorkflowLogistics, verifyPickupLocation, draftDriverNotification } from '../services/geminiService';
import { MapPin, BrainCircuit, Send, CheckCircle, AlertTriangle, Map as MapIcon, Loader2 } from 'lucide-react';

interface WorkflowAutomationProps {
  onNewPO: (po: PurchaseOrder) => void;
}

const WorkflowAutomation: React.FC<WorkflowAutomationProps> = ({ onNewPO }) => {
  // Simulating a form to create a new "Incident" or PO
  const [inputVin, setInputVin] = useState('1G1TESTVIN0099');
  const [inputDamage, setInputDamage] = useState('Front collision, potential frame damage. Radiator leaking.');
  const [inputLocation, setInputLocation] = useState('Hertz Return Center, JFK Airport');
  
  // State machine
  const [step, setStep] = useState<'INPUT' | 'ANALYZING' | 'REVIEW' | 'EXECUTING' | 'DONE'>('INPUT');
  
  // Results
  const [locationData, setLocationData] = useState<{ text: string; mapsLinks: any[] } | null>(null);
  const [aiDecision, setAiDecision] = useState<AiDecision | null>(null);
  const [dispatchMessage, setDispatchMessage] = useState<string>('');
  const [logs, setLogs] = useState<string[]>([]);

  const addLog = (msg: string) => setLogs(prev => [...prev, `[${new Date().toLocaleTimeString()}] ${msg}`]);

  const handleAnalyze = async () => {
    // API key check removed as it is assumed to be handled by the environment per instructions.
    setStep('ANALYZING');
    setLogs([]);
    addLog("Workflow started.");
    
    try {
      // 1. Grounding - Where is the car?
      addLog("Grounding location with Google Maps...");
      const locResult = await verifyPickupLocation(inputLocation);
      setLocationData({
        text: locResult.text,
        mapsLinks: locResult.groundingChunks
      });
      addLog("Location identified.");

      // Create a temporary PO object for analysis
      // Fix: Added missing 'partsOrders' property required by PurchaseOrder type
      const tempPO: PurchaseOrder = {
        id: `PO-${Date.now()}`,
        rentalCompanyId: 'RC-UNKNOWN', // Simplified for demo
        vehicle: {
          vin: inputVin,
          make: 'Unknown', 
          model: 'Unknown',
          year: 2024,
          color: 'Unknown',
          licensePlate: 'Unknown',
          ownerId: 'RC-UNKNOWN',
          status: VehicleStatus.DAMAGED
        },
        damageDescription: inputDamage,
        reportedLocation: inputLocation, 
        status: RepairStatus.PENDING_PICKUP,
        createdAt: new Date().toISOString(),
        partsOrders: []
      };

      // 2. Reasoning - Which warehouse?
      addLog("Consulting Gemini 3 Pro (Thinking Mode) for logistics...");
      const decision = await optimizeWorkflowLogistics(MOCK_WAREHOUSES, tempPO);
      if (!decision) throw new Error("Failed to generate decision");
      
      setAiDecision(decision);
      addLog("Optimization complete.");

      // 3. Action Draft - Message to driver
      const warehouse = MOCK_WAREHOUSES.find(w => w.id === decision.recommendedWarehouseId);
      const warehouseName = warehouse ? warehouse.name : "Approved Shop";
      
      addLog("Drafting driver dispatch...");
      const msg = await draftDriverNotification(
        "Driver", 
        `Vehicle ${inputVin.slice(-6)}`, 
        inputLocation, 
        warehouseName
      );
      setDispatchMessage(msg);

      setStep('REVIEW');

    } catch (error) {
      console.error(error);
      addLog("Error during processing. See console.");
      setStep('INPUT'); // Go back on fail
    }
  };

  const handleExecute = () => {
    setStep('EXECUTING');
    setTimeout(() => {
      // Simulate API calls to backend
      if (aiDecision) {
        // Fix: Added missing 'partsOrders' property required by PurchaseOrder type
        const newPO: PurchaseOrder = {
            id: `PO-${Date.now()}`,
            rentalCompanyId: 'RC-01', // Mock
            vehicle: {
              vin: inputVin,
              make: 'Generic',
              model: 'Car',
              year: 2024,
              color: 'White',
              licensePlate: 'NEW-001',
              ownerId: 'RC-01',
              status: VehicleStatus.DAMAGED
            },
            damageDescription: inputDamage,
            reportedLocation: inputLocation,
            status: RepairStatus.PENDING_PICKUP,
            assignedWarehouseId: aiDecision.recommendedWarehouseId,
            aiAnalysis: aiDecision.reasoning,
            createdAt: new Date().toISOString(),
            partsOrders: []
        };
        onNewPO(newPO);
      }
      setStep('DONE');
    }, 1500);
  };

  const reset = () => {
    setStep('INPUT');
    setAiDecision(null);
    setLocationData(null);
    setDispatchMessage('');
    setLogs([]);
  };

  return (
    <div className="p-8 bg-slate-50 min-h-full">
      <div className="max-w-4xl mx-auto">
        <header className="mb-8">
          <h2 className="text-3xl font-bold text-slate-900 flex items-center gap-2">
            <BrainCircuit className="text-blue-600" />
            AutoFlow Ops
          </h2>
          <p className="text-slate-500">AI-driven triage and dispatch automation.</p>
        </header>

        {/* STEP 1: INPUT */}
        {step === 'INPUT' && (
          <div className="bg-white p-8 rounded-2xl shadow-lg border border-slate-100">
            <h3 className="text-xl font-semibold mb-6 text-slate-800">New Repair Request</h3>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Location / Origin</label>
                <input 
                  type="text" 
                  value={inputLocation}
                  onChange={(e) => setInputLocation(e.target.value)}
                  className="w-full p-3 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                  placeholder="e.g. Hertz LAX Return Center"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">VIN / Vehicle ID</label>
                  <input 
                    type="text" 
                    value={inputVin}
                    onChange={(e) => setInputVin(e.target.value)}
                    className="w-full p-3 border border-slate-200 rounded-lg outline-none focus:border-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Urgency</label>
                  <select className="w-full p-3 border border-slate-200 rounded-lg outline-none bg-white">
                    <option>Standard (BAU)</option>
                    <option>High Priority</option>
                    <option>Critical (Safety Risk)</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Damage Description</label>
                <textarea 
                  value={inputDamage}
                  onChange={(e) => setInputDamage(e.target.value)}
                  className="w-full p-3 border border-slate-200 rounded-lg h-32 focus:ring-2 focus:ring-blue-500 outline-none"
                  placeholder="Describe damage..."
                ></textarea>
              </div>
              
              <button 
                onClick={handleAnalyze}
                className="w-full py-4 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl shadow-lg shadow-blue-600/20 transition-all flex items-center justify-center gap-2"
              >
                <BrainCircuit size={20} />
                Analyze & Route
              </button>
            </div>
          </div>
        )}

        {/* STEP 2: ANALYZING */}
        {step === 'ANALYZING' && (
          <div className="bg-white p-12 rounded-2xl shadow-lg border border-slate-100 text-center">
             <Loader2 className="w-16 h-16 text-blue-600 animate-spin mx-auto mb-6" />
             <h3 className="text-2xl font-bold text-slate-800 mb-2">AI is Thinking...</h3>
             <p className="text-slate-500 mb-8">Optimizing logistics across the warehouse network.</p>
             
             <div className="bg-slate-900 text-left p-4 rounded-lg font-mono text-xs text-green-400 h-48 overflow-y-auto">
               {logs.map((log, i) => <div key={i}>{log}</div>)}
             </div>
          </div>
        )}

        {/* STEP 3: REVIEW */}
        {step === 'REVIEW' && aiDecision && (
          <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
            
            {/* AI Decision Card */}
            <div className="bg-white p-6 rounded-xl shadow-md border-l-4 border-blue-500">
              <div className="flex justify-between items-start mb-4">
                <h3 className="text-lg font-bold text-slate-800 flex items-center gap-2">
                  <BrainCircuit className="text-blue-500" size={20} />
                  Recommended Action
                </h3>
                <span className={`px-3 py-1 rounded-full text-xs font-bold ${
                  aiDecision.priorityLevel === 'CRITICAL' ? 'bg-red-100 text-red-600' : 'bg-blue-100 text-blue-600'
                }`}>
                  {aiDecision.priorityLevel} PRIORITY
                </span>
              </div>
              
              <div className="mb-4">
                <p className="text-slate-600 font-medium mb-1">Assign to:</p>
                <p className="text-2xl font-bold text-slate-900">
                  {MOCK_WAREHOUSES.find(w => w.id === aiDecision.recommendedWarehouseId)?.name || aiDecision.recommendedWarehouseId}
                </p>
              </div>
              
              <div className="bg-slate-50 p-4 rounded-lg mb-4">
                <p className="text-sm font-semibold text-slate-700 mb-2">Reasoning:</p>
                <p className="text-sm text-slate-600 leading-relaxed">{aiDecision.reasoning}</p>
              </div>

              <div>
                <p className="text-sm font-semibold text-slate-700 mb-2">Proposed Plan:</p>
                <ul className="list-disc list-inside text-sm text-slate-600 space-y-1">
                  {aiDecision.actionPlan.map((action, i) => (
                    <li key={i}>{action}</li>
                  ))}
                </ul>
              </div>
            </div>

            {/* Map Grounding Card */}
            {locationData && (
               <div className="bg-white p-6 rounded-xl shadow-md border-l-4 border-emerald-500">
                <h3 className="text-lg font-bold text-slate-800 flex items-center gap-2 mb-3">
                  <MapIcon className="text-emerald-500" size={20} />
                  Location Verification
                </h3>
                <div className="text-sm text-slate-600 mb-3 prose prose-sm max-w-none">
                  {locationData.text}
                </div>
                
                {/* Fix: Extract and list URLs from groundingChunks as clickable links per requirements */}
                {locationData.mapsLinks && locationData.mapsLinks.length > 0 && (
                  <div className="flex flex-wrap gap-2 mt-2">
                     {locationData.mapsLinks.map((chunk: any, idx: number) => {
                       if (chunk.maps) {
                         return (
                           <a 
                             key={idx} 
                             href={chunk.maps.uri} 
                             target="_blank" 
                             rel="noopener noreferrer"
                             className="inline-flex items-center px-2 py-1 bg-emerald-50 text-emerald-700 rounded border border-emerald-100 text-xs hover:bg-emerald-100 transition-colors"
                           >
                             <MapPin size={12} className="mr-1" />
                             {chunk.maps.title || `Map Source ${idx + 1}`}
                           </a>
                         )
                       }
                       return null;
                     })}
                  </div>
                )}
              </div>
            )}

            {/* Communication Draft */}
            <div className="bg-white p-6 rounded-xl shadow-md border-l-4 border-amber-500">
              <h3 className="text-lg font-bold text-slate-800 flex items-center gap-2 mb-3">
                <Send className="text-amber-500" size={20} />
                Communication Draft
              </h3>
              <div className="bg-slate-100 p-4 rounded-lg border border-slate-200 font-mono text-sm text-slate-700">
                {dispatchMessage}
              </div>
              <div className="mt-2 text-xs text-slate-400 text-right">
                To: Available Driver (Round Robin)
              </div>
            </div>

            <button 
              onClick={handleExecute}
              className="w-full py-4 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl shadow-lg shadow-emerald-600/20 transition-all flex items-center justify-center gap-2"
            >
              <CheckCircle size={20} />
              Execute Workflow
            </button>
          </div>
        )}

        {/* STEP 4: DONE */}
        {step === 'DONE' && (
           <div className="bg-white p-12 rounded-2xl shadow-lg border border-slate-100 text-center animate-in zoom-in duration-300">
             <div className="w-20 h-20 bg-emerald-100 rounded-full flex items-center justify-center mx-auto mb-6">
               <CheckCircle className="w-10 h-10 text-emerald-600" />
             </div>
             <h3 className="text-2xl font-bold text-slate-800 mb-2">Workflow Initiated</h3>
             <p className="text-slate-500 mb-8">Driver dispatched. Warehouse notified. PO Created.</p>
             <button 
                onClick={reset}
                className="px-6 py-3 bg-slate-900 text-white rounded-lg font-medium hover:bg-slate-800 transition-colors"
             >
               Process Next
             </button>
           </div>
        )}

      </div>
    </div>
  );
};

export default WorkflowAutomation;
