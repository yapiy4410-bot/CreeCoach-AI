import React, { useRef, useState, useEffect } from 'react';
import { PenTool, Check, Eraser, Sparkles, X, RotateCcw } from 'lucide-react';

interface SignaturePadModalProps {
  isOpen: boolean;
  onClose: () => void;
  candidateName: string;
  onSaveSignature: (signatureDataUrl: string, type: 'custom_canvas' | 'calligraphy_1' | 'calligraphy_2' | 'calligraphy_3') => void;
  currentType?: string;
}

export const SignaturePadModal: React.FC<SignaturePadModalProps> = ({
  isOpen,
  onClose,
  candidateName,
  onSaveSignature,
  currentType = 'calligraphy_1',
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const [activeTab, setActiveTab] = useState<'draw' | 'calligraphy'>('draw');
  const [selectedCalligraphy, setSelectedCalligraphy] = useState<'calligraphy_1' | 'calligraphy_2' | 'calligraphy_3'>(
    (currentType === 'calligraphy_2' || currentType === 'calligraphy_3') ? currentType : 'calligraphy_1'
  );
  const [hasDrawn, setHasDrawn] = useState(false);
  const [inkColor, setInkColor] = useState<string>('#1e3a8a'); // Royal Blue Ink by default

  useEffect(() => {
    if (isOpen && activeTab === 'draw') {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;
      ctx.strokeStyle = inkColor;
      ctx.lineWidth = 2.5;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
    }
  }, [isOpen, activeTab, inkColor]);

  if (!isOpen) return null;

  const getCoordinates = (e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>, canvas: HTMLCanvasElement) => {
    const rect = canvas.getBoundingClientRect();
    const clientX = 'touches' in e ? e.touches[0].clientX : e.clientX;
    const clientY = 'touches' in e ? e.touches[0].clientY : e.clientY;
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    return {
      x: (clientX - rect.left) * scaleX,
      y: (clientY - rect.top) * scaleY,
    };
  };

  const startDrawing = (e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    setIsDrawing(true);
    setHasDrawn(true);

    const { x, y } = getCoordinates(e, canvas);

    ctx.beginPath();
    ctx.moveTo(x, y);
  };

  const draw = (e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
    if (!isDrawing) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const { x, y } = getCoordinates(e, canvas);

    ctx.lineTo(x, y);
    ctx.stroke();
  };

  const stopDrawing = () => {
    setIsDrawing(false);
  };

  const clearCanvas = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    setHasDrawn(false);
  };

  const handleSave = () => {
    if (activeTab === 'draw') {
      const canvas = canvasRef.current;
      if (!canvas || !hasDrawn) {
        // If not drawn, fallback to selected calligraphy
        onSaveSignature('', selectedCalligraphy);
      } else {
        const dataUrl = canvas.toDataURL('image/png');
        onSaveSignature(dataUrl, 'custom_canvas');
      }
    } else {
      onSaveSignature('', selectedCalligraphy);
    }
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-xs animate-in fade-in duration-200">
      <div className="w-full max-w-lg bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-violet-50 dark:bg-violet-950/50 text-violet-600 dark:text-violet-400">
              <PenTool className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-sm text-slate-900 dark:text-white font-display">
                Signature Manuscrite Authentique
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Signez directement ou choisissez une calligraphie de maître
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-full text-slate-400 hover:text-slate-600 hover:bg-slate-100 dark:hover:bg-slate-800 transition"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Tab Switcher */}
        <div className="p-6 space-y-4">
          <div className="flex p-1 rounded-2xl bg-slate-100 dark:bg-slate-800/80 border border-slate-200/60 dark:border-slate-700/60">
            <button
              onClick={() => setActiveTab('draw')}
              className={`flex-1 py-2 rounded-xl text-xs font-bold transition flex items-center justify-center gap-2 ${
                activeTab === 'draw'
                  ? 'bg-white dark:bg-slate-900 text-violet-600 dark:text-violet-400 shadow-xs'
                  : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
              }`}
            >
              <PenTool className="w-3.5 h-3.5" />
              <span>Dessiner à la main</span>
            </button>
            <button
              onClick={() => setActiveTab('calligraphy')}
              className={`flex-1 py-2 rounded-xl text-xs font-bold transition flex items-center justify-center gap-2 ${
                activeTab === 'calligraphy'
                  ? 'bg-white dark:bg-slate-900 text-violet-600 dark:text-violet-400 shadow-xs'
                  : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
              }`}
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>Calligraphie élégante</span>
            </button>
          </div>

          {/* Draw Tab */}
          {activeTab === 'draw' && (
            <div className="space-y-3">
              <div className="flex items-center justify-between text-xs text-slate-500">
                <span>Dessinez votre signature avec la souris ou au doigt :</span>
                <div className="flex items-center gap-1.5">
                  <span className="text-[11px]">Encre :</span>
                  <button
                    type="button"
                    onClick={() => setInkColor('#1e3a8a')}
                    className={`w-4 h-4 rounded-full bg-blue-900 border ${inkColor === '#1e3a8a' ? 'ring-2 ring-violet-500 scale-110' : ''}`}
                    title="Bleu Roi"
                  />
                  <button
                    type="button"
                    onClick={() => setInkColor('#0f172a')}
                    className={`w-4 h-4 rounded-full bg-slate-900 border ${inkColor === '#0f172a' ? 'ring-2 ring-violet-500 scale-110' : ''}`}
                    title="Noir Encre de Chine"
                  />
                </div>
              </div>

              <div className="relative rounded-2xl border-2 border-dashed border-slate-300 dark:border-slate-700 bg-amber-50/20 dark:bg-slate-950 p-2 text-center overflow-hidden">
                <canvas
                  ref={canvasRef}
                  width={460}
                  height={160}
                  onMouseDown={startDrawing}
                  onMouseMove={draw}
                  onMouseUp={stopDrawing}
                  onMouseLeave={stopDrawing}
                  onTouchStart={startDrawing}
                  onTouchMove={draw}
                  onTouchEnd={stopDrawing}
                  className="w-full h-40 touch-none cursor-crosshair rounded-xl bg-white dark:bg-slate-950"
                />
                {!hasDrawn && (
                  <div className="absolute inset-0 pointer-events-none flex flex-col items-center justify-center text-slate-300 dark:text-slate-700 gap-1">
                    <PenTool className="w-6 h-6 stroke-1" />
                    <span className="text-xs font-medium">Zone de signature manuscrite</span>
                  </div>
                )}
                <div className="absolute bottom-2 right-2 flex items-center gap-1">
                  <button
                    onClick={clearCanvas}
                    type="button"
                    className="p-1.5 rounded-lg bg-white/90 dark:bg-slate-800/90 text-slate-600 dark:text-slate-300 hover:text-red-500 text-[11px] font-semibold border border-slate-200 dark:border-slate-700 shadow-xs flex items-center gap-1"
                  >
                    <Eraser className="w-3.5 h-3.5" />
                    <span>Effacer</span>
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Calligraphy Tab */}
          {activeTab === 'calligraphy' && (
            <div className="space-y-3">
              <p className="text-xs text-slate-500">
                Sélectionnez un style de signature calligraphique haute distinction :
              </p>

              <div className="space-y-2.5">
                {[
                  {
                    id: 'calligraphy_1' as const,
                    name: 'Plume Anglaise & Fluide',
                    fontClass: 'font-calligraphy-1',
                    desc: 'Style élancé, moderne et dynamique',
                  },
                  {
                    id: 'calligraphy_2' as const,
                    name: 'Paraphe Exécutif & Ciselé',
                    fontClass: 'font-calligraphy-2',
                    desc: 'Grande classe, parfait pour banques et direction générale',
                  },
                  {
                    id: 'calligraphy_3' as const,
                    name: 'Manuscrit Naturel & Sincère',
                    fontClass: 'font-calligraphy-3',
                    desc: 'Écriture authentique à la plume d\'oie',
                  },
                ].map((style) => {
                  const isSelected = selectedCalligraphy === style.id;
                  return (
                    <button
                      key={style.id}
                      type="button"
                      onClick={() => setSelectedCalligraphy(style.id)}
                      className={`w-full p-3.5 rounded-2xl border text-left transition flex items-center justify-between ${
                        isSelected
                          ? 'border-violet-500 bg-violet-50/50 dark:bg-violet-950/40 ring-2 ring-violet-500/40'
                          : 'border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800/40'
                      }`}
                    >
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-bold text-slate-900 dark:text-white">
                            {style.name}
                          </span>
                          <span className="text-[10px] text-slate-400">({style.desc})</span>
                        </div>
                        <div className={`text-2xl text-blue-900 dark:text-blue-300 py-1 ${style.fontClass}`}>
                          {candidateName || 'Konan Kouamé'}
                        </div>
                      </div>
                      <div className={`w-5 h-5 rounded-full flex items-center justify-center border ${
                        isSelected ? 'bg-violet-600 border-violet-600 text-white' : 'border-slate-300 dark:border-slate-700'
                      }`}>
                        {isSelected && <Check className="w-3.5 h-3.5" />}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {/* Footer Actions */}
        <div className="px-6 py-4 bg-slate-50 dark:bg-slate-950 border-t border-slate-100 dark:border-slate-800 flex items-center justify-end gap-2.5">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-600 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-800 transition"
          >
            Annuler
          </button>
          <button
            type="button"
            onClick={handleSave}
            className="px-5 py-2 rounded-xl bg-violet-600 hover:bg-violet-500 text-white text-xs font-bold shadow-md shadow-violet-600/20 transition flex items-center gap-1.5"
          >
            <Check className="w-4 h-4" />
            <span>Appliquer la signature</span>
          </button>
        </div>
      </div>
    </div>
  );
};
