'use client';

import React, { useState, useRef, useEffect, useCallback } from 'react';
import Link from 'next/link';
import {
  UploadCloud,
  ScanSearch,
  ShieldCheck,
  AlertTriangle,
  CheckCircle2,
  HelpCircle,
  RotateCcw,
  Cpu,
  XCircle,
} from 'lucide-react';
import AdBanner from '@/components/AdBanner';
import {
  validateImageFile,
  formatBytes,
  type ValidatedImageInfo,
} from './imageValidation';
import styles from './page.module.css';

type ResultCategory =
  | 'Likely AI-generated'
  | 'Likely human-created or camera-originated'
  | 'Inconclusive / Cannot confidently determine';

interface RawPrediction {
  label: string;
  score: number;
}

interface DetectionOutcome {
  category: ResultCategory;
  aiScore: number;
  realScore: number;
  modelId: string;
  interpretation: string;
  statusLabel: string;
}

const AI_CONFIDENCE_THRESHOLD = 0.72;
const REAL_CONFIDENCE_THRESHOLD = 0.72;

function classifyScores(predictions: RawPrediction[], modelId: string): DetectionOutcome {
  let aiScore = 0;
  let realScore = 0;

  for (const pred of predictions) {
    const label = (pred.label || '').toLowerCase();
    if (label === 'fake' || label.includes('ai') || label.includes('synthetic')) {
      aiScore = pred.score;
    } else if (label === 'real' || label.includes('human') || label.includes('camera')) {
      realScore = pred.score;
    }
  }

  // Fallback normalization if only one class was returned
  if (aiScore === 0 && realScore > 0) aiScore = Math.max(0, 1 - realScore);
  if (realScore === 0 && aiScore > 0) realScore = Math.max(0, 1 - aiScore);

  if (aiScore >= AI_CONFIDENCE_THRESHOLD) {
    return {
      category: 'Likely AI-generated',
      aiScore,
      realScore,
      modelId,
      statusLabel: 'Analysis complete (High synthetic signal)',
      interpretation:
        'The neural classifier found visual and textural patterns strongly resembling synthetic imagery in its Midjourney/Stable Diffusion training distribution. Because this is a statistical estimate, confirm context and provenance before drawing conclusions.',
    };
  }

  if (realScore >= REAL_CONFIDENCE_THRESHOLD) {
    return {
      category: 'Likely human-created or camera-originated',
      aiScore,
      realScore,
      modelId,
      statusLabel: 'Analysis complete (Natural image signal)',
      interpretation:
        'The model’s visual features align more closely with real-world camera photographs than the synthetic generators it was trained on. Note that newer AI models or heavy post-processing can still produce false negatives.',
    };
  }

  return {
    category: 'Inconclusive / Cannot confidently determine',
    aiScore,
    realScore,
    modelId,
    statusLabel: 'Analysis complete (Mixed or uncertain signal)',
    interpretation:
      'The raw model scores sit in an ambiguous range. This commonly happens with heavily compressed social-media images, cropped screenshots, edited photos, digital art, or newer AI generators outside the model’s training set.',
  };
}

export default function AiImageDetectorPage() {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [imageInfo, setImageInfo] = useState<ValidatedImageInfo | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState<boolean>(false);

  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState<boolean>(false);
  const [stageMessage, setStageMessage] = useState<string>('');
  const [loadProgress, setLoadProgress] = useState<number | null>(null);
  const [result, setResult] = useState<DetectionOutcome | null>(null);

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const workerRef = useRef<Worker | null>(null);
  const activeRequestIdRef = useRef<number>(0);
  const previewUrlRef = useRef<string | null>(null);

  const revokePreview = useCallback(() => {
    if (previewUrlRef.current) {
      URL.revokeObjectURL(previewUrlRef.current);
      previewUrlRef.current = null;
    }
    setPreviewUrl(null);
  }, []);

  const terminateWorker = useCallback(() => {
    if (workerRef.current) {
      workerRef.current.terminate();
      workerRef.current = null;
    }
  }, []);

  useEffect(() => {
    return () => {
      revokePreview();
      terminateWorker();
    };
  }, [revokePreview, terminateWorker]);

  const handleFileSelected = async (file: File | null | undefined) => {
    setErrorMsg(null);
    setResult(null);
    setStageMessage('');
    setLoadProgress(null);

    if (!file) {
      return;
    }

    // Cancel any previous in-flight analysis
    activeRequestIdRef.current += 1;
    setIsAnalyzing(false);

    try {
      const info = await validateImageFile(file);
      revokePreview();
      const nextUrl = URL.createObjectURL(file);
      previewUrlRef.current = nextUrl;

      setSelectedFile(file);
      setImageInfo(info);
      setPreviewUrl(nextUrl);
    } catch (err) {
      revokePreview();
      setSelectedFile(null);
      setImageInfo(null);
      setErrorMsg(
        err instanceof Error
          ? err.message
          : 'Could not validate the selected image file.'
      );
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    handleFileSelected(file);
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    handleFileSelected(file);
  };

  const handleCancelOrReset = () => {
    activeRequestIdRef.current += 1;
    if (isAnalyzing) {
      terminateWorker();
    }
    revokePreview();
    setSelectedFile(null);
    setImageInfo(null);
    setResult(null);
    setErrorMsg(null);
    setIsAnalyzing(false);
    setStageMessage('');
    setLoadProgress(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleCancelAnalysisOnly = () => {
    activeRequestIdRef.current += 1;
    terminateWorker();
    setIsAnalyzing(false);
    setStageMessage('');
    setLoadProgress(null);
  };

  const ensureWorker = (): Worker => {
    if (workerRef.current) return workerRef.current;

    const worker = new Worker('/workers/ai-detector-worker.js', { type: 'module' });
    worker.onmessage = (event: MessageEvent) => {
      const data = event.data || {};
      if (data.requestId !== activeRequestIdRef.current) {
        return; // Ignore messages from cancelled runs
      }

      if (data.type === 'status') {
        setStageMessage(data.message || 'Processing...');
        if (data.stage === 'inferencing' || data.stage === 'decoding') {
          setLoadProgress(100);
        }
      } else if (data.type === 'progress') {
        if (typeof data.progress === 'number') {
          setLoadProgress(Math.min(99, Math.max(0, Math.round(data.progress))));
        }
      } else if (data.type === 'result') {
        const outcome = classifyScores(data.predictions || [], data.modelId);
        setResult(outcome);
        setIsAnalyzing(false);
        setStageMessage('');
        setLoadProgress(null);
      } else if (data.type === 'error') {
        setIsAnalyzing(false);
        setStageMessage('');
        setLoadProgress(null);
        setErrorMsg(
          `${data.message || 'Model loading or inference failed.'} Check your internet connection for initial model weight download (~15 MB) or try a smaller image.`
        );
      }
    };

    worker.onerror = () => {
      setIsAnalyzing(false);
      setStageMessage('');
      setLoadProgress(null);
      setErrorMsg(
        'Browser Web Worker encountered an execution error while loading the ONNX runtime. Please retry or refresh the page.'
      );
      terminateWorker();
    };

    workerRef.current = worker;
    return worker;
  };

  const handleAnalyze = () => {
    if (!selectedFile || !imageInfo) {
      setErrorMsg('Please select a valid JPEG, PNG, or WebP image before running analysis.');
      return;
    }

    if (typeof Worker === 'undefined') {
      setErrorMsg('Your browser does not support Web Workers required for local AI inference.');
      return;
    }

    setErrorMsg(null);
    setResult(null);
    setIsAnalyzing(true);
    setStageMessage('Initializing local browser inference worker...');
    setLoadProgress(5);

    const requestId = activeRequestIdRef.current + 1;
    activeRequestIdRef.current = requestId;

    const worker = ensureWorker();
    worker.postMessage({
      type: 'analyze',
      requestId,
      file: selectedFile,
    });
  };

  const getResultCardClass = (category: ResultCategory) => {
    if (category === 'Likely AI-generated') return styles.resultAi;
    if (category === 'Likely human-created or camera-originated') return styles.resultReal;
    return styles.resultInconclusive;
  };

  return (
    <div className={styles.container}>
      {/* Breadcrumb */}
      <nav className={styles.breadcrumb} aria-label="Breadcrumb">
        <Link href="/" className={styles.breadcrumbLink}>
          Home
        </Link>
        <span aria-hidden="true">/</span>
        <Link href="/?category=image#tools-section" className={styles.breadcrumbLink}>
          Photo &amp; Image
        </Link>
        <span aria-hidden="true">/</span>
        <span className={styles.breadcrumbActive}>AI Image Detector</span>
      </nav>

      {/* Header */}
      <header className={styles.header}>
        <div className={styles.brandStrip}>
          <img
            src="/logo-light.png"
            alt="ToolsforTools"
            className={styles.logoLight}
            width={1504}
            height={704}
          />
          <img
            src="/logo-dark.png"
            alt="ToolsforTools"
            className={styles.logoDark}
            width={1504}
            height={704}
          />
          <span className={styles.brandDivider} aria-hidden="true" />
          <span className={styles.brandTag}>Client-Side Vision Utility</span>
        </div>

        <div className={styles.titleRow}>
          <div className={styles.iconBox} aria-hidden="true">
            <ScanSearch size={24} />
          </div>
          <h1 className={styles.h1}>AI Image Detector – Check If an Image Is AI-Generated</h1>
        </div>

        <p className={styles.intro}>
          Use this free AI image detector online to analyze whether a photograph or generated picture
          shows patterns typical of synthetic AI models or camera-originated photography. All pixel
          analysis runs locally inside your browser using an open-source ONNX Vision Transformer.
        </p>

        <div className={styles.badgesRow}>
          <span className={styles.trustBadge}>
            <ShieldCheck size={14} aria-hidden="true" /> Images Stay in Your Browser
          </span>
          <span className={styles.trustBadge}>
            <Cpu size={14} aria-hidden="true" /> Distilled ViT ONNX Model (MIT)
          </span>
          <span className={styles.trustBadge}>
            <CheckCircle2 size={14} aria-hidden="true" /> Free • No Signup
          </span>
        </div>
      </header>

      <div style={{ marginBottom: '1.5rem' }}>
        <AdBanner format="horizontal" />
      </div>

      {/* Main Tool Workspace */}
      <main className={styles.mainCard}>
        <input
          ref={fileInputRef}
          type="file"
          accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
          onChange={handleInputChange}
          style={{ display: 'none' }}
          aria-label="Select image file for AI detection"
        />

        {errorMsg && (
          <div className={styles.errorAlert} role="alert">
            <AlertTriangle size={18} style={{ flexShrink: 0, marginTop: 2 }} aria-hidden="true" />
            <span>{errorMsg}</span>
          </div>
        )}

        {!selectedFile || !imageInfo || !previewUrl ? (
          <div
            role="button"
            tabIndex={0}
            aria-label="Upload image for AI detection. Supports JPEG, JPG, PNG, and WebP up to 25 MB."
            className={`${styles.dropzone} ${isDragging ? styles.dropzoneDragging : ''}`}
            onClick={() => fileInputRef.current?.click()}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                fileInputRef.current?.click();
              }
            }}
            onDragOver={(e) => {
              e.preventDefault();
              setIsDragging(true);
            }}
            onDragLeave={() => setIsDragging(false)}
            onDrop={handleDrop}
          >
            <UploadCloud className={styles.dropIcon} aria-hidden="true" />
            <div className={styles.dropHeading}>Drop an image here or click to browse</div>
            <div className={styles.dropSubtext}>
              Supported formats: JPEG, JPG, PNG, WebP (verified by file signature, max 25 MB / 8192×8192px)
            </div>
          </div>
        ) : (
          <div className={styles.workspaceGrid}>
            {/* Left: Preview & Verified File Details */}
            <div className={styles.previewPanel}>
              <div className={styles.previewBox}>
                <img
                  src={previewUrl}
                  alt={`Preview of uploaded file ${selectedFile.name} for AI image detection`}
                  className={styles.previewImg}
                />
              </div>

              <div className={styles.metaGrid}>
                <div className={styles.metaItem}>
                  <div className={styles.metaLabel}>File Name</div>
                  <div className={styles.metaVal} title={selectedFile.name}>
                    {selectedFile.name}
                  </div>
                </div>
                <div className={styles.metaItem}>
                  <div className={styles.metaLabel}>Verified Format</div>
                  <div className={styles.metaVal}>{imageInfo.format}</div>
                </div>
                <div className={styles.metaItem}>
                  <div className={styles.metaLabel}>File Size</div>
                  <div className={styles.metaVal}>{formatBytes(imageInfo.sizeBytes)}</div>
                </div>
                <div className={styles.metaItem}>
                  <div className={styles.metaLabel}>Dimensions</div>
                  <div className={styles.metaVal}>
                    {imageInfo.width} × {imageInfo.height} px
                  </div>
                </div>
              </div>
            </div>

            {/* Right: Controls, Progress & Results */}
            <div className={styles.controlPanel}>
              <div className={styles.actionsRow}>
                <button
                  type="button"
                  onClick={handleAnalyze}
                  disabled={isAnalyzing}
                  className={styles.analyzeBtn}
                >
                  <ScanSearch size={18} aria-hidden="true" />
                  {isAnalyzing ? 'Analyzing Image...' : 'Analyze Image'}
                </button>

                {isAnalyzing ? (
                  <button
                    type="button"
                    onClick={handleCancelAnalysisOnly}
                    className={styles.resetBtn}
                  >
                    <XCircle size={16} aria-hidden="true" />
                    Cancel
                  </button>
                ) : null}

                <button
                  type="button"
                  onClick={handleCancelOrReset}
                  className={styles.resetBtn}
                >
                  <RotateCcw size={16} aria-hidden="true" />
                  Reset
                </button>
              </div>

              {/* Loading / Inference Progress */}
              {isAnalyzing && (
                <div className={styles.progressBox} aria-live="polite">
                  <div className={styles.progressHeader}>
                    <span>{stageMessage || 'Running analysis...'}</span>
                    {loadProgress !== null && <span>{loadProgress}%</span>}
                  </div>
                  <div className={styles.progressTrack}>
                    <div
                      className={styles.progressFill}
                      style={{ width: `${loadProgress ?? 15}%` }}
                    />
                  </div>
                  <div className={styles.progressSub}>
                    First scan downloads public ONNX model weights (~15 MB) to your browser cache.
                    Your image stays strictly on your device.
                  </div>
                </div>
              )}

              {/* Detection Result */}
              {result && (
                <div
                  className={`${styles.resultCard} ${getResultCardClass(result.category)}`}
                  aria-live="polite"
                >
                  <div className={styles.resultTop}>
                    {result.category === 'Likely AI-generated' && (
                      <AlertTriangle size={24} color="#FF6500" style={{ flexShrink: 0 }} aria-hidden="true" />
                    )}
                    {result.category === 'Likely human-created or camera-originated' && (
                      <CheckCircle2 size={24} color="#10b981" style={{ flexShrink: 0 }} aria-hidden="true" />
                    )}
                    {result.category === 'Inconclusive / Cannot confidently determine' && (
                      <HelpCircle size={24} color="#64748b" style={{ flexShrink: 0 }} aria-hidden="true" />
                    )}

                    <div>
                      <div className={styles.resultCategory}>{result.category}</div>
                      <div className={styles.resultStatus}>{result.statusLabel}</div>
                    </div>
                  </div>

                  {/* Uncalibrated Model Estimate Indicator */}
                  <div className={styles.scoreBarGroup}>
                    <div className={styles.scoreRow}>
                      <div className={styles.scoreLabels}>
                        <span>AI-Pattern Estimate (Uncalibrated Model Score)</span>
                        <span>{(result.aiScore * 100).toFixed(1)}%</span>
                      </div>
                      <div className={styles.scoreTrack}>
                        <div
                          className={styles.scoreFillAi}
                          style={{ width: `${Math.round(result.aiScore * 100)}%` }}
                        />
                      </div>
                    </div>

                    <div className={styles.scoreRow}>
                      <div className={styles.scoreLabels}>
                        <span>Camera / Human-Created Estimate</span>
                        <span>{(result.realScore * 100).toFixed(1)}%</span>
                      </div>
                      <div className={styles.scoreTrack}>
                        <div
                          className={styles.scoreFillReal}
                          style={{ width: `${Math.round(result.realScore * 100)}%` }}
                        />
                      </div>
                    </div>
                  </div>

                  <p className={styles.interpretation}>{result.interpretation}</p>

                  {/* Mandatory Accuracy & Proof Disclaimer */}
                  <div className={styles.disclaimerBox}>
                    AI image detection is not perfect. Results are estimates and should not be
                    treated as definitive proof of an image&apos;s origin.
                  </div>

                  <div className={styles.detailsList}>
                    <div>
                      <strong>Model:</strong> {result.modelId} (MIT License)
                    </div>
                    <div>
                      <strong>Verified Format:</strong> {imageInfo.format} ({imageInfo.width}×{imageInfo.height}px)
                    </div>
                    <div>
                      <strong>Key Limitations:</strong> Trained on Open Images vs. Midjourney &amp;
                      Stable Diffusion at 224×224 input size; newer generators, screenshots, heavy
                      compression, and photo editing can skew scores.
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Privacy Notice Near Upload Control */}
        <div className={styles.privacyNotice}>
          <ShieldCheck
            size={18}
            color="#ff6500"
            style={{ flexShrink: 0, marginTop: 1 }}
            aria-hidden="true"
          />
          <div>
            <strong>Privacy Notice (100% Local Processing):</strong> Your uploaded image is decoded
            and analyzed directly inside your browser&apos;s Web Worker memory—never uploaded to
            ToolsforTools servers or external third-party APIs. On your first scan, the browser
            downloads open-source ONNX model weights (~15 MB) from public CDN/Hugging Face storage
            and caches them locally. Click Reset or leave this page to clear all temporary image
            data.
          </div>
        </div>
      </main>

      <div style={{ marginTop: '2rem' }}>
        <AdBanner format="horizontal" />
      </div>
    </div>
  );
}
