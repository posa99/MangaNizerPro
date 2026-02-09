
import React, { useState, useCallback, useRef, useEffect } from 'react';
import * as htmlToImage from "https://esm.sh/html-to-image";
import { GeminiService } from './services/geminiService';
import { MANGA_STYLES } from './constants';
import { MangaStyle, StyleOption, TransformationResult } from './types';

// Standardized Manga Components
const Header: React.FC = () => (
  <header className="relative bg-black text-white py-6 md:py-12 px-6 overflow-hidden border-b-[8px] md:border-b-[12px] border-red-600">
    <div className="absolute inset-0 speed-lines opacity-10 pointer-events-none"></div>
    <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between relative z-10 gap-6">
      <div className="text-center md:text-left">
        <h1 className="manga-font text-5xl sm:text-7xl md:text-9xl italic uppercase tracking-tighter leading-none select-none drop-shadow-[6px_6px_0px_#dc2626]">
          Manga<span className="text-red-600">izer</span> Pro
        </h1>
        <div className="flex items-center justify-center md:justify-start gap-4 mt-2">
          <p className="jp-font font-black text-gray-400 text-sm md:text-xl tracking-[0.5em] uppercase">マンガ化プロ</p>
          <span className="h-1.5 w-16 bg-red-600"></span>
          <p className="text-[10px] md:text-xs font-black uppercase tracking-[0.4em] text-red-500 italic">Premium Studio Edition</p>
        </div>
      </div>
      
      <div className="flex flex-col items-center md:items-end gap-3 no-export">
        <div className="bg-white text-black px-6 py-2 skew-x-[-12deg] border-4 border-black shadow-[6px_6px_0px_#dc2626] transform hover:scale-105 transition-transform cursor-default">
          <span className="inline-block skew-x-[12deg] font-black text-xs uppercase tracking-widest">Ink Engine v2.5 Stable</span>
        </div>
      </div>
    </div>
  </header>
);

const Footer: React.FC = () => (
  <footer className="bg-white text-slate-900 py-20 px-6 border-t-[6px] border-black relative overflow-hidden no-export">
    <div className="absolute inset-0 screentone pointer-events-none opacity-5"></div>
    <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-16 relative z-10">
      <div className="space-y-6">
        <h3 className="manga-font text-5xl italic">STUDIO</h3>
        <p className="text-slate-600 font-medium leading-relaxed max-w-sm">
          The ultimate digital drafting table. Transform your reality into high-contrast serialized art with professional screentoning.
        </p>
      </div>
      
      <div className="space-y-6">
        <h4 className="font-black uppercase tracking-[0.2em] text-sm border-b-4 border-red-600 inline-block pb-2">Serialization</h4>
        <div className="flex items-center gap-5">
          <div className="w-20 h-20 bg-black rounded-2xl flex items-center justify-center text-white font-black text-4xl manga-font shadow-2xl">M</div>
          <div>
            <p className="font-black text-2xl uppercase tracking-tighter">Mangaizer Pro</p>
            <p className="text-slate-400 font-bold uppercase text-[10px] tracking-widest">Global Ink Rights Reserved</p>
          </div>
        </div>
      </div>

      <div className="space-y-6">
        <h4 className="font-black uppercase tracking-[0.2em] text-sm border-b-4 border-red-600 inline-block pb-2">Support</h4>
        <ul className="space-y-3 font-bold text-sm text-slate-500">
          <li><a href="#" className="hover:text-red-600 transition-all flex items-center gap-2"><span>→</span> Style Documentation</a></li>
          <li><a href="#" className="hover:text-red-600 transition-all flex items-center gap-2"><span>→</span> Commercial Licensing</a></li>
          <li><a href="#" className="hover:text-red-600 transition-all flex items-center gap-2"><span>→</span> Private Inking</a></li>
        </ul>
      </div>
    </div>
    <div className="max-w-7xl mx-auto mt-20 pt-10 border-t border-slate-100 flex flex-col md:flex-row justify-between items-center gap-6 text-[10px] font-black text-slate-400 uppercase tracking-[0.5em]">
      <p>© 2024 Mangaizer Studio. Optimized for High-Resolution Export.</p>
      <p>B&W Fidelity Level: 100%</p>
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
  
  // Camera Management
  const [isCameraActive, setIsCameraActive] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const exportRef = useRef<HTMLDivElement>(null);
  const gemini = useRef(new GeminiService());

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 10 * 1024 * 1024) {
        setError("File exceeds 10MB Studio limit.");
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

  const startCamera = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ 
        video: { facingMode: 'user', width: { ideal: 1920 }, height: { ideal: 1080 } } 
      });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
      setIsCameraActive(true);
      setError(null);
    } catch (err) {
      setError("Camera access was restricted by the system.");
      setIsCameraActive(false);
    }
  };

  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
    }
    setIsCameraActive(false);
  };

  const capturePhoto = () => {
    if (videoRef.current) {
      const canvas = document.createElement('canvas');
      canvas.width = videoRef.current.videoWidth;
      canvas.height = videoRef.current.videoHeight;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.drawImage(videoRef.current, 0, 0);
        const dataUrl = canvas.toDataURL('image/jpeg', 0.95);
        setSelectedImage(dataUrl);
        
        fetch(dataUrl)
          .then(res => res.blob())
          .then(blob => {
            const file = new File([blob], `capture_${Date.now()}.jpg`, { type: "image/jpeg" });
            setSelectedFile(file);
          });
          
        stopCamera();
        setResult(null);
      }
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
          ? `${activeStyle.addOn}\nIMPORTANT: Include a high-contrast manga speech bubble containing this exact text: "${speechText.trim()}".` 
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
        throw new Error("Serialization engine returned empty output.");
      }
    } catch (err: any) {
      setError(err.message || "Ink rendering encountered a fatal error.");
    } finally {
      setIsProcessing(false);
    }
  };

  const downloadFullPanel = async () => {
    if (exportRef.current && result) {
      try {
        const dataUrl = await htmlToImage.toPng(exportRef.current, {
          pixelRatio: 3, // Super high resolution for professional use
          backgroundColor: '#ffffff',
          cacheBust: true,
          style: {
            transform: 'scale(1)',
          },
          filter: (node: HTMLElement) => !node.classList?.contains('no-export')
        });
        
        const link = document.createElement('a');
        link.download = `Mangaizer_Pro_Panel_${Date.now()}.png`;
        link.href = dataUrl;
        link.click();
      } catch (err) {
        console.error('High-Res Export Failed:', err);
        // Fallback
        const link = document.createElement('a');
        link.href = result.imageUrl;
        link.download = `ink_layer_fallback.png`;
        link.click();
      }
    }
  };

  const copyUrl = async () => {
    if (!result) return;
    try {
      await navigator.clipboard.writeText(result.imageUrl);
      setCopyStatus('INK COPIED!');
      setTimeout(() => setCopyStatus('COPY URL'), 2000);
    } catch (err) {
      setCopyStatus('FAILED');
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 selection:bg-red-200 selection:text-red-900 overflow-x-hidden">
      <Header />

      <main className="flex-grow max-w-[1440px] mx-auto w-full px-6 py-12 lg:py-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 xl:gap-24">
          
          {/* LEFT PANEL: CONFIGURATION */}
          <div className="lg:col-span-5 space-y-12">
            
            {/* 01: Input Section */}
            <section className="bg-white p-10 rounded-[3rem] border-4 border-black shadow-[12px_12px_0px_#000] relative overflow-hidden group">
              <div className="absolute top-0 right-0 p-6 opacity-5 pointer-events-none manga-font text-7xl group-hover:opacity-10 transition-opacity select-none">SCAN</div>
              <div className="flex items-center gap-6 mb-10">
                <span className="bg-red-600 text-white manga-font text-4xl px-5 py-2 rounded-2xl shadow-xl border-2 border-black">01</span>
                <h2 className="manga-font text-4xl md:text-5xl uppercase tracking-wider">The Source</h2>
              </div>
              
              {!selectedImage && !isCameraActive ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  <button 
                    onClick={() => fileInputRef.current?.click()}
                    className="flex flex-col items-center justify-center p-10 rounded-[2.5rem] border-4 border-dashed border-slate-200 hover:border-red-600 hover:bg-red-50 transition-all duration-500 group/btn"
                  >
                    <input type="file" ref={fileInputRef} className="hidden" accept="image/*" onChange={handleFileChange} />
                    <svg className="w-16 h-16 text-slate-200 group-hover/btn:text-red-600 mb-6 transition-colors" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                    </svg>
                    <span className="font-black uppercase text-xs tracking-[0.3em] text-slate-400 group-hover/btn:text-red-700">Upload Manuscript</span>
                  </button>
                  <button 
                    onClick={startCamera}
                    className="flex flex-col items-center justify-center p-10 rounded-[2.5rem] border-4 border-dashed border-slate-200 hover:border-black hover:bg-slate-50 transition-all duration-500 group/cam"
                  >
                    <svg className="w-16 h-16 text-slate-200 group-hover/cam:text-black mb-6 transition-colors" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M15 13a3 3 0 11-6 0 3 3 0 016 0z" />
                    </svg>
                    <span className="font-black uppercase text-xs tracking-[0.3em] text-slate-400 group-hover/cam:text-black">Live Capture</span>
                  </button>
                </div>
              ) : isCameraActive ? (
                <div className="relative rounded-[2rem] overflow-hidden border-4 border-black shadow-2xl bg-black group/camera">
                  <video ref={videoRef} autoPlay playsInline className="w-full aspect-square md:aspect-video object-cover" />
                  <div className="absolute inset-0 border-[20px] border-white/5 pointer-events-none"></div>
                  <div className="absolute bottom-8 left-0 right-0 flex justify-center gap-6 z-20">
                    <button onClick={capturePhoto} className="bg-red-600 text-white p-6 rounded-full shadow-2xl hover:scale-110 active:scale-95 transition-all border-4 border-white group-hover/camera:ring-8 ring-red-600/20">
                      <div className="w-10 h-10 rounded-full border-4 border-white"></div>
                    </button>
                    <button onClick={stopCamera} className="bg-white text-black p-6 rounded-full shadow-2xl hover:bg-red-600 hover:text-white transition-all border-4 border-black group-hover/camera:ring-8 ring-white/20">
                      <svg className="w-10 h-10" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M6 18L18 6M6 6l12 12" /></svg>
                    </button>
                  </div>
                </div>
              ) : (
                <div className="relative group/preview">
                  <div className="overflow-hidden rounded-[2.5rem] border-4 border-black aspect-video md:aspect-auto shadow-2xl">
                    <img src={selectedImage!} className="w-full h-full md:h-96 object-cover group-hover/preview:scale-105 transition-transform duration-1000 ease-out" />
                  </div>
                  <button 
                    onClick={() => { setSelectedImage(null); setSelectedFile(null); setResult(null); stopCamera(); }}
                    className="absolute -top-6 -right-6 bg-red-600 text-white p-4 rounded-full shadow-2xl hover:bg-black transition-all z-20 border-4 border-white active:scale-90"
                  >
                    <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3.5" d="M6 18L18 6M6 6l12 12" /></svg>
                  </button>
                </div>
              )}
            </section>

            {/* 02: Dialogue Section */}
            <section className="bg-white p-10 rounded-[3rem] border-4 border-black shadow-[12px_12px_0px_#000] relative overflow-hidden group">
              <div className="absolute top-0 right-0 p-6 opacity-5 pointer-events-none manga-font text-7xl rotate-12 select-none">BALLOON</div>
              <div className="flex items-center gap-6 mb-10">
                <span className="bg-slate-900 text-white manga-font text-4xl px-5 py-2 rounded-2xl shadow-xl border-2 border-black">02</span>
                <h2 className="manga-font text-4xl md:text-5xl uppercase tracking-wider">Dialogue</h2>
              </div>
              <div className="relative">
                <textarea 
                  value={speechText}
                  onChange={(e) => setSpeechText(e.target.value)}
                  placeholder="Inscribe dialogue... (leave empty for pure art)"
                  className="w-full h-36 p-8 rounded-[2rem] border-4 border-slate-100 bg-slate-50 focus:border-red-600 focus:bg-white outline-none font-black text-xl transition-all resize-none shadow-inner placeholder:text-slate-200"
                />
                <div className="absolute bottom-6 right-8 text-[10px] font-black text-slate-300 uppercase tracking-[0.4em] pointer-events-none">Lettering Stage</div>
              </div>
            </section>

            {/* 03: Style Section */}
            <section className="bg-white p-10 rounded-[3rem] border-4 border-black shadow-[12px_12px_0px_#000] group">
              <div className="flex items-center gap-6 mb-10">
                <span className="bg-black text-white manga-font text-4xl px-5 py-2 rounded-2xl shadow-xl border-2 border-black">03</span>
                <h2 className="manga-font text-4xl md:text-5xl uppercase tracking-wider">Ink Series</h2>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {MANGA_STYLES.map((style) => (
                  <button
                    key={style.id}
                    onClick={() => { setActiveStyle(style); setResult(null); }}
                    className={`relative p-6 text-left rounded-[1.5rem] border-4 transition-all duration-300 group/style ${
                      activeStyle.id === style.id 
                        ? 'border-red-600 bg-red-50 ring-8 ring-red-100/50 shadow-md' 
                        : 'border-slate-100 hover:border-slate-300 bg-slate-50'
                    }`}
                  >
                    <div className={`font-black uppercase text-sm mb-2 tracking-widest transition-colors ${activeStyle.id === style.id ? 'text-red-700' : 'text-slate-700 group-hover/style:text-red-600'}`}>
                      {style.name}
                    </div>
                    <div className="text-[11px] font-bold text-slate-400 line-clamp-1 uppercase italic tracking-tight">
                      {style.description}
                    </div>
                  </button>
                ))}
              </div>
            </section>

            {/* ACTION BUTTON */}
            <button
              onClick={handleTransform}
              disabled={!selectedImage || isProcessing}
              className={`w-full py-10 rounded-[3rem] manga-font text-4xl md:text-6xl flex items-center justify-center gap-8 transition-all manga-btn-shadow border-4 border-black ${
                isProcessing || !selectedImage
                  ? 'bg-slate-300 text-slate-500 cursor-not-allowed grayscale border-slate-400'
                  : 'bg-red-600 text-white hover:bg-red-700 active:scale-95 active:shadow-none'
              }`}
            >
              {isProcessing ? (
                <div className="flex items-center gap-6">
                  <svg className="animate-spin h-12 w-12 text-white" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
                  <span>INKING...</span>
                </div>
              ) : (
                <span className="flex items-center gap-4">SERIALIZE NOW <span className="text-3xl opacity-50">✦</span></span>
              )}
            </button>
            
            {error && (
              <div className="bg-red-50 border-4 border-red-600 p-8 rounded-[2.5rem] flex items-center gap-6 animate-manga-pop">
                <div className="bg-red-600 text-white rounded-full p-3 shadow-lg"><svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" /></svg></div>
                <p className="text-red-900 font-black uppercase text-sm tracking-[0.2em] leading-tight">{error}</p>
              </div>
            )}
          </div>

          {/* RIGHT PANEL: PREVIEW & EXPORT */}
          <div className="lg:col-span-7">
            <div className="bg-white p-6 md:p-14 rounded-[4rem] border-4 border-black manga-panel-shadow min-h-[700px] lg:min-h-[1000px] flex flex-col relative overflow-hidden group">
              
              <div className="absolute top-0 right-0 p-16 opacity-5 pointer-events-none select-none">
                 <h2 className="manga-font text-[18vw] leading-none text-black">THWACK!</h2>
              </div>
              
              {/* Output Header UI */}
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-12 gap-8 relative z-10 no-export">
                <div className="space-y-1">
                  <h2 className="manga-font text-6xl md:text-8xl italic leading-none tracking-tighter">PREVIEW</h2>
                  <p className="text-[11px] font-black text-slate-300 tracking-[0.6em] uppercase">Premium Serialization Unit</p>
                </div>
                
                {result && (
                  <div className="flex gap-4 w-full sm:w-auto">
                    <button onClick={copyUrl} className="flex-grow sm:flex-grow-0 bg-white text-black border-4 border-black px-8 py-4 rounded-full text-xs font-black hover:bg-slate-100 transition-all active:scale-95 shadow-lg uppercase tracking-widest">
                      {copyStatus}
                    </button>
                    <button onClick={downloadFullPanel} className="flex-grow sm:flex-grow-0 bg-black text-white px-12 py-4 rounded-full text-sm font-black flex items-center justify-center gap-4 hover:bg-red-600 transition-all shadow-2xl active:scale-95 border-2 border-white/20 uppercase tracking-widest">
                      <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M4 16v1a2 2 0 002 2h12a2 2 0 002-2v-1m-4-4l-4 4m0 0l-4-4m4 4V4" /></svg>
                      SAVE PANEL
                    </button>
                  </div>
                )}
              </div>

              {/* SERIALIZED PANEL AREA (The Export Target) */}
              <div ref={exportRef} className="flex-grow relative flex items-center justify-center bg-white rounded-[3rem] overflow-hidden border-[10px] border-black shadow-[20px_20px_0px_rgba(0,0,0,0.05)] transition-all duration-1000 aspect-[3/4] md:aspect-auto">
                <div className="absolute inset-0 opacity-15 speed-lines pointer-events-none z-10"></div>
                <div className="absolute inset-0 opacity-25 screentone pointer-events-none z-0"></div>
                
                {isProcessing ? (
                  <div className="text-center z-20 p-16 space-y-12 no-export flex flex-col items-center justify-center h-full w-full bg-white/60 backdrop-blur-md">
                    <div className="relative w-56 h-56 md:w-80 md:h-80 animate-manga-pop">
                      <div className="absolute inset-0 border-[32px] border-slate-100 rounded-full"></div>
                      <div className="absolute inset-0 border-[32px] border-red-600 rounded-full border-t-transparent animate-spin"></div>
                      <div className="absolute inset-0 flex flex-col items-center justify-center">
                        <span className="manga-font text-6xl md:text-8xl text-slate-800 tracking-tighter italic">INK</span>
                      </div>
                    </div>
                    <div className="space-y-6">
                      <p className="manga-font text-4xl text-slate-900 animate-pulse tracking-[0.3em] italic uppercase">Rendering Chapter 01...</p>
                      <div className="flex justify-center gap-4">
                        {[0, 200, 400].map(d => <div key={d} className="w-5 h-5 bg-red-600 rounded-full animate-bounce" style={{animationDelay: `${d}ms`}}></div>)}
                      </div>
                    </div>
                  </div>
                ) : result ? (
                  <div className="w-full h-full animate-manga-pop relative flex items-center justify-center bg-white">
                    <img 
                      src={showOriginal ? result.originalUrl : result.imageUrl} 
                      className="max-w-full max-h-full object-contain select-none shadow-2xl"
                    />
                    
                    {/* Metadata Overlays (Included in Export) */}
                    {!showOriginal && (
                      <>
                        <div className="absolute top-12 left-12 bg-black text-white px-8 py-3 text-sm font-black uppercase tracking-[0.4em] z-20 border-4 border-white shadow-2xl skew-x-[-18deg]">
                           <span className="inline-block skew-x-[18deg]">{activeStyle.name} Series</span>
                        </div>
                        <div className="absolute bottom-12 right-12 bg-red-600 text-white px-8 py-3 text-xs font-black italic tracking-[0.2em] z-20 border-4 border-black shadow-2xl uppercase">
                          STUDIO / VOL.01 / PAGE.01
                        </div>
                        <div className="absolute top-6 left-1/2 -translate-x-1/2 text-[9px] font-black text-slate-200 uppercase tracking-[0.8em] z-20 select-none">
                          MANGAIZER PRO HIGH-FIDELITY SERIALIZATION
                        </div>
                      </>
                    )}
                    
                    {/* Interaction Bridge */}
                    <div className="absolute bottom-12 left-1/2 -translate-x-1/2 no-export z-30">
                      <button 
                        onMouseDown={() => setShowOriginal(true)}
                        onMouseUp={() => setShowOriginal(false)}
                        onTouchStart={() => setShowOriginal(true)}
                        onTouchEnd={() => setShowOriginal(false)}
                        className="bg-white/95 backdrop-blur-xl text-black border-4 border-black px-12 py-5 rounded-full text-[11px] font-black uppercase tracking-[0.4em] hover:bg-black hover:text-white transition-all shadow-2xl active:scale-90 select-none cursor-pointer"
                      >
                        {showOriginal ? 'VIEWING SOURCE' : 'HOLD TO COMPARE'}
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="text-center space-y-16 p-20 relative z-20 max-w-md no-export">
                    <div className="bg-slate-50 w-56 h-56 md:w-72 md:h-72 mx-auto rounded-[4rem] flex items-center justify-center border-4 border-slate-100 shadow-2xl transform hover:rotate-6 hover:scale-105 transition-all duration-1000 group-hover:bg-red-50">
                      <svg className="w-28 h-28 md:w-36 md:h-36 text-slate-200 transition-colors group-hover:text-red-200" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1" d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
                      </svg>
                    </div>
                    <div className="space-y-6">
                      <p className="manga-font text-5xl md:text-6xl text-slate-900 italic tracking-tighter uppercase leading-none">THE DRAFTING DESK</p>
                      <p className="font-bold text-slate-400 leading-relaxed uppercase text-[11px] tracking-[0.5em] max-w-xs mx-auto">
                        Inscribe your destiny. Select a source and style to begin the serialization.
                      </p>
                    </div>
                  </div>
                )}
              </div>
              
              {/* Studio Archive Gallery */}
              {history.length > 1 && (
                <div className="mt-20 pt-16 border-t-4 border-slate-50 relative no-export">
                   <div className="absolute -top-6 left-1/2 -translate-x-1/2 bg-white px-12">
                      <h3 className="text-[11px] font-black uppercase tracking-[0.6em] text-slate-300">STUDIO ARCHIVES</h3>
                   </div>
                  <div className="grid grid-cols-3 sm:grid-cols-5 gap-8">
                    {history.map((item, idx) => (
                      <div 
                        key={idx} 
                        className={`relative group aspect-[3/4] border-4 border-black rounded-[1.5rem] overflow-hidden bg-white shadow-2xl hover:-translate-y-4 hover:shadow-red-500/10 transition-all duration-500 cursor-pointer ${idx % 2 === 0 ? 'rotate-3' : '-rotate-3'}`}
                        onClick={() => { setResult(item); setShowOriginal(false); }}
                      >
                        <img src={item.imageUrl} className="w-full h-full object-cover grayscale group-hover:grayscale-0 transition-all" loading="lazy" />
                        <div className="absolute inset-0 bg-black/70 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center backdrop-blur-sm">
                           <span className="manga-font text-white text-3xl italic tracking-tighter">LOAD</span>
                        </div>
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
