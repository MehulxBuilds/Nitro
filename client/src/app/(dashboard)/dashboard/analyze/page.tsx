"use client";

import { useAnalyse } from "@/hooks/use-analyse";
import { getAnalyseApi } from "@/lib/client/analyse";
import { SearchIcon, GlobeIcon, FileSearchIcon, BrainIcon, CheckCircleIcon, AlertCircle, Loader2, ArrowRightIcon } from "lucide-react";
import { useRouter, useSearchParams } from "next/navigation";
import { useState, useRef } from "react";

const STEPS = [
  { icon: <GlobeIcon size={22} />, label: "Connecting to browser", desc: "Creating cloud browser session..." },
  { icon: <FileSearchIcon size={22} />, label: "Scanning website", desc: "Extracting meta tags, links, images..." },
  { icon: <BrainIcon size={22} />, label: "AI Analysis", desc: "Gemini is analyzing your SEO data..." },
  { icon: <CheckCircleIcon size={22} />, label: "Report Ready", desc: "Your SEO report is complete!" },
];

const Analyse = () => {
  const [url, setUrl] = useState("");
  const [analyzing, setAnalyzing] = useState(false);
  const [currentStep, setCurrentStep] = useState(0);
  const [error, setError] = useState("");
  const pollRef = useRef<any>(null);

  const router = useRouter();

  const analyse = useAnalyse();

  const handleAnalyze = async (submitUrl?: string) => {
    const targetUrl = submitUrl || url;
    if (!targetUrl.trim()) return;

    setError("");
    setAnalyzing(true);
    setCurrentStep(0);

    try {
      // Step 0: Connecting
      setCurrentStep(0);

      const res = await analyse.mutateAsync({
        url: targetUrl.startsWith("http") ? targetUrl : `https://${targetUrl}`,
      });

      if (!res.success) {
        throw new Error(res.message);
      }

      const id = res.analysisId;

      // Step 1: Scanning
      setCurrentStep(1);

      // Poll for completion
      let attempts = 0;
      const maxAttempts = 60; // 2 minutes max

      pollRef.current = setInterval(async () => {
        attempts++;
        if (attempts > maxAttempts) {
          if (pollRef.current) clearInterval(pollRef.current);
          setError("Analysis is taking longer than expected. Check your history later.");
          setAnalyzing(false);
          return;
        }

        try {
          const check = await getAnalyseApi({ id })
          const analysis = check.analysis;

          if (analysis.status === "COMPLETED") {
            if (pollRef.current) clearInterval(pollRef.current);
            setCurrentStep(3);
            setTimeout(() => router.push(`/report/${id}`), 1000);
          } else if (analysis.status === "FAILED") {
            if (pollRef.current) clearInterval(pollRef.current);
            setError("Analysis failed. The AI model might be down.");
            setAnalyzing(false);
          } else {
            // Still processing - advance visual steps
            if (attempts > 5) setCurrentStep(2);
          }
        } catch {
          // Ignore polling errors
        }
      }, 2000);
    } catch {
      setError("Failed to start analysis");
      setAnalyzing(false);
    }
  };

  const handleSubmit = (e: React.SubmitEvent) => {
    e.preventDefault();
    handleAnalyze();
  };

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-3xl mx-auto px-4 py-12">
        {!analyzing ? (
          <div>
            <div className="text-center mb-10 mt-24">
              <h1 className="text-3xl sm:text-4xl font-semibold tracking-[-1px] text-neutral-700 mb-3">
                Analyze <span className="gradient-text">Any Website</span>
              </h1>
              <p className="text-muted-foreground">Enter a URL to get a comprehensive AI-powered SEO audit report.</p>
            </div>

            {error && (
              <div className="mb-6 px-4 py-3 rounded-xl severity-critical text-sm flex items-center gap-2 max-w-xl mx-auto">
                <AlertCircle size={18} className="shrink-0" />
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="max-w-xl mx-auto">
              <div className="border border-primary/20 rounded-full p-1.5 px-2 flex items-center gap-2">
                <div className="flex items-center gap-3 flex-1 px-3">
                  <SearchIcon size={20} className="text-muted-foreground shrink-0" />
                  <input
                    type="text"
                    value={url}
                    onChange={(e) => setUrl(e.target.value)}
                    placeholder="Enter website URL (e.g., example.com)"
                    className="w-full bg-transparent text-foreground placeholder-muted-foreground outline-none text-base py-3"
                    id="analyze-url-input"
                    autoFocus
                  />
                </div>
                <button type="submit" className="bg-neutral-800 px-6 py-3 rounded-full flex items-center gap-2 text-primary-foreground text-sm hover:opacity-90 transition-opacity shrink-0" id="analyze-submit-btn" style={{ color: "var(--background)" }}>
                  Analyze <ArrowRightIcon className="text-background size-4 shrink-0" />
                </button>
              </div>
            </form>

            <div className="mt-6 text-center text-sm text-muted-foreground">
              Examples:{" "}
              {["github.com", "stripe.com", "vercel.com"].map((ex, i) => (
                <span key={ex}>
                  <button
                    onClick={() => {
                      setUrl(ex);
                    }}
                    className="text-primary hover:underline"
                  >
                    {ex}
                  </button>
                  {i < 2 ? ", " : ""}
                </span>
              ))}
            </div>
          </div>
        ) : (
          <div>
            {/* Analyzing State */}
            <div className="text-center mb-12">
              <h2 className="text-2xl font-medium text-foreground">Analyzing Your Website</h2>
              <div className="flex justify-center items-center gap-2 mt-2">
                <Loader2 size={16} className="text-primary/60 mt-0.5 animate-spin" />
                <p className="text-muted-foreground sm:text-lg">{url}</p>
              </div>
            </div>

            {/* Progress Steps */}
            <div className="max-w-md mx-auto space-y-4">
              {STEPS.map((step, i) => {
                const isComplete = i < currentStep;
                const isCurrent = i === currentStep;
                const isPending = i > currentStep;

                return (
                  <div key={step.label} className={`flex items-center gap-4 p-4 rounded-xl transition-all ${isCurrent ? "glass-strong border-primary/30" : isComplete ? "glass opacity-60" : "glass opacity-30"}`}>
                    <div
                      className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${isComplete ? "bg-success/15 text-success" : isCurrent ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground"}`}
                      style={isCurrent ? { color: "var(--background)" } : {}}
                    >
                      {isComplete ? <CheckCircleIcon size={20} /> : step.icon}
                    </div>
                    <div className="flex-1">
                      <p className={`text-sm font-medium ${isPending ? "text-muted-foreground" : "text-foreground"}`}>{step.label}</p>
                      <p className="text-xs text-muted-foreground">{step.desc}</p>
                    </div>
                    {isCurrent && <div className="w-5 h-5 border-2 border-primary border-t-transparent rounded-full animate-spin shrink-0" />}
                  </div>
                );
              })}
            </div>

            <p className="text-center text-xs text-muted-foreground mt-8">This may take 15-30 seconds depending on the website.</p>
          </div>
        )}
      </div>
    </div>
  );
}

export default Analyse;