import { motion, AnimatePresence } from 'motion/react';
import { useState, useEffect } from 'react';
import { CheckCircle, Loader2, AlertTriangle, Brain, BarChart, Zap } from 'lucide-react';
import { Progress } from './ui/progress';

interface AnalysisStage {
  id: string;
  name: string;
  description: string;
  duration: number;
  icon: React.ReactNode;
  status: 'pending' | 'running' | 'completed' | 'error';
}

interface AnalysisProgressProps {
  isActive: boolean;
  fileName?: string;
  onComplete: (results: any) => void;
  onError?: (error: string) => void;
}

export function AnalysisProgress({ isActive, fileName, onComplete, onError }: AnalysisProgressProps) {
  const [currentStageIndex, setCurrentStageIndex] = useState(0);
  const [progress, setProgress] = useState(0);
  const [stageProgress, setStageProgress] = useState(0);
  const [analysisResults, setAnalysisResults] = useState<any>(null);

  const analysisStages: AnalysisStage[] = [
    {
      id: 'preprocessing',
      name: 'Data Preprocessing',
      description: 'Cleaning and normalizing photometric data',
      duration: 2000,
      icon: <BarChart className="w-5 h-5" />,
      status: 'pending'
    },
    {
      id: 'feature_extraction',
      name: 'Feature Extraction',
      description: 'Identifying transit signatures and periodicity',
      duration: 3000,
      icon: <Zap className="w-5 h-5" />,
      status: 'pending'
    },
    {
      id: 'ml_analysis',
      name: 'Model Analysis',
      description: 'Processing through model pipeline',
      duration: 4000,
      icon: <Brain className="w-5 h-5" />,
      status: 'pending'
    },
    {
      id: 'validation',
      name: 'Result Validation',
      description: 'Cross-referencing with known stellar catalogs',
      duration: 2000,
      icon: <CheckCircle className="w-5 h-5" />,
      status: 'pending'
    }
  ];

  const [stages, setStages] = useState(analysisStages);

  // Generate realistic analysis results based on file characteristics
  const generateAnalysisResults = (fileName?: string) => {
    const fileBasedFactors = fileName ? {
      isKnownStar: fileName.toLowerCase().includes('kepler') || fileName.toLowerCase().includes('tess'),
      isLargefile: fileName.length > 20,
      hasNumbers: /\d+/.test(fileName)
    } : { isKnownStar: false, isLargefile: false, hasNumbers: false };

    const baseConfidence = 0.6 + Math.random() * 0.3;
    const confidence = fileBasedFactors.isKnownStar ? 
      Math.min(baseConfidence + 0.15, 0.95) : baseConfidence;

    const classificationTypes = ['confirmed', 'candidate', 'false-positive'];
    const weights = fileBasedFactors.isKnownStar ? [0.6, 0.3, 0.1] : [0.2, 0.4, 0.4];
    
    let selectedType = 'candidate';
    const rand = Math.random();
    let cumulative = 0;
    for (let i = 0; i < classificationTypes.length; i++) {
      cumulative += weights[i];
      if (rand <= cumulative) {
        selectedType = classificationTypes[i];
        break;
      }
    }

    // Generate probabilities based on classification
    let probabilities;
    if (selectedType === 'confirmed') {
      const confirmedProb = confidence;
      const remaining = 1 - confirmedProb;
      probabilities = {
        confirmed: confirmedProb,
        candidate: remaining * 0.6,
        falsePositive: remaining * 0.25,
        unknown: remaining * 0.15,
      };
    } else if (selectedType === 'candidate') {
      const candidateProb = confidence;
      const remaining = 1 - candidateProb;
      probabilities = {
        candidate: candidateProb,
        confirmed: remaining * 0.3,
        falsePositive: remaining * 0.4,
        unknown: remaining * 0.3,
      };
    } else {
      const falsePositiveProb = confidence;
      const remaining = 1 - falsePositiveProb;
      probabilities = {
        falsePositive: falsePositiveProb,
        unknown: remaining * 0.5,
        candidate: remaining * 0.35,
        confirmed: remaining * 0.15,
      };
    }

    const planetTypes = ['Super-Earth', 'Mini-Neptune', 'Gas Giant', 'Earth-like', 'Hot Jupiter', 'Unknown'];
    const planetType = planetTypes[Math.floor(Math.random() * planetTypes.length)];

    const transitDepth = 0.0005 + Math.random() * 0.004;
    const period = 1 + Math.random() * 365;
    const snr = 3 + Math.random() * 15;

    return {
      type: selectedType,
      confidence,
      planetType,
      probabilities,
      lightCurveData: Array.from({ length: 100 }, (_, i) => ({
        time: i * 0.05,
        flux: 1 + (Math.random() - 0.5) * 0.002 + 
              (i > 40 && i < 60 && selectedType !== 'false-positive' ? -transitDepth : 0),
      })),
      parameters: {
        transitDepth,
        period,
        duration: 2 + Math.random() * 6,
        snr,
      },
      fileName: fileName || 'uploaded_data.fits',
      analysisTime: new Date().toLocaleTimeString(),
    };
  };

  useEffect(() => {
    if (!isActive) {
      setCurrentStageIndex(0);
      setProgress(0);
      setStageProgress(0);
      setStages(analysisStages.map(stage => ({ ...stage, status: 'pending' })));
      return;
    }

    const runAnalysis = async () => {
      for (let i = 0; i < stages.length; i++) {
        // Update current stage to running
        setStages(prev => prev.map((stage, index) => ({
          ...stage,
          status: index === i ? 'running' : index < i ? 'completed' : 'pending'
        })));
        
        setCurrentStageIndex(i);
        setStageProgress(0);

        // Simulate stage progress
        const stageInterval = setInterval(() => {
          setStageProgress(prev => {
            const newProgress = prev + (100 / (stages[i].duration / 100));
            return Math.min(newProgress, 100);
          });
        }, 100);

        // Wait for stage completion
        await new Promise(resolve => setTimeout(resolve, stages[i].duration));
        clearInterval(stageInterval);

        // Mark stage as completed
        setStages(prev => prev.map((stage, index) => ({
          ...stage,
          status: index <= i ? 'completed' : 'pending'
        })));

        // Update overall progress
        setProgress(((i + 1) / stages.length) * 100);
      }

      // Generate and return results
      const results = generateAnalysisResults(fileName);
      setAnalysisResults(results);
      
      setTimeout(() => {
        onComplete(results);
      }, 500);
    };

    runAnalysis();
  }, [isActive, fileName]);

  if (!isActive) return null;

  return (
    <motion.div
      className="glass-panel p-6 space-y-6"
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.95 }}
    >
      {/* Header */}
      <div className="text-center space-y-2">
        <h3 className="text-xl font-medium text-cyan-300">
          ASTRA Neural Analysis Engine
        </h3>
        <p className="text-sm text-gray-400">
          Processing: {fileName || 'stellar_data.fits'}
        </p>
      </div>

      {/* Overall Progress */}
      <div className="space-y-2">
        <div className="flex justify-between text-sm">
          <span className="text-gray-300">Analysis Progress</span>
          <span className="text-cyan-400">{Math.round(progress)}%</span>
        </div>
        <div className="w-full bg-gray-700 rounded-full h-2">
          <motion.div
            className="h-2 bg-gradient-to-r from-cyan-400 via-purple-500 to-pink-500 rounded-full"
            style={{ width: `${progress}%` }}
            transition={{ duration: 0.3 }}
          />
        </div>
      </div>

      {/* Analysis Stages */}
      <div className="space-y-4">
        {stages.map((stage, index) => (
          <motion.div
            key={stage.id}
            className={`p-4 rounded-lg border transition-all duration-300 ${
              stage.status === 'running'
                ? 'border-cyan-400/50 bg-cyan-400/5'
                : stage.status === 'completed'
                ? 'border-green-400/50 bg-green-400/5'
                : 'border-gray-600/50 bg-gray-800/20'
            }`}
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: index * 0.1 }}
          >
            <div className="flex items-center space-x-3">
              {/* Status Icon */}
              <div className={`flex-shrink-0 ${
                stage.status === 'running'
                  ? 'text-cyan-400'
                  : stage.status === 'completed'
                  ? 'text-green-400'
                  : 'text-gray-500'
              }`}>
                {stage.status === 'running' ? (
                  <motion.div
                    animate={{ rotate: 360 }}
                    transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
                  >
                    <Loader2 className="w-5 h-5" />
                  </motion.div>
                ) : stage.status === 'completed' ? (
                  <CheckCircle className="w-5 h-5" />
                ) : (
                  stage.icon
                )}
              </div>

              {/* Stage Info */}
              <div className="flex-grow">
                <h4 className={`font-medium ${
                  stage.status === 'running'
                    ? 'text-cyan-300'
                    : stage.status === 'completed'
                    ? 'text-green-300'
                    : 'text-gray-400'
                }`}>
                  {stage.name}
                </h4>
                <p className="text-sm text-gray-500">{stage.description}</p>
                
                {/* Stage Progress Bar */}
                {stage.status === 'running' && (
                  <motion.div
                    className="mt-2 w-full bg-gray-700 rounded-full h-1"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                  >
                    <motion.div
                      className="h-1 bg-cyan-400 rounded-full"
                      style={{ width: `${stageProgress}%` }}
                      transition={{ duration: 0.1 }}
                    />
                  </motion.div>
                )}
              </div>

              {/* Completion Time */}
              {stage.status === 'completed' && (
                <span className="text-xs text-green-400 font-mono">
                  ✓ {(stage.duration / 1000).toFixed(1)}s
                </span>
              )}
            </div>
          </motion.div>
        ))}
      </div>

      {/* Neural Network Visualization */}
      {currentStageIndex === 2 && (
        <motion.div
          className="border border-purple-400/30 rounded-lg p-4 bg-purple-400/5"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <h4 className="text-sm font-medium text-purple-300 mb-3">
            Neural Network Activity
          </h4>
          <div className="grid grid-cols-8 gap-1">
            {Array.from({ length: 32 }, (_, i) => (
              <motion.div
                key={i}
                className="h-2 bg-purple-400/20 rounded"
                animate={{
                  backgroundColor: [
                    'rgba(168, 85, 247, 0.2)',
                    'rgba(168, 85, 247, 0.8)',
                    'rgba(168, 85, 247, 0.2)'
                  ]
                }}
                transition={{
                  duration: 0.5 + Math.random() * 0.5,
                  repeat: Infinity,
                  delay: i * 0.05
                }}
              />
            ))}
          </div>
        </motion.div>
      )}
    </motion.div>
  );
}