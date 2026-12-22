import React, { useState, useRef } from 'react';
import {
  ShieldCheck,
  ShieldAlert,
  Upload,
  Camera,
  ScanFace,
  RotateCcw,
  CheckCircle2,
  AlertTriangle,
  Info,
  Loader2,
} from 'lucide-react';

export default function App() {
  const [imagePreview, setImagePreview] = useState(null);
  const [fileName, setFileName] = useState('');
  const [analyzing, setAnalyzing] = useState(false);
  const [result, setResult] = useState(null);
  const [apiUrl, setApiUrl] = useState('');
  const [showSettings, setShowSettings] = useState(false);
  const fileInputRef = useRef(null);

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setFileName(file.name);
    setResult(null);

    const reader = new FileReader();
    reader.onloadend = () => {
      setImagePreview(reader.result);
    };
    reader.readAsDataURL(file);
  };

  const runAnalysis = async () => {
    if (!imagePreview) return;
    setAnalyzing(true);
    setResult(null);

    try {
      if (apiUrl.trim()) {
        // Optional: connect to your Python Flask backend endpoint
        const blob = await (await fetch(imagePreview)).blob();
        const formData = new FormData();
        formData.append('image', blob, fileName || 'upload.jpg');

        const response = await fetch(apiUrl.trim(), {
          method: 'POST',
          body: formData,
        });

        if (!response.ok) {
          throw new Error(`Server responded with ${response.status}`);
        }

        const data = await response.json();
        setResult({
          verdict: data.is_fake ? 'Deepfake Detected' : 'Likely Authentic',
          isFake: Boolean(data.is_fake),
          confidence: Number(data.confidence ?? 85).toFixed(1),
          notes:
            data.message ||
            'Analysis completed using your connected Flask backend.',
          mode: 'Backend API',
        });
      } else {
        // Built-in demo mode so the APK works standalone before connecting a server
        await new Promise((resolve) => setTimeout(resolve, 1800));
        const hash =
          fileName.split('').reduce((acc, ch) => acc + ch.charCodeAt(0), 0) +
          imagePreview.length;
        const isFake = hash % 2 === 0;
        const confidence = (78 + (hash % 19) + (hash % 10) * 0.1).toFixed(1);

        setResult({
          verdict: isFake ? 'Potential Deepfake' : 'Likely Authentic',
          isFake,
          confidence,
          notes: isFake
            ? 'Demo scan flagged simulated facial blending artifacts. Connect your Flask backend URL in Settings for real model inference.'
            : 'Demo scan found no simulated manipulation patterns. Connect your Flask backend URL in Settings for real model inference.',
          mode: 'Local Demo',
        });
      }
    } catch (err) {
      setResult({
        verdict: 'Connection Error',
        isFake: true,
        confidence: '0.0',
        notes: `Could not reach backend: ${err.message}. Check your URL or clear it to use Local Demo mode.`,
        mode: 'Error',
      });
    } finally {
      setAnalyzing(false);
    }
  };

  const resetScanner = () => {
    setImagePreview(null);
    setFileName('');
    setResult(null);
    setAnalyzing(false);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col">
      {/* Header */}
      <header className="px-5 pt-10 pb-4 border-b border-slate-800/80 bg-slate-900/60 backdrop-blur sticky top-0 z-10">
        <div className="max-w-md mx-auto flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-indigo-600/20 border border-indigo-500/40 text-indigo-400">
              <ScanFace className="w-6 h-6" />
            </div>
            <div>
              <h1 className="text-lg font-bold tracking-tight leading-none">
                VeriFace AI
              </h1>
              <p className="text-xs text-slate-400 mt-1">
                Deepfake Image Authenticator
              </p>
            </div>
          </div>

          <button
            onClick={() => setShowSettings((prev) => !prev)}
            className="text-xs px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-300 transition"
          >
            {showSettings ? 'Close' : 'API'}
          </button>
        </div>

        {showSettings && (
          <div className="max-w-md mx-auto mt-3 p-3 rounded-xl bg-slate-900 border border-slate-800">
            <label className="block text-xs text-slate-400 mb-1.5">
              Optional Flask Backend URL (leave blank for Demo Mode)
            </label>
            <input
              type="url"
              value={apiUrl}
              onChange={(e) => setApiUrl(e.target.value)}
              placeholder="https://your-server.com/predict"
              className="w-full px-3 py-2 text-sm rounded-lg bg-slate-950 border border-slate-700 text-slate-100 placeholder-slate-500 focus:outline-none focus:border-indigo-500"
            />
          </div>
        )}
      </header>

      {/* Main Content */}
      <main className="flex-1 px-5 py-6 max-w-md w-full mx-auto flex flex-col gap-5">
        {/* Upload / Preview Card */}
        <div className="rounded-2xl bg-slate-900 border border-slate-800 overflow-hidden shadow-xl">
          {imagePreview ? (
            <div className="relative">
              <img
                src={imagePreview}
                alt="Selected face preview"
                className="w-full max-h-80 object-cover"
              />
              {analyzing && (
                <div className="absolute inset-0 bg-slate-950/70 flex flex-col items-center justify-center gap-3 backdrop-blur-sm">
                  <Loader2 className="w-10 h-10 text-indigo-400 animate-spin" />
                  <p className="text-sm font-medium text-indigo-200">
                    Scanning facial landmarks…
                  </p>
                </div>
              )}
              <button
                onClick={resetScanner}
                className="absolute top-3 right-3 p-2 rounded-full bg-slate-950/80 border border-slate-700 text-slate-200 hover:bg-slate-800"
                title="Remove image"
              >
                <RotateCcw className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <button
              onClick={() => fileInputRef.current?.click()}
              className="w-full py-14 px-6 flex flex-col items-center justify-center text-center gap-3 hover:bg-slate-800/40 transition"
            >
              <div className="p-4 rounded-2xl bg-indigo-600/15 border border-indigo-500/30 text-indigo-400">
                <Upload className="w-8 h-8" />
              </div>
              <div>
                <p className="text-base font-semibold text-slate-100">
                  Upload or Capture a Face
                </p>
                <p className="text-xs text-slate-400 mt-1">
                  Tap here to choose a JPG or PNG image from your phone
                </p>
              </div>
            </button>
          )}

          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            onChange={handleFileChange}
            className="hidden"
          />
        </div>

        {/* Action Buttons */}
        <div className="grid grid-cols-2 gap-3">
          <button
            onClick={() => fileInputRef.current?.click()}
            className="flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-sm font-medium text-slate-100 transition"
          >
            <Camera className="w-4 h-4 text-indigo-400" />
            {imagePreview ? 'Change Photo' : 'Pick Image'}
          </button>

          <button
            onClick={runAnalysis}
            disabled={!imagePreview || analyzing}
            className="flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:bg-slate-800 disabled:text-slate-500 disabled:border disabled:border-slate-700 text-sm font-semibold text-white transition"
          >
            {analyzing ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                Scanning…
              </>
            ) : (
              <>
                <ScanFace className="w-4 h-4" />
                Analyze Face
              </>
            )}
          </button>
        </div>

        {/* Result Card */}
        {result && (
          <div
            className={`rounded-2xl p-5 border ${
              result.isFake
                ? 'bg-rose-950/30 border-rose-500/40'
                : 'bg-emerald-950/30 border-emerald-500/40'
            }`}
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-2.5">
                {result.isFake ? (
                  <ShieldAlert className="w-7 h-7 text-rose-400 shrink-0" />
                ) : (
                  <ShieldCheck className="w-7 h-7 text-emerald-400 shrink-0" />
                )}
                <div>
                  <h2
                    className={`text-base font-bold ${
                      result.isFake ? 'text-rose-300' : 'text-emerald-300'
                    }`}
                  >
                    {result.verdict}
                  </h2>
                  <p className="text-xs text-slate-400">
                    Mode: {result.mode}
                  </p>
                </div>
              </div>

              <span
                className={`text-sm font-bold px-2.5 py-1 rounded-lg ${
                  result.isFake
                    ? 'bg-rose-500/20 text-rose-300'
                    : 'bg-emerald-500/20 text-emerald-300'
                }`}
              >
                {result.confidence}%
              </span>
            </div>

            <div className="mt-4 w-full h-2.5 rounded-full bg-slate-800 overflow-hidden">
              <div
                className={`h-full rounded-full transition-all duration-500 ${
                  result.isFake ? 'bg-rose-500' : 'bg-emerald-500'
                }`}
                style={{ width: `${Math.min(100, Number(result.confidence))}%` }}
              />
            </div>

            <p className="mt-3 text-xs leading-relaxed text-slate-300 flex items-start gap-2">
              {result.isFake ? (
                <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
              ) : (
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
              )}
              <span>{result.notes}</span>
            </p>
          </div>
        )}

        {/* Info Footer */}
        <div className="mt-auto rounded-xl p-3.5 bg-slate-900/60 border border-slate-800/80 flex items-start gap-2.5 text-xs text-slate-400">
          <Info className="w-4 h-4 text-indigo-400 shrink-0 mt-0.5" />
          <p>
            Works immediately in Local Demo mode. When your Python Flask
            deepfake model is deployed, tap <strong className="text-slate-200">API</strong> at the top right to connect it.
          </p>
        </div>
      </main>
    </div>
  );
}
