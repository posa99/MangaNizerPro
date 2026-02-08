
import React, { useState, useCallback, useRef, useEffect } from 'react';
import * as htmlToImage from "https://esm.sh/html-to-image";
import { GeminiService } from './services/geminiService';
import { MANGA_STYLES } from './constants';
import { MangaStyle, StyleOption, TransformationResult } from './types';

// Components
const Header: React.FC = () => (
  <header className="relative bg-black text-white py-8 px-6 overflow-hidden border-b-[8px] border-red-600">
    <div className="absolute inset-0 speed-lines opacity-10 pointer-events-none"></div>
    <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between relative z-10 gap-6">
      <div className="text-center md:text-left">
        <h1 className="manga-font text-5xl sm:text-6xl md:text-8xl italic uppercase tracking-tighter leading-none select-none">
          Manga<span className="text-red-600">izer</span> Pro
        </h1>
        <div className="flex items-center justify-center md:justify-start gap-4 mt-2">
          <p className="jp-font font-black text-gray-400 text-base md:text-lg tracking-[0.3em] text-shadow-sm">マンガ化プロ</p>
          <span className="h-1.5 w-12 bg-red-600"></span>
          <p className="text-sm font-black uppercase tracking-[0.2em] text-red-500">Master Collection</p>
        </div>
      </div>
      
      <div className="flex flex-col items-center md:items-end">
        <div className="bg-white text-black px-4 py-1.5 skew-x-[-15deg] border-2 border-black shadow-[4px_4px_0px_#dc2626] mb-2">
          <span className="inline-block skew-x-[15deg] font-black text-xs uppercase tracking-widest">Ink Precision Mode</span>
        </div>
      </div>
    </div>
  </header>
);

const Footer: React.FC = () => (
  <footer className="bg-white text-slate-900 py-20 px-6 border-t-[6px] border-black relative overflow-hidden">
    <div className="absolute inset-0 screentone pointer-events-none opacity-5"></div>
    <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-16 relative z-10">
      <div className="space-y-6">
        <h3 className="manga-font text-4xl italic">MANGAIZER STUDIO</h3>
        <p className="text-slate-600 font-medium leading-relaxed">
          Crafting digital narratives through advanced AI ink rendering. Convert any scene into a serialized-quality masterpiece with our specialized screening technology.
        </p>
      </div>
      
      <div className="space-y-6">
        <h4 className="font-black uppercase tracking-[0.2em] text-sm border-b-4 border-red-600 inline-block pb-2">Production</h4>
        <div className="flex items-center gap-5">
          <div className="w-16 h-16 bg-black rounded-2xl flex items-center justify-center text-white font-black text-3xl manga-font shadow-lg">M</div>
          <div>
            <p className="font-black text-xl">Mangaizer Studio</p>
            <p className="text-slate-500 font-bold uppercase text-xs tracking-widest">Global Serialization</p>
          </div>
        </div>
      </div>

      <div className="space-y-6">
        <h4 className="font-black uppercase tracking-[0.2em] text-sm border-b-4 border-red-600 inline-block pb-2">Documentation</h4>
        <ul className="space-y-3 font-bold text-sm text-slate-700">
          <li><a href="#" className="hover:text-red-600 transition-all flex items-center gap-2"><span>→</span> Screen Toning Guide</a></li>
          <li><a href="#" className="hover:text-red-600 transition-all flex items-center gap-2"><span>→</span> Inking Techniques</a></li>
          <li><a href="#" className="hover:text-red-600 transition-all flex items-center gap-2"><span>→</span> Artist Licensing</a></li>
        </ul>
      </div>
    </div>
    <div className="max-w-7xl mx-auto mt-16 pt-10 border-t border-slate-100 flex flex-col md:flex-row justify-between items-center gap-6 text-xs font-black text-slate-400 uppercase tracking-[0.3em]">
      <p>© 2024 Mangaizer Studio. All Rights Reserved.</p>
      <p>High-Fidelity Rendering Engine v2.5</p>
    </div>
  </footer>
);

export default function App() {
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [activeStyle, setActiveStyle] = useState<StyleOption>(MANGA_STYLES[0]); 
  const [speechText, setSpeechText] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [result, setResult] = useState<TransformationResult | null>(null);
  const [history, setHistory] = useState<TransformationResult[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [showOriginal, setShowOriginal] = useState(false);
  const [copyStatus, setCopyStatus] = useState('Copy URL');
  
  const fileInputRef = useRef<HTMLInputElement>(null);
  const exportRef = useRef<HTMLDivElement>(null);
  const gemini = useRef(new GeminiService());

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 10 * 1024 * 1024) {
        setError("File exceeds 10MB studio limit.");
        return;
      }
      setSelectedFile(file);
      const reader = new FileReader();
      reader.onload = () => {
        setSelectedImage(reader.result as string);
        setError(null);
        setResult(null);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleTransform = async () => {
    if (!selectedImage || !selectedFile) return;

    setIsProcessing(true);
    setError(null);

    try {
      const customStyle = {
        ...activeStyle,
        addOn: speechText.trim() 
          ? `${activeStyle.addOn}\nIncorporate an authentic Japanese manga-style speech bubble containing exactly this text: "${speechText.trim()}". Position it naturally.` 
          : activeStyle.addOn
      };

      const transformedUrl = await gemini.current.transformToManga(
        selectedImage,
        selectedFile.type,
        customStyle
      );

      if (transformedUrl) {
        const newResult = {
          imageUrl: transformedUrl,
          originalUrl: selectedImage,
          style: activeStyle.id,
          timestamp: Date.now()
        };
        setResult(newResult);
        setHistory(prev => [newResult, ...prev].slice(0, 10));
      } else {
        setError("Inking failed. Please try again.");
      }
    } catch (err: any) {
      setError(err.message || "An unexpected error occurred during rendering.");
    } finally {
      setIsProcessing(false);
    }
  };

  const reset = () => {
    setSelectedImage(null);
    setSelectedFile(null);
    setResult(null);
    setError(null);
    setSpeechText('');
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const downloadImage = async (imageUrl?: string) => {
    if (imageUrl) {
      const link = document.createElement('a');
      link.href = imageUrl;
      link.download = `mangaizer_panel_${Date.now()}.png`;
      link.click();
      return;
    }

    if (exportRef.current) {
      try {
        // High quality export
        const dataUrl = await htmlToImage.toPng(exportRef.current, {
          pixelRatio: 2,
          backgroundColor: '#ffffff',
          cacheBust: true,
          // Skips elements during export
          filter: (node: HTMLElement) => {
            if (node.classList && (node.classList.contains('no-export'))) return false;
            return true;
          }
        });
        
        const link = document.createElement('a');
        link.download = `mangaizer_full_panel_${Date.now()}.png`;
        link.href = dataUrl;
        link.click();
      } catch (err) {
        console.error('Export Error:', err);
        if (result?.imageUrl) {
          const link = document.createElement('a');
          link.href = result.imageUrl;
          link.download = `ink_layer_fallback.png`;
          link.click();
        }
      }
    }
  };

  const copyToClipboard = async () => {
    if (!result) return;
    try {
      await navigator.clipboard.writeText(result.imageUrl);
      setCopyStatus('Copied!');
      setTimeout(() => setCopyStatus('Copy URL'), 2000);
    } catch (err) {
      setCopyStatus('Failed');
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-100 selection:bg-red-200 selection:text-red-900">
      <Header />

      <main className="flex-grow max-w-[1400px] mx-auto w-full px-6 py-12 lg:py-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 xl:gap-20">
          
          {/* Controls Column */}
          <div className="lg:col-span-5 space-y-10">
            
            {/* Step 1: Image Selection */}
            <section className="bg-white p-8 rounded-3xl border-2 border-black shadow-[8px_8px_0px_#000] relative overflow-hidden group">
              <div className="absolute top-0 right-0 p-4 opacity-5 pointer-events-none manga-font text-5xl group-hover:opacity-10 transition-opacity">SOURCE</div>
              <div className="flex items-center gap-4 mb-8">
                <span className="bg-red-600 text-white manga-font text-3xl px-4 py-1.5 rounded-xl shadow-md">01</span>
                <h2 className="manga-font text-3xl md:text-4xl uppercase tracking-wider">Canvas Select</h2>
              </div>
              
              {!selectedImage ? (
                <div 
                  onClick={() => fileInputRef.current?.click()}
                  className="group/btn relative border-4 border-dashed border-slate-200 rounded-2xl p-12 text-center cursor-pointer hover:border-red-500 hover:bg-red-50 transition-all duration-300"
                >
                  <input 
                    type="file" 
                    ref={fileInputRef} 
                    className="hidden" 
                    accept="image/*"
                    onChange={handleFileChange}
                  />
                  <div className="mb-6 transform group-hover/btn:scale-110 group-hover/btn:rotate-3 transition-transform duration-500">
                    <svg className="w-20 h-20 mx-auto text-slate-300 group-hover/btn:text-red-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                    </svg>
                  </div>
                  <p className="font-black text-slate-700 text-xl uppercase tracking-widest">Import Reference</p>
                  <p className="text-xs font-bold text-slate-400 mt-3 tracking-widest">JPG, PNG, WEBP • Max 10MB</p>
                </div>
              ) : (
                <div className="relative group/preview">
                  <div className="overflow-hidden rounded-2xl border-4 border-black aspect-video md:aspect-auto shadow-xl">
                    <img 
                      src={selectedImage} 
                      alt="Source Reference" 
                      className="w-full h-full md:h-80 object-cover group-hover/preview:scale-105 transition-transform duration-700"
                    />
                  </div>
                  <button 
                    onClick={reset}
                    className="absolute -top-4 -right-4 bg-red-600 text-white p-3 rounded-full shadow-xl hover:bg-black transition-all z-20 border-4 border-white active:scale-90"
                  >
                    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M6 18L18 6M6 6l12 12" />
                    </svg>
                  </button>
                </div>
              )}
            </section>

            {/* Step 2: Custom Text */}
            <section className="bg-white p-8 rounded-3xl border-2 border-black shadow-[8px_8px_0px_#000] relative overflow-hidden group">
               <div className="absolute top-0 right-0 p-4 opacity-5 pointer-events-none manga-font text-5xl rotate-6 group-hover:opacity-10 transition-opacity">TEXT</div>
              <div className="flex items-center gap-4 mb-8">
                <span className="bg-slate-800 text-white manga-font text-3xl px-4 py-1.5 rounded-xl shadow-md">02</span>
                <h2 className="manga-font text-3xl md:text-4xl uppercase tracking-wider">Dialogue</h2>
              </div>
              <div className="relative">
                <textarea 
                  value={speechText}
                  onChange={(e) => setSpeechText(e.target.value)}
                  placeholder="Inscribe your words here..."
                  className="w-full h-32 p-6 rounded-2xl border-4 border-slate-100 bg-slate-50 focus:border-red-600 focus:bg-white outline-none font-black text-base transition-all resize-none shadow-inner"
                />
                <div className="absolute bottom-4 right-4 text-[10px] font-black text-slate-300 uppercase tracking-widest">Studio Script</div>
              </div>
            </section>

            {/* Step 3: Style Engine */}
            <section className="bg-white p-8 rounded-3xl border-2 border-black shadow-[8px_8px_0px_#000] group">
              <div className="flex items-center gap-4 mb-8">
                <span className="bg-black text-white manga-font text-3xl px-4 py-1.5 rounded-xl shadow-md">03</span>
                <h2 className="manga-font text-3xl md:text-4xl uppercase tracking-wider">Ink Style</h2>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {MANGA_STYLES.map((style) => (
                  <button
                    key={style.id}
                    onClick={() => {
                      setActiveStyle(style);
                      setResult(null); 
                    }}
                    className={`relative p-5 text-left rounded-2xl border-4 transition-all duration-300 group/item ${
                      activeStyle.id === style.id 
                        ? 'border-red-600 bg-red-50 ring-4 ring-red-100 shadow-md' 
                        : 'border-slate-100 hover:border-slate-300 bg-slate-50'
                    }`}
                  >
                    <div className={`font-black uppercase text-sm mb-2 transition-colors ${activeStyle.id === style.id ? 'text-red-700' : 'text-slate-700 group-hover/item:text-black'}`}>
                      {style.name}
                    </div>
                    <div className="text-[11px] font-bold leading-relaxed text-slate-400 line-clamp-2 uppercase tracking-tight italic">
                      {style.description}
                    </div>
                  </button>
                ))}
              </div>
            </section>

            {/* Action Trigger */}
            <button
              onClick={handleTransform}
              disabled={!selectedImage || isProcessing}
              className={`w-full py-8 rounded-3xl manga-font text-3xl md:text-5xl flex items-center justify-center gap-6 transition-all manga-btn-shadow border-4 border-black ${
                isProcessing || !selectedImage
                  ? 'bg-slate-300 text-slate-500 cursor-not-allowed grayscale'
                  : 'bg-red-600 text-white hover:bg-red-700 active:scale-95'
              }`}
            >
              {isProcessing ? (
                 <div className="flex items-center gap-5">
                    <svg className="animate-spin h-10 w-10 text-white" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    <span>INKING...</span>
                 </div>
              ) : (
                <div className="flex items-center gap-4">
                  <span>SERIALIZE NOW!</span>
                  <span className="text-xl opacity-50">⚡</span>
                </div>
              )}
            </button>
            
            {error && (
              <div className="bg-red-100 border-4 border-red-600 p-6 rounded-2xl flex items-start gap-4 animate-manga-pop">
                <div className="bg-red-600 text-white rounded-full p-1 mt-1">
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="4" d="M6 18L18 6M6 6l12 12" /></svg>
                </div>
                <p className="text-red-900 font-black uppercase text-sm tracking-widest">{error}</p>
              </div>
            )}
          </div>

          {/* Result Column */}
          <div className="lg:col-span-7">
            <div className="bg-white p-6 md:p-14 rounded-[3rem] border-4 border-black manga-panel-shadow min-h-[600px] lg:min-h-[850px] flex flex-col relative overflow-hidden">
              
              {/* Background Aesthetics */}
              <div className="absolute inset-0 border-[30px] border-transparent pointer-events-none group-hover:border-slate-50 transition-colors duration-500 z-0"></div>
              <div className="absolute top-0 right-0 p-10 opacity-5 pointer-events-none select-none">
                 <h2 className="manga-font text-[14vw] leading-none text-black">WHOOSH!</h2>
              </div>
              
              {/* Panel Header */}
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-12 gap-6 relative z-10 no-export">
                <div className="space-y-2">
                  <h2 className="manga-font text-5xl md:text-6xl italic leading-none tracking-tighter">THE SERIALIZATION</h2>
                  <div className="flex items-center gap-3">
                    <span className="h-1 w-16 bg-red-600"></span>
                    <p className="text-xs font-black text-slate-400 tracking-[0.4em] uppercase">Premium Ink Rendering</p>
                  </div>
                </div>
                
                {result && (
                  <div className="flex gap-3 w-full sm:w-auto">
                    <button 
                      onClick={copyToClipboard}
                      className="flex-grow sm:flex-grow-0 bg-slate-50 text-black border-4 border-black px-6 py-3 rounded-full text-xs font-black hover:bg-slate-200 transition-all active:scale-95 shadow-md"
                    >
                      {copyStatus}
                    </button>
                    <button 
                      onClick={() => downloadImage()}
                      className="flex-grow sm:flex-grow-0 bg-black text-white px-10 py-3 rounded-full text-sm font-black flex items-center justify-center gap-3 hover:bg-red-600 transition-all shadow-xl active:scale-95 border-2 border-white/20"
                    >
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M4 16v1a2 2 0 002 2h12a2 2 0 002-2v-1m-4-4l-4 4m0 0l-4-4m4 4V4" /></svg>
                      SAVE PANEL
                    </button>
                  </div>
                )}
              </div>

              {/* Main Visualization Area */}
              <div 
                ref={exportRef} 
                className="flex-grow relative flex items-center justify-center bg-white rounded-3xl overflow-hidden border-[8px] border-black shadow-2xl transition-all duration-700 aspect-[3/4] md:aspect-auto"
              >
                <div className="absolute inset-0 opacity-20 speed-lines pointer-events-none z-10"></div>
                <div className="absolute inset-0 opacity-30 screentone pointer-events-none z-0"></div>
                
                {isProcessing ? (
                  <div className="text-center z-20 p-12 space-y-10 no-export bg-white/80 backdrop-blur-sm w-full h-full flex flex-col items-center justify-center">
                    <div className="relative w-48 h-48 md:w-64 md:h-64">
                      <div className="absolute inset-0 border-[20px] border-slate-100 rounded-full"></div>
                      <div className="absolute inset-0 border-[20px] border-red-600 rounded-full border-t-transparent animate-spin"></div>
                      <div className="absolute inset-0 flex flex-col items-center justify-center">
                        <span className="manga-font text-5xl md:text-7xl text-slate-800 tracking-tighter italic">INKING</span>
                      </div>
                    </div>
                    <div className="space-y-4">
                      <p className="manga-font text-3xl text-slate-900 animate-pulse tracking-[0.2em] italic">DRAFTING CHAPTER...</p>
                      <div className="flex justify-center gap-3">
                        {[0, 200, 400].map(delay => (
                           <div key={delay} className="w-4 h-4 bg-red-600 rounded-full animate-bounce" style={{animationDelay: `${delay}ms`}}></div>
                        ))}
                      </div>
                    </div>
                  </div>
                ) : result ? (
                  <div key={result.timestamp} className="w-full h-full animate-manga-pop relative flex items-center justify-center bg-white">
                    <img 
                      src={showOriginal ? result.originalUrl : result.imageUrl} 
                      alt="Manga Visualization" 
                      className="max-w-full max-h-full object-contain"
                    />
                    
                    {/* Professional Manga Overlays */}
                    {!showOriginal && (
                      <>
                        <div className="absolute top-10 left-10 bg-black text-white px-6 py-2 text-sm font-black uppercase tracking-[0.2em] z-20 border-4 border-white shadow-2xl skew-x-[-12deg]">
                           <span className="inline-block skew-x-[12deg]">{activeStyle.name} SERIES</span>
                        </div>
                        
                        <div className="absolute bottom-10 right-10 bg-red-600 text-white px-6 py-2 text-sm font-black italic tracking-tighter z-20 border-4 border-black shadow-2xl">
                          VOL.01 / PAGE.01
                        </div>
                      </>
                    )}
                    
                    {/* Active Comparison Label */}
                    {showOriginal && (
                      <div className="absolute top-10 left-10 bg-slate-800 text-white px-6 py-2 text-sm font-black uppercase tracking-[0.2em] z-20 border-4 border-white shadow-2xl skew-x-[-12deg]">
                         <span className="inline-block skew-x-[12deg]">REFERENCE SOURCE</span>
                      </div>
                    )}
                    
                    {/* Interaction UI */}
                    <div className="absolute bottom-10 left-1/2 -translate-x-1/2 flex items-center gap-4 no-export">
                      <button 
                        onMouseDown={() => setShowOriginal(true)}
                        onMouseUp={() => setShowOriginal(false)}
                        onTouchStart={() => setShowOriginal(true)}
                        onTouchEnd={() => setShowOriginal(false)}
                        className="bg-white/95 backdrop-blur-md text-black border-4 border-black px-10 py-3 rounded-full text-xs font-black uppercase tracking-[0.2em] hover:bg-black hover:text-white transition-all shadow-2xl z-30 transform hover:scale-105 active:scale-95 select-none"
                      >
                        {showOriginal ? 'VIEWING SOURCE' : 'HOLD TO COMPARE'}
                      </button>
                    </div>

                    {/* Aesthetic Panel Borders (Hidden in export for clean look, or kept for flavor) */}
                    <div className="absolute right-6 top-1/2 -translate-y-1/2 flex flex-col gap-6 opacity-30 pointer-events-none hidden xl:flex no-export">
                        <div className="w-24 h-40 bg-slate-100 border-4 border-black rotate-2"></div>
                        <div className="w-32 h-20 bg-slate-200 border-4 border-black -rotate-6"></div>
                        <div className="w-24 h-32 bg-slate-50 border-4 border-black rotate-12"></div>
                    </div>
                  </div>
                ) : (
                  <div className="text-center text-slate-300 space-y-12 p-16 relative z-20 max-w-md no-export">
                    <div className="bg-slate-50 w-40 h-40 md:w-56 md:h-56 mx-auto rounded-[3rem] flex items-center justify-center border-4 border-slate-100 shadow-xl transform hover:rotate-12 hover:scale-110 transition-all duration-700">
                      <svg className="w-20 h-20 md:w-28 md:h-28 text-slate-200" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1" d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
                      </svg>
                    </div>
                    <div className="space-y-4">
                      <p className="manga-font text-4xl md:text-5xl text-slate-900 italic tracking-tighter uppercase leading-none">THE DRAFTING DESK</p>
                      <p className="font-bold text-slate-400 leading-relaxed uppercase text-xs tracking-[0.2em]">
                        Prepare your canvas, select your ink, and begin the serialization.
                      </p>
                    </div>
                  </div>
                )}
              </div>
              
              {/* Serialization History */}
              {history.length > 0 && (
                <div className="mt-16 pt-12 border-t-4 border-slate-50 relative no-export">
                   <div className="absolute -top-5 left-1/2 -translate-x-1/2 bg-white px-8">
                      <h3 className="text-[10px] font-black uppercase tracking-[0.5em] text-slate-300">STUDIO ARCHIVES</h3>
                   </div>
                  <div className="grid grid-cols-2 sm:grid-cols-5 gap-6">
                    {history.map((item, idx) => (
                      <div 
                        key={idx} 
                        className={`relative group aspect-[3/4] border-4 border-black rounded-lg overflow-hidden bg-white shadow-lg hover:-translate-y-3 hover:shadow-2xl transition-all duration-500 cursor-pointer ${idx % 2 === 0 ? 'rotate-1' : '-rotate-1'}`}
                        onClick={() => setResult(item)}
                      >
                        <img src={item.imageUrl} className="w-full h-full object-cover" loading="lazy" />
                        <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center backdrop-blur-[2px]">
                           <span className="manga-font text-white text-2xl tracking-tighter italic">LOAD</span>
                        </div>
                        <button 
                          onClick={(e) => { e.stopPropagation(); downloadImage(item.imageUrl); }}
                          className="absolute bottom-3 right-3 bg-red-600 text-white p-2.5 rounded-xl opacity-0 group-hover:opacity-100 transition-all shadow-xl active:scale-90 border-2 border-white/20"
                        >
                          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M4 16v1a2 2 0 002 2h12a2 2 0 002-2v-1m-4-4l-4 4m0 0l-4-4m4 4V4" /></svg>
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
