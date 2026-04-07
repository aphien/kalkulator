import React, { useState, useEffect } from 'react';
import { Settings, Calculator, Scissors, Printer, Save, X, Moon, Sun, Info, Download, Layers, Award } from 'lucide-react';
import { supabase } from './supabase';

const LabelWithTooltip = ({ label, tooltip, isSettings = false }: { label: string; tooltip: string; isSettings?: boolean }) => (
  <div className="flex items-center gap-1.5">
    <label className={isSettings 
      ? "text-xs text-neutral-500 dark:text-neutral-400" 
      : "text-xs font-medium text-neutral-500 dark:text-neutral-400 uppercase tracking-wider"
    }>
      {label}
    </label>
    <div className="group relative flex items-center">
      <Info size={14} className="text-neutral-400 hover:text-neutral-600 dark:hover:text-neutral-300 cursor-help transition-colors" />
      <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 hidden group-hover:block w-max max-w-[200px] bg-neutral-800 dark:bg-neutral-200 text-white dark:text-neutral-900 text-xs rounded p-2 z-50 text-center shadow-lg pointer-events-none font-normal normal-case tracking-normal whitespace-normal">
        {tooltip}
        <div className="absolute top-full left-1/2 -translate-x-1/2 border-4 border-transparent border-t-neutral-800 dark:border-t-neutral-200"></div>
      </div>
    </div>
  </div>
);

interface BasePrices {
  akrilik: number;
  cuttingUmum: number;
  cuttingKhusus: number;
  uvUmum: number;
  uvKhusus: number;
  hargaPlakatFinishingDanPrint: number;
  hargaKakiPlakatFinishing: number;
}

const defaultPrices: BasePrices = {
  akrilik: 250,
  cuttingUmum: 4000,
  cuttingKhusus: 3000,
  uvUmum: 100,
  uvKhusus: 50,
  hargaPlakatFinishingDanPrint: 350,
  hargaKakiPlakatFinishing: 250,
};

type TabType = 'akrilik' | 'cutting' | 'uv' | 'plakat';

export default function App() {
  const [activeTab, setActiveTab] = useState<TabType>('akrilik');
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  
  const [deferredPrompt, setDeferredPrompt] = useState<any>(null);
  const [isInstallable, setIsInstallable] = useState(false);

  useEffect(() => {
    const handleBeforeInstallPrompt = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e);
      setIsInstallable(true);
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    };
  }, []);

  const handleInstallClick = async () => {
    if (!deferredPrompt) return;
    deferredPrompt.prompt();
    const { outcome } = await deferredPrompt.userChoice;
    if (outcome === 'accepted') {
      console.log('User accepted the install prompt');
    } else {
      console.log('User dismissed the install prompt');
    }
    setDeferredPrompt(null);
    setIsInstallable(false);
  };

  const [isDarkMode, setIsDarkMode] = useState(() => {
    if (typeof window !== 'undefined') {
      return localStorage.getItem('darkMode') === 'true' || 
        (!localStorage.getItem('darkMode') && window.matchMedia('(prefers-color-scheme: dark)').matches);
    }
    return false;
  });

  useEffect(() => {
    if (isDarkMode) {
      document.documentElement.classList.add('dark');
      localStorage.setItem('darkMode', 'true');
    } else {
      document.documentElement.classList.remove('dark');
      localStorage.setItem('darkMode', 'false');
    }
  }, [isDarkMode]);
  
  // Load prices from localStorage or use defaults (Supabase will override if fetch is fast)
  const [basePrices, setBasePrices] = useState<BasePrices>(() => {
    const saved = localStorage.getItem('karyaVeteranPrices');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        // Migrate old key if present
        if (parsed.plakatAtas !== undefined && parsed.hargaPlakatFinishingDanPrint === undefined) {
          parsed.hargaPlakatFinishingDanPrint = parsed.plakatAtas;
        }
        return { ...defaultPrices, ...parsed };
      } catch (e) {
        return defaultPrices;
      }
    }
    return defaultPrices;
  });

  // Load from Supabase on mount
  useEffect(() => {
    const fetchPrices = async () => {
      try {
        const { data, error } = await supabase
          .from('base_prices')
          .select('*')
          .eq('id', 1)
          .single();

        if (data && !error) {
          const fetchedPrices = {
            akrilik: data.akrilik,
            cuttingUmum: data.cutting_umum,
            cuttingKhusus: data.cutting_khusus,
            uvUmum: data.uv_umum,
            uvKhusus: data.uv_khusus,
            hargaPlakatFinishingDanPrint: data.harga_plakat_finishing_dan_print,
            hargaKakiPlakatFinishing: data.harga_kaki_plakat_finishing
          };
          setBasePrices(fetchedPrices);
          localStorage.setItem('karyaVeteranPrices', JSON.stringify(fetchedPrices));
        }
      } catch (err) {
        console.error("Gagal load dari Supabase", err);
      }
    };
    fetchPrices();
  }, []);

  // Akrilik State
  const [akrilikP, setAkrilikP] = useState<number | ''>('');
  const [akrilikL, setAkrilikL] = useState<number | ''>('');
  const [akrilikT, setAkrilikT] = useState<number>(2);

  // Cutting State
  const [cuttingTime, setCuttingTime] = useState<number | ''>('');
  const [cuttingType, setCuttingType] = useState<'umum' | 'khusus'>('umum');

  // UV Print State
  const [uvP, setUvP] = useState<number | ''>('');
  const [uvL, setUvL] = useState<number | ''>('');
  const [uvType, setUvType] = useState<'umum' | 'khusus'>('umum');

  // Plakat State
  const [plakatAtasP, setPlakatAtasP] = useState<number | ''>('');
  const [plakatAtasL, setPlakatAtasL] = useState<number | ''>('');
  const [plakatAtasT, setPlakatAtasT] = useState<number>(2);

  const [plakatKakiP, setPlakatKakiP] = useState<number | ''>('');
  const [plakatKakiL, setPlakatKakiL] = useState<number | ''>('');
  const [plakatKakiT, setPlakatKakiT] = useState<number>(2);

  const [plakatBox, setPlakatBox] = useState<number | ''>('');
  const [plakatTambahan, setPlakatTambahan] = useState<number | ''>('');

  // Save handler untuk Supabase dan localStorage backup
  const handleSavePengaturan = async () => {
    // Save to localStorage as backup
    localStorage.setItem('karyaVeteranPrices', JSON.stringify(basePrices));
    
    // Save to Supabase
    try {
      const { error } = await supabase
        .from('base_prices')
        .update({
          akrilik: basePrices.akrilik,
          cutting_umum: basePrices.cuttingUmum,
          cutting_khusus: basePrices.cuttingKhusus,
          uv_umum: basePrices.uvUmum,
          uv_khusus: basePrices.uvKhusus,
          harga_plakat_finishing_dan_print: basePrices.hargaPlakatFinishingDanPrint,
          harga_kaki_plakat_finishing: basePrices.hargaKakiPlakatFinishing
        })
        .eq('id', 1);

      if (error) {
        console.error("Gagal menyimpan ke Supabase", error);
        alert("Gagal menyimpan ke Supabase: " + error.message);
      } else {
        alert("Harga berhasil disimpan dan disinkronisasikan ke Supabase!");
        setIsSettingsOpen(false);
      }
    } catch (error: any) {
      console.error("Gagal menyimpan ke Supabase", error);
      alert("Terjadi kesalahan sistem saat menyimpan ke Supabase!");
    }
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount);
  };

  const calculateAkrilik = () => {
    const p = Number(akrilikP) || 0;
    const l = Number(akrilikL) || 0;
    const t = akrilikT / 10; // Convert mm to cm
    return p * l * t * basePrices.akrilik;
  };

  const calculateCutting = () => {
    const time = Number(cuttingTime) || 0;
    const price = cuttingType === 'umum' ? basePrices.cuttingUmum : basePrices.cuttingKhusus;
    return time * price;
  };

  const calculateUv = () => {
    const p = Number(uvP) || 0;
    const l = Number(uvL) || 0;
    const price = uvType === 'umum' ? basePrices.uvUmum : basePrices.uvKhusus;
    return p * l * price;
  };

  const calculatePlakat = () => {
    const atasP = Number(plakatAtasP) || 0;
    const atasL = Number(plakatAtasL) || 0;
    const atasT = plakatAtasT / 10; // Convert mm to cm
    const atasTotal = atasP * atasL * atasT * basePrices.hargaPlakatFinishingDanPrint;

    const kakiP = Number(plakatKakiP) || 0;
    const kakiL = Number(plakatKakiL) || 0;
    const kakiT = plakatKakiT / 10; // Convert mm to cm
    const kakiTotal = kakiP * kakiL * kakiT * basePrices.hargaKakiPlakatFinishing;

    const boxTotal = Number(plakatBox) || 0;
    const tambahanTotal = Number(plakatTambahan) || 0;

    return atasTotal + kakiTotal + boxTotal + tambahanTotal;
  };

  const getTotal = () => {
    if (activeTab === 'akrilik') return calculateAkrilik();
    if (activeTab === 'cutting') return calculateCutting();
    if (activeTab === 'uv') return calculateUv();
    if (activeTab === 'plakat') return calculatePlakat();
    return 0;
  };

  return (
    <div className="min-h-screen bg-neutral-50 dark:bg-neutral-950 text-neutral-900 dark:text-neutral-50 font-sans selection:bg-neutral-200 dark:selection:bg-neutral-800 transition-colors duration-200">
      {/* Header */}
      <header className="bg-white dark:bg-neutral-900 border-b border-neutral-200 dark:border-neutral-800 sticky top-0 z-10 transition-colors duration-200">
        <div className="max-w-md mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-neutral-900 dark:bg-neutral-100 text-white dark:text-neutral-900 rounded-lg flex items-center justify-center transition-colors">
              <Calculator size={18} />
            </div>
            <h1 className="font-semibold text-lg tracking-tight">Karya Veteran</h1>
          </div>
          <div className="flex items-center gap-1">
            {isInstallable && (
              <button
                onClick={handleInstallClick}
                className="p-2 text-neutral-500 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-neutral-100 hover:bg-neutral-100 dark:hover:bg-neutral-800 rounded-full transition-colors"
                aria-label="Install App"
              >
                <Download size={20} />
              </button>
            )}
            <button
              onClick={() => setIsDarkMode(!isDarkMode)}
              className="p-2 text-neutral-500 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-neutral-100 hover:bg-neutral-100 dark:hover:bg-neutral-800 rounded-full transition-colors"
              aria-label="Toggle Dark Mode"
            >
              {isDarkMode ? <Sun size={20} /> : <Moon size={20} />}
            </button>
            <button
              onClick={() => setIsSettingsOpen(true)}
              className="p-2 text-neutral-500 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-neutral-100 hover:bg-neutral-100 dark:hover:bg-neutral-800 rounded-full transition-colors"
              aria-label="Pengaturan Harga"
            >
              <Settings size={20} />
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-md mx-auto p-4 pb-32">
        {/* Tabs */}
        <div className="flex p-1 bg-neutral-200/50 dark:bg-neutral-800/50 rounded-xl mb-6 transition-colors">
          <button
            onClick={() => setActiveTab('akrilik')}
            className={`flex-1 py-2 flex items-center justify-center gap-1.5 text-sm font-medium rounded-lg transition-all ${
              activeTab === 'akrilik'
                ? 'bg-white dark:bg-neutral-700 text-neutral-900 dark:text-neutral-100 shadow-sm'
                : 'text-neutral-500 dark:text-neutral-400 hover:text-neutral-700 dark:hover:text-neutral-300'
            }`}
          >
            <Layers size={16} className="text-blue-500 dark:text-blue-400" />
            <span>Akrilik</span>
          </button>
          <button
            onClick={() => setActiveTab('cutting')}
            className={`flex-1 py-2 flex items-center justify-center gap-1.5 text-sm font-medium rounded-lg transition-all ${
              activeTab === 'cutting'
                ? 'bg-white dark:bg-neutral-700 text-neutral-900 dark:text-neutral-100 shadow-sm'
                : 'text-neutral-500 dark:text-neutral-400 hover:text-neutral-700 dark:hover:text-neutral-300'
            }`}
          >
            <Scissors size={16} className="text-orange-500 dark:text-orange-400" />
            <span>Cutting</span>
          </button>
          <button
            onClick={() => setActiveTab('uv')}
            className={`flex-1 py-2 flex items-center justify-center gap-1.5 text-sm font-medium rounded-lg transition-all ${
              activeTab === 'uv'
                ? 'bg-white dark:bg-neutral-700 text-neutral-900 dark:text-neutral-100 shadow-sm'
                : 'text-neutral-500 dark:text-neutral-400 hover:text-neutral-700 dark:hover:text-neutral-300'
            }`}
          >
            <Printer size={16} className="text-purple-500 dark:text-purple-400" />
            <span>UV Print</span>
          </button>
          <button
            onClick={() => setActiveTab('plakat')}
            className={`flex-1 py-2 flex items-center justify-center gap-1.5 text-sm font-medium rounded-lg transition-all ${
              activeTab === 'plakat'
                ? 'bg-white dark:bg-neutral-700 text-neutral-900 dark:text-neutral-100 shadow-sm'
                : 'text-neutral-500 dark:text-neutral-400 hover:text-neutral-700 dark:hover:text-neutral-300'
            }`}
          >
            <Award size={16} className="text-amber-500 dark:text-amber-400" />
            <span>Plakat</span>
          </button>
        </div>

        {/* Content */}
        <div className="bg-white dark:bg-neutral-900 rounded-2xl border border-neutral-200 dark:border-neutral-800 p-5 shadow-sm transition-colors duration-200">
          {activeTab === 'akrilik' && (
            <div className="space-y-5 animate-in fade-in slide-in-from-bottom-2 duration-300">
              <div className="flex items-center gap-2 text-neutral-800 dark:text-neutral-200 mb-2">
                <div className="p-1.5 bg-neutral-100 dark:bg-neutral-800 rounded-md transition-colors">
                  <Calculator size={16} />
                </div>
                <h2 className="font-medium">Jual Bahan Akrilik</h2>
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <LabelWithTooltip label="Panjang (cm)" tooltip="Masukkan panjang bahan dalam sentimeter (cm)." />
                  <input
                    type="number"
                    min="0"
                    value={akrilikP}
                    onChange={(e) => setAkrilikP(e.target.value ? Number(e.target.value) : '')}
                    className="w-full px-3 py-2.5 bg-neutral-50 dark:bg-neutral-950 border border-neutral-200 dark:border-neutral-800 rounded-lg focus:outline-none focus:ring-2 focus:ring-neutral-900/10 dark:focus:ring-neutral-100/10 focus:border-neutral-900 dark:focus:border-neutral-100 transition-all text-neutral-900 dark:text-neutral-100"
                    placeholder="0"
                  />
                </div>
                <div className="space-y-1.5">
                  <LabelWithTooltip label="Lebar (cm)" tooltip="Masukkan lebar bahan dalam sentimeter (cm)." />
                  <input
                    type="number"
                    min="0"
                    value={akrilikL}
                    onChange={(e) => setAkrilikL(e.target.value ? Number(e.target.value) : '')}
                    className="w-full px-3 py-2.5 bg-neutral-50 dark:bg-neutral-950 border border-neutral-200 dark:border-neutral-800 rounded-lg focus:outline-none focus:ring-2 focus:ring-neutral-900/10 dark:focus:ring-neutral-100/10 focus:border-neutral-900 dark:focus:border-neutral-100 transition-all text-neutral-900 dark:text-neutral-100"
                    placeholder="0"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <LabelWithTooltip label="Ketebalan (mm)" tooltip="Pilih ketebalan bahan dalam milimeter (mm). Nilai ini akan dikonversi ke cm saat kalkulasi." />
                <div className="grid grid-cols-4 gap-2">
                  {[2, 3, 5, 8, 10, 15, 20].map((t) => (
                    <button
                      key={t}
                      onClick={() => setAkrilikT(t)}
                      className={`py-2 text-sm font-medium rounded-lg border transition-all ${
                        akrilikT === t
                          ? 'bg-neutral-900 dark:bg-neutral-100 text-white dark:text-neutral-900 border-neutral-900 dark:border-neutral-100'
                          : 'bg-white dark:bg-neutral-900 text-neutral-600 dark:text-neutral-400 border-neutral-200 dark:border-neutral-800 hover:border-neutral-300 dark:hover:border-neutral-700 hover:bg-neutral-50 dark:hover:bg-neutral-800'
                      }`}
                    >
                      {t}
                    </button>
                  ))}
                </div>
              </div>
              
              <div className="pt-4 border-t border-neutral-100 dark:border-neutral-800 transition-colors">
                <div className="flex justify-between items-center text-sm text-neutral-500 dark:text-neutral-400">
                  <span>Rumus: P × L × T × Harga</span>
                  <span>{formatCurrency(basePrices.akrilik)} / cm</span>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'cutting' && (
            <div className="space-y-5 animate-in fade-in slide-in-from-bottom-2 duration-300">
              <div className="flex items-center gap-2 text-neutral-800 dark:text-neutral-200 mb-2">
                <div className="p-1.5 bg-neutral-100 dark:bg-neutral-800 rounded-md transition-colors">
                  <Scissors size={16} />
                </div>
                <h2 className="font-medium">Jasa Cutting</h2>
              </div>

              <div className="space-y-1.5">
                <LabelWithTooltip label="Lama Waktu (Menit)" tooltip="Total waktu pengerjaan mesin cutting dalam menit." />
                <input
                  type="number"
                  min="0"
                  value={cuttingTime}
                  onChange={(e) => setCuttingTime(e.target.value ? Number(e.target.value) : '')}
                  className="w-full px-3 py-2.5 bg-neutral-50 dark:bg-neutral-950 border border-neutral-200 dark:border-neutral-800 rounded-lg focus:outline-none focus:ring-2 focus:ring-neutral-900/10 dark:focus:ring-neutral-100/10 focus:border-neutral-900 dark:focus:border-neutral-100 transition-all text-lg text-neutral-900 dark:text-neutral-100"
                  placeholder="0"
                />
              </div>

              <div className="space-y-1.5">
                <LabelWithTooltip label="Jenis Harga" tooltip="Harga Umum untuk pelanggan standar. Harga Khusus untuk reseller atau langganan." />
                <div className="grid grid-cols-2 gap-3">
                  <button
                    onClick={() => setCuttingType('umum')}
                    className={`p-3 rounded-xl border text-left transition-all ${
                      cuttingType === 'umum'
                        ? 'bg-neutral-900 dark:bg-neutral-100 text-white dark:text-neutral-900 border-neutral-900 dark:border-neutral-100'
                        : 'bg-white dark:bg-neutral-900 text-neutral-600 dark:text-neutral-400 border-neutral-200 dark:border-neutral-800 hover:border-neutral-300 dark:hover:border-neutral-700 hover:bg-neutral-50 dark:hover:bg-neutral-800'
                    }`}
                  >
                    <div className="font-medium text-sm mb-1">Umum</div>
                    <div className={`text-xs ${cuttingType === 'umum' ? 'text-neutral-300 dark:text-neutral-600' : 'text-neutral-500 dark:text-neutral-500'}`}>
                      {formatCurrency(basePrices.cuttingUmum)} / mnt
                    </div>
                  </button>
                  <button
                    onClick={() => setCuttingType('khusus')}
                    className={`p-3 rounded-xl border text-left transition-all ${
                      cuttingType === 'khusus'
                        ? 'bg-neutral-900 dark:bg-neutral-100 text-white dark:text-neutral-900 border-neutral-900 dark:border-neutral-100'
                        : 'bg-white dark:bg-neutral-900 text-neutral-600 dark:text-neutral-400 border-neutral-200 dark:border-neutral-800 hover:border-neutral-300 dark:hover:border-neutral-700 hover:bg-neutral-50 dark:hover:bg-neutral-800'
                    }`}
                  >
                    <div className="font-medium text-sm mb-1">Khusus</div>
                    <div className={`text-xs ${cuttingType === 'khusus' ? 'text-neutral-300 dark:text-neutral-600' : 'text-neutral-500 dark:text-neutral-500'}`}>
                      {formatCurrency(basePrices.cuttingKhusus)} / mnt
                    </div>
                  </button>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'uv' && (
            <div className="space-y-5 animate-in fade-in slide-in-from-bottom-2 duration-300">
              <div className="flex items-center gap-2 text-neutral-800 dark:text-neutral-200 mb-2">
                <div className="p-1.5 bg-neutral-100 dark:bg-neutral-800 rounded-md transition-colors">
                  <Printer size={16} />
                </div>
                <h2 className="font-medium">Jasa UV Print</h2>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <LabelWithTooltip label="Panjang (cm)" tooltip="Panjang area yang akan dicetak UV dalam sentimeter (cm)." />
                  <input
                    type="number"
                    min="0"
                    value={uvP}
                    onChange={(e) => setUvP(e.target.value ? Number(e.target.value) : '')}
                    className="w-full px-3 py-2.5 bg-neutral-50 dark:bg-neutral-950 border border-neutral-200 dark:border-neutral-800 rounded-lg focus:outline-none focus:ring-2 focus:ring-neutral-900/10 dark:focus:ring-neutral-100/10 focus:border-neutral-900 dark:focus:border-neutral-100 transition-all text-neutral-900 dark:text-neutral-100"
                    placeholder="0"
                  />
                </div>
                <div className="space-y-1.5">
                  <LabelWithTooltip label="Lebar (cm)" tooltip="Lebar area yang akan dicetak UV dalam sentimeter (cm)." />
                  <input
                    type="number"
                    min="0"
                    value={uvL}
                    onChange={(e) => setUvL(e.target.value ? Number(e.target.value) : '')}
                    className="w-full px-3 py-2.5 bg-neutral-50 dark:bg-neutral-950 border border-neutral-200 dark:border-neutral-800 rounded-lg focus:outline-none focus:ring-2 focus:ring-neutral-900/10 dark:focus:ring-neutral-100/10 focus:border-neutral-900 dark:focus:border-neutral-100 transition-all text-neutral-900 dark:text-neutral-100"
                    placeholder="0"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <LabelWithTooltip label="Jenis Harga" tooltip="Harga Umum untuk pelanggan standar. Harga Khusus untuk reseller atau langganan." />
                <div className="grid grid-cols-2 gap-3">
                  <button
                    onClick={() => setUvType('umum')}
                    className={`p-3 rounded-xl border text-left transition-all ${
                      uvType === 'umum'
                        ? 'bg-neutral-900 dark:bg-neutral-100 text-white dark:text-neutral-900 border-neutral-900 dark:border-neutral-100'
                        : 'bg-white dark:bg-neutral-900 text-neutral-600 dark:text-neutral-400 border-neutral-200 dark:border-neutral-800 hover:border-neutral-300 dark:hover:border-neutral-700 hover:bg-neutral-50 dark:hover:bg-neutral-800'
                    }`}
                  >
                    <div className="font-medium text-sm mb-1">Umum</div>
                    <div className={`text-xs ${uvType === 'umum' ? 'text-neutral-300 dark:text-neutral-600' : 'text-neutral-500 dark:text-neutral-500'}`}>
                      {formatCurrency(basePrices.uvUmum)}
                    </div>
                  </button>
                  <button
                    onClick={() => setUvType('khusus')}
                    className={`p-3 rounded-xl border text-left transition-all ${
                      uvType === 'khusus'
                        ? 'bg-neutral-900 dark:bg-neutral-100 text-white dark:text-neutral-900 border-neutral-900 dark:border-neutral-100'
                        : 'bg-white dark:bg-neutral-900 text-neutral-600 dark:text-neutral-400 border-neutral-200 dark:border-neutral-800 hover:border-neutral-300 dark:hover:border-neutral-700 hover:bg-neutral-50 dark:hover:bg-neutral-800'
                    }`}
                  >
                    <div className="font-medium text-sm mb-1">Khusus</div>
                    <div className={`text-xs ${uvType === 'khusus' ? 'text-neutral-300 dark:text-neutral-600' : 'text-neutral-500 dark:text-neutral-500'}`}>
                      {formatCurrency(basePrices.uvKhusus)}
                    </div>
                  </button>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'plakat' && (
            <div className="space-y-6 animate-in fade-in slide-in-from-bottom-2 duration-300">
              <div className="flex items-center gap-2 text-neutral-800 dark:text-neutral-200 mb-2">
                <div className="p-1.5 bg-neutral-100 dark:bg-neutral-800 rounded-md transition-colors">
                  <Calculator size={16} />
                </div>
                <h2 className="font-medium">Harga Plakat Finishing dan Print</h2>
              </div>

              {/* Bagian Atas / Badan */}
              <div className="space-y-3">
                <h3 className="text-sm font-semibold text-neutral-900 dark:text-neutral-100 border-b border-neutral-100 dark:border-neutral-800 pb-2">Bagian Atas / Badan</h3>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <LabelWithTooltip label="Panjang (cm)" tooltip="Panjang bagian atas/badan plakat dalam sentimeter (cm)." />
                    <input
                      type="number"
                      min="0"
                      value={plakatAtasP}
                      onChange={(e) => setPlakatAtasP(e.target.value ? Number(e.target.value) : '')}
                      className="w-full px-3 py-2.5 bg-neutral-50 dark:bg-neutral-950 border border-neutral-200 dark:border-neutral-800 rounded-lg focus:outline-none focus:ring-2 focus:ring-neutral-900/10 dark:focus:ring-neutral-100/10 focus:border-neutral-900 dark:focus:border-neutral-100 transition-all text-neutral-900 dark:text-neutral-100"
                      placeholder="0"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <LabelWithTooltip label="Lebar (cm)" tooltip="Lebar bagian atas/badan plakat dalam sentimeter (cm)." />
                    <input
                      type="number"
                      min="0"
                      value={plakatAtasL}
                      onChange={(e) => setPlakatAtasL(e.target.value ? Number(e.target.value) : '')}
                      className="w-full px-3 py-2.5 bg-neutral-50 dark:bg-neutral-950 border border-neutral-200 dark:border-neutral-800 rounded-lg focus:outline-none focus:ring-2 focus:ring-neutral-900/10 dark:focus:ring-neutral-100/10 focus:border-neutral-900 dark:focus:border-neutral-100 transition-all text-neutral-900 dark:text-neutral-100"
                      placeholder="0"
                    />
                  </div>
                </div>
                <div className="space-y-1.5">
                  <LabelWithTooltip label="Ketebalan (mm)" tooltip="Ketebalan bahan atas plakat dalam milimeter (mm)." />
                  <div className="grid grid-cols-4 gap-2">
                    {[2, 3, 5, 8, 10, 15, 20].map((t) => (
                      <button
                        key={t}
                        onClick={() => setPlakatAtasT(t)}
                        className={`py-2 text-sm font-medium rounded-lg border transition-all ${
                          plakatAtasT === t
                            ? 'bg-neutral-900 dark:bg-neutral-100 text-white dark:text-neutral-900 border-neutral-900 dark:border-neutral-100'
                            : 'bg-white dark:bg-neutral-900 text-neutral-600 dark:text-neutral-400 border-neutral-200 dark:border-neutral-800 hover:border-neutral-300 dark:hover:border-neutral-700 hover:bg-neutral-50 dark:hover:bg-neutral-800'
                        }`}
                      >
                        {t}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Bagian Kaki */}
              <div className="space-y-3 pt-2">
                <h3 className="text-sm font-semibold text-neutral-900 dark:text-neutral-100 border-b border-neutral-100 dark:border-neutral-800 pb-2">Bagian Kaki</h3>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <LabelWithTooltip label="Panjang (cm)" tooltip="Panjang bagian kaki plakat dalam sentimeter (cm)." />
                    <input
                      type="number"
                      min="0"
                      value={plakatKakiP}
                      onChange={(e) => setPlakatKakiP(e.target.value ? Number(e.target.value) : '')}
                      className="w-full px-3 py-2.5 bg-neutral-50 dark:bg-neutral-950 border border-neutral-200 dark:border-neutral-800 rounded-lg focus:outline-none focus:ring-2 focus:ring-neutral-900/10 dark:focus:ring-neutral-100/10 focus:border-neutral-900 dark:focus:border-neutral-100 transition-all text-neutral-900 dark:text-neutral-100"
                      placeholder="0"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <LabelWithTooltip label="Tinggi (cm)" tooltip="Tinggi bagian kaki plakat dalam sentimeter (cm)." />
                    <input
                      type="number"
                      min="0"
                      value={plakatKakiL}
                      onChange={(e) => setPlakatKakiL(e.target.value ? Number(e.target.value) : '')}
                      className="w-full px-3 py-2.5 bg-neutral-50 dark:bg-neutral-950 border border-neutral-200 dark:border-neutral-800 rounded-lg focus:outline-none focus:ring-2 focus:ring-neutral-900/10 dark:focus:ring-neutral-100/10 focus:border-neutral-900 dark:focus:border-neutral-100 transition-all text-neutral-900 dark:text-neutral-100"
                      placeholder="0"
                    />
                  </div>
                </div>
                <div className="space-y-1.5">
                  <LabelWithTooltip label="Ketebalan (mm)" tooltip="Ketebalan bahan kaki plakat dalam milimeter (mm)." />
                  <div className="grid grid-cols-4 gap-2">
                    {[2, 3, 5, 8, 10, 15, 20, 30, 40, 50, 60].map((t) => (
                      <button
                        key={t}
                        onClick={() => setPlakatKakiT(t)}
                        className={`py-2 text-sm font-medium rounded-lg border transition-all ${
                          plakatKakiT === t
                            ? 'bg-neutral-900 dark:bg-neutral-100 text-white dark:text-neutral-900 border-neutral-900 dark:border-neutral-100'
                            : 'bg-white dark:bg-neutral-900 text-neutral-600 dark:text-neutral-400 border-neutral-200 dark:border-neutral-800 hover:border-neutral-300 dark:hover:border-neutral-700 hover:bg-neutral-50 dark:hover:bg-neutral-800'
                        }`}
                      >
                        {t}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Opsional */}
              <div className="space-y-3 pt-2">
                <h3 className="text-sm font-semibold text-neutral-900 dark:text-neutral-100 border-b border-neutral-100 dark:border-neutral-800 pb-2">Opsional</h3>
                
                <div className="space-y-1.5">
                  <LabelWithTooltip label="Box Plakat (Rp)" tooltip="Biaya tambahan untuk box plakat (opsional)." />
                  <input
                    type="number"
                    min="0"
                    value={plakatBox}
                    onChange={(e) => setPlakatBox(e.target.value ? Number(e.target.value) : '')}
                    className="w-full px-3 py-2.5 bg-neutral-50 dark:bg-neutral-950 border border-neutral-200 dark:border-neutral-800 rounded-lg focus:outline-none focus:ring-2 focus:ring-neutral-900/10 dark:focus:ring-neutral-100/10 focus:border-neutral-900 dark:focus:border-neutral-100 transition-all text-neutral-900 dark:text-neutral-100"
                    placeholder="0"
                  />
                </div>

                <div className="space-y-1.5">
                  <LabelWithTooltip label="Tambahan Lainnya (Rp)" tooltip="Biaya tambahan lainnya seperti plat nama, dsb (opsional)." />
                  <input
                    type="number"
                    min="0"
                    value={plakatTambahan}
                    onChange={(e) => setPlakatTambahan(e.target.value ? Number(e.target.value) : '')}
                    className="w-full px-3 py-2.5 bg-neutral-50 dark:bg-neutral-950 border border-neutral-200 dark:border-neutral-800 rounded-lg focus:outline-none focus:ring-2 focus:ring-neutral-900/10 dark:focus:ring-neutral-100/10 focus:border-neutral-900 dark:focus:border-neutral-100 transition-all text-neutral-900 dark:text-neutral-100"
                    placeholder="0"
                  />
                </div>
              </div>

            </div>
          )}
        </div>
      </main>

      {/* Fixed Bottom Result */}
      <div className="fixed bottom-0 left-0 right-0 bg-white dark:bg-neutral-900 border-t border-neutral-200 dark:border-neutral-800 p-4 pb-safe shadow-[0_-10px_40px_rgba(0,0,0,0.05)] dark:shadow-[0_-10px_40px_rgba(0,0,0,0.2)] transition-colors duration-200">
        <div className="max-w-md mx-auto flex items-center justify-between">
          <div>
            <div className="text-xs font-medium text-neutral-500 dark:text-neutral-400 uppercase tracking-wider mb-1">Total Biaya</div>
            <div className="text-2xl font-bold text-neutral-900 dark:text-neutral-50 tracking-tight">
              {formatCurrency(getTotal())}
            </div>
          </div>
          <button 
            onClick={() => {
              // Reset current tab
              if (activeTab === 'akrilik') { setAkrilikP(''); setAkrilikL(''); }
              if (activeTab === 'cutting') { setCuttingTime(''); }
              if (activeTab === 'uv') { setUvP(''); setUvL(''); }
              if (activeTab === 'plakat') {
                setPlakatAtasP(''); setPlakatAtasL('');
                setPlakatKakiP(''); setPlakatKakiL('');
                setPlakatBox(''); setPlakatTambahan('');
              }
            }}
            className="px-5 py-2.5 bg-neutral-100 dark:bg-neutral-800 hover:bg-neutral-200 dark:hover:bg-neutral-700 text-neutral-700 dark:text-neutral-300 font-medium rounded-xl transition-colors text-sm"
          >
            Reset
          </button>
        </div>
      </div>

      {/* Settings Modal */}
      {isSettingsOpen && (
        <div className="fixed inset-0 bg-black/40 dark:bg-black/60 backdrop-blur-sm z-50 flex items-end sm:items-center justify-center animate-in fade-in duration-200">
          <div className="bg-white dark:bg-neutral-900 w-full max-w-md sm:rounded-2xl rounded-t-2xl shadow-2xl overflow-hidden animate-in slide-in-from-bottom-8 sm:slide-in-from-bottom-4 duration-300 max-h-[90vh] flex flex-col border border-neutral-200 dark:border-neutral-800">
            <div className="flex items-center justify-between p-4 border-b border-neutral-100 dark:border-neutral-800">
              <h2 className="font-semibold text-lg text-neutral-900 dark:text-neutral-100">Pengaturan Harga Dasar</h2>
              <button 
                onClick={() => setIsSettingsOpen(false)}
                className="p-2 text-neutral-400 hover:text-neutral-700 dark:hover:text-neutral-200 hover:bg-neutral-100 dark:hover:bg-neutral-800 rounded-full transition-colors"
              >
                <X size={20} />
              </button>
            </div>
            
            <div className="p-4 overflow-y-auto space-y-6">
              {/* Akrilik Settings */}
              <div className="space-y-3">
                <h3 className="text-sm font-semibold text-neutral-900 dark:text-neutral-100 flex items-center gap-2">
                  <Calculator size={14} className="text-neutral-500 dark:text-neutral-400" />
                  Bahan Akrilik
                </h3>
                <div className="space-y-1.5">
                  <LabelWithTooltip label="Harga per cm (Rp)" tooltip="Harga dasar bahan akrilik per sentimeter persegi." isSettings={true} />
                  <input
                    type="number"
                    value={basePrices.akrilik}
                    onChange={(e) => setBasePrices({...basePrices, akrilik: Number(e.target.value)})}
                    className="w-full px-3 py-2 bg-neutral-50 dark:bg-neutral-950 border border-neutral-200 dark:border-neutral-800 rounded-lg focus:outline-none focus:ring-2 focus:ring-neutral-900/10 dark:focus:ring-neutral-100/10 focus:border-neutral-900 dark:focus:border-neutral-100 text-neutral-900 dark:text-neutral-100"
                  />
                </div>
              </div>

              <div className="h-px bg-neutral-100 dark:bg-neutral-800" />

              {/* Plakat Settings */}
              <div className="space-y-3">
                <h3 className="text-sm font-semibold text-neutral-900 dark:text-neutral-100 flex items-center gap-2">
                  <Calculator size={14} className="text-neutral-500 dark:text-neutral-400" />
                  Harga Plakat Finishing dan Print
                </h3>
                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1.5">
                    <LabelWithTooltip label="Bagian Atas (Rp/cm)" tooltip="Harga dasar untuk bagian atas/badan plakat per sentimeter persegi." isSettings={true} />
                    <input
                      type="number"
                      value={basePrices.hargaPlakatFinishingDanPrint}
                      onChange={(e) => setBasePrices({...basePrices, hargaPlakatFinishingDanPrint: Number(e.target.value)})}
                      className="w-full px-3 py-2 bg-neutral-50 dark:bg-neutral-950 border border-neutral-200 dark:border-neutral-800 rounded-lg focus:outline-none focus:ring-2 focus:ring-neutral-900/10 dark:focus:ring-neutral-100/10 focus:border-neutral-900 dark:focus:border-neutral-100 text-neutral-900 dark:text-neutral-100"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <LabelWithTooltip label="Bagian Kaki (Rp/cm)" tooltip="Harga dasar untuk bagian kaki plakat per sentimeter persegi." isSettings={true} />
                    <input
                      type="number"
                      value={basePrices.hargaKakiPlakatFinishing}
                      onChange={(e) => setBasePrices({...basePrices, hargaKakiPlakatFinishing: Number(e.target.value)})}
                      className="w-full px-3 py-2 bg-neutral-50 dark:bg-neutral-950 border border-neutral-200 dark:border-neutral-800 rounded-lg focus:outline-none focus:ring-2 focus:ring-neutral-900/10 dark:focus:ring-neutral-100/10 focus:border-neutral-900 dark:focus:border-neutral-100 text-neutral-900 dark:text-neutral-100"
                    />
                  </div>
                </div>
              </div>

              <div className="h-px bg-neutral-100 dark:bg-neutral-800" />

              {/* Cutting Settings */}
              <div className="space-y-3">
                <h3 className="text-sm font-semibold text-neutral-900 dark:text-neutral-100 flex items-center gap-2">
                  <Scissors size={14} className="text-neutral-500 dark:text-neutral-400" />
                  Jasa Cutting (per menit)
                </h3>
                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1.5">
                    <LabelWithTooltip label="Harga Umum" tooltip="Harga standar per menit untuk pelanggan umum." isSettings={true} />
                    <input
                      type="number"
                      value={basePrices.cuttingUmum}
                      onChange={(e) => setBasePrices({...basePrices, cuttingUmum: Number(e.target.value)})}
                      className="w-full px-3 py-2 bg-neutral-50 dark:bg-neutral-950 border border-neutral-200 dark:border-neutral-800 rounded-lg focus:outline-none focus:ring-2 focus:ring-neutral-900/10 dark:focus:ring-neutral-100/10 focus:border-neutral-900 dark:focus:border-neutral-100 text-neutral-900 dark:text-neutral-100"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <LabelWithTooltip label="Harga Khusus" tooltip="Harga khusus per menit untuk reseller/langganan." isSettings={true} />
                    <input
                      type="number"
                      value={basePrices.cuttingKhusus}
                      onChange={(e) => setBasePrices({...basePrices, cuttingKhusus: Number(e.target.value)})}
                      className="w-full px-3 py-2 bg-neutral-50 dark:bg-neutral-950 border border-neutral-200 dark:border-neutral-800 rounded-lg focus:outline-none focus:ring-2 focus:ring-neutral-900/10 dark:focus:ring-neutral-100/10 focus:border-neutral-900 dark:focus:border-neutral-100 text-neutral-900 dark:text-neutral-100"
                    />
                  </div>
                </div>
              </div>

              <div className="h-px bg-neutral-100 dark:bg-neutral-800" />

              {/* UV Print Settings */}
              <div className="space-y-3">
                <h3 className="text-sm font-semibold text-neutral-900 dark:text-neutral-100 flex items-center gap-2">
                  <Printer size={14} className="text-neutral-500 dark:text-neutral-400" />
                  Jasa UV Print
                </h3>
                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1.5">
                    <LabelWithTooltip label="Harga Umum" tooltip="Harga standar per cm persegi untuk pelanggan umum." isSettings={true} />
                    <input
                      type="number"
                      value={basePrices.uvUmum}
                      onChange={(e) => setBasePrices({...basePrices, uvUmum: Number(e.target.value)})}
                      className="w-full px-3 py-2 bg-neutral-50 dark:bg-neutral-950 border border-neutral-200 dark:border-neutral-800 rounded-lg focus:outline-none focus:ring-2 focus:ring-neutral-900/10 dark:focus:ring-neutral-100/10 focus:border-neutral-900 dark:focus:border-neutral-100 text-neutral-900 dark:text-neutral-100"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <LabelWithTooltip label="Harga Khusus" tooltip="Harga khusus per cm persegi untuk reseller/langganan." isSettings={true} />
                    <input
                      type="number"
                      value={basePrices.uvKhusus}
                      onChange={(e) => setBasePrices({...basePrices, uvKhusus: Number(e.target.value)})}
                      className="w-full px-3 py-2 bg-neutral-50 dark:bg-neutral-950 border border-neutral-200 dark:border-neutral-800 rounded-lg focus:outline-none focus:ring-2 focus:ring-neutral-900/10 dark:focus:ring-neutral-100/10 focus:border-neutral-900 dark:focus:border-neutral-100 text-neutral-900 dark:text-neutral-100"
                    />
                  </div>
                </div>
              </div>
            </div>
            
            <div className="p-4 border-t border-neutral-100 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-950">
              <button
                onClick={handleSavePengaturan}
                className="w-full py-3 bg-neutral-900 dark:bg-neutral-100 hover:bg-neutral-800 dark:hover:bg-neutral-200 text-white dark:text-neutral-900 font-medium rounded-xl transition-colors flex items-center justify-center gap-2"
              >
                <Save size={18} />
                Simpan Pengaturan
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
