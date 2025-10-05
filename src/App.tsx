import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { StarField } from './components/StarField';
import { CustomCursor } from './components/CustomCursor';
import { AIAssistant } from './components/AIAssistant';
import { PlanetVisualization } from './components/PlanetVisualization';
import { DataUploadPanel } from './components/DataUploadPanel';
import { StarExplorer, StarSystem } from './components/StarExplorer';
import { PredictionPanel } from './components/PredictionPanel';
import { AnalysisProgress } from './components/AnalysisProgress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './components/ui/tabs';
import { Button } from './components/ui/button';
import { Settings, Zap, Globe, Database } from 'lucide-react';

// Mock data for demonstration
const mockPrediction = {
  type: 'confirmed' as const,
  confidence: 0.89,
  planetType: 'Super-Earth',
  probabilities: {
    confirmed: 0.89,
    candidate: 0.08,
    falsePositive: 0.02,
    unknown: 0.01,
  },
  lightCurveData: Array.from({ length: 50 }, (_, i) => ({
    time: i * 0.1,
    flux: 1 + (Math.random() - 0.5) * 0.001 + (i > 20 && i < 30 ? -0.002 : 0),
  })),
  parameters: {
    transitDepth: 0.002,
    period: 15.3,
    duration: 4.2,
    snr: 12.4,
  },
};

const mockAIAnalysis = {
  type: 'confirmed' as const,
  confidence: 0.89,
  planetType: 'Super-Earth',
  explanation: "Analysis indicates a high-confidence exoplanet detection. The transit signal shows consistent periodic dimming with a depth of 0.2%, characteristic of a Super-Earth class planet. The orbital period of 15.3 days places this object in the habitable zone. Signal-to-noise ratio of 12.4 exceeds detection threshold.",
};

export default function App() {
  const [activeTab, setActiveTab] = useState('explorer');
  const [isProcessing, setIsProcessing] = useState(false);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [uploadedFile, setUploadedFile] = useState<File | null>(null);
  const [currentPrediction, setCurrentPrediction] = useState(mockPrediction);
  const [selectedPlanet, setSelectedPlanet] = useState({
    planetType: 'super-earth' as const,
    name: 'Kepler-442b',
    radius: 1.34,
    orbitalPeriod: 112.3,
    isConfirmed: true,
    status: 'Confirmed' as const,
  });



  const handleDataUpload = (file: File) => {
    console.log('Data uploaded:', file.name);
    setUploadedFile(file);
  };

  const handlePredict = () => {
    if (!uploadedFile) return;
    
    setIsAnalyzing(true);
    setIsProcessing(true);
  };

  const handleAnalysisComplete = (results: any) => {
    console.log('Analysis complete:', results);
    
    // Update prediction with analysis results
    setCurrentPrediction(results);
    
    // Update AI analysis explanation
    const getAnalysisExplanation = () => {
      if (results.type === 'confirmed') {
        return `Analysis of ${results.fileName} indicates a high-confidence exoplanet detection. The transit signal shows consistent periodic dimming with a depth of ${(results.parameters.transitDepth * 100).toFixed(3)}%, characteristic of a ${results.planetType} class planet. The orbital period of ${results.parameters.period.toFixed(1)} days and signal-to-noise ratio of ${results.parameters.snr.toFixed(1)} exceed detection thresholds. Completed at ${results.analysisTime}.`;
      } else if (results.type === 'candidate') {
        return `${results.fileName} shows promising exoplanet candidate signals requiring further validation. The analysis detected periodic variations consistent with a ${results.planetType}. Current confidence of ${Math.round(results.confidence * 100)}% suggests additional observations are needed. The orbital period of ${results.parameters.period.toFixed(1)} days is within expected parameters. Analysis completed at ${results.analysisTime}.`;
      } else {
        return `Analysis of ${results.fileName} indicates a likely false positive detection with ${Math.round(results.confidence * 100)}% confidence. The signal characteristics suggest stellar activity or instrumental artifacts rather than a genuine exoplanet. Signal-to-noise ratio of ${results.parameters.snr.toFixed(1)} and irregular patterns support this classification. Analysis completed at ${results.analysisTime}.`;
      }
    };
    
    // Update AI analysis
    mockAIAnalysis.type = results.type;
    mockAIAnalysis.confidence = results.confidence;
    mockAIAnalysis.planetType = results.planetType;
    mockAIAnalysis.explanation = getAnalysisExplanation();
    
    // Update planet visualization
    const planetTypeMapping: { [key: string]: 'super-earth' | 'gas-giant' | 'earth-like' | 'mini-neptune' | 'hot-jupiter' } = {
      'Super-Earth': 'super-earth',
      'Gas Giant': 'gas-giant',
      'Earth-like': 'earth-like',
      'Rocky Planet': 'earth-like',
      'Mini-Neptune': 'mini-neptune',
      'Hot Jupiter': 'hot-jupiter',
      'Unknown': 'super-earth',
    };
    
    const statusLabel: 'Confirmed' | 'Candidate' | 'False Positive' = 
      results.type === 'confirmed' ? 'Confirmed' :
      results.type === 'candidate' ? 'Candidate' :
      'False Positive';
    
    setSelectedPlanet({
      planetType: planetTypeMapping[results.planetType] || 'super-earth',
      name: `${uploadedFile?.name?.split('.')[0] || 'Uploaded'} Target`,
      radius: results.planetType.includes('Giant') ? 2.5 : 
              results.planetType.includes('Jupiter') ? 3.2 :
              results.planetType.includes('Neptune') ? 1.8 : 1.34,
      orbitalPeriod: results.parameters.period,
      isConfirmed: results.type === 'confirmed',
      status: statusLabel,
    });
    
    // Cleanup and switch to analysis tab
    setIsAnalyzing(false);
    setIsProcessing(false);
    setActiveTab('analysis');
  };

  const handleAnalysisError = (error: string) => {
    console.error('Analysis error:', error);
    setIsAnalyzing(false);
    setIsProcessing(false);
  };

  const handleVisualize = () => {
    console.log('Visualizing data...');
  };

  const handleRetrain = () => {
    console.log('Retraining model...');
  };

  const handleSystemSelect = (system: StarSystem) => {
    console.log('Selected system:', system);
    
    // Generate prediction data from system data
    const predictionType = system.classification === 'confirmed' ? 'confirmed' :
                          system.classification === 'candidate' ? 'candidate' :
                          'false-positive';
    
    // Calculate probabilities that sum to 1.0
    let probabilities;
    if (system.classification === 'confirmed') {
      const confirmedProb = system.confidence;
      const remaining = 1 - confirmedProb;
      probabilities = {
        confirmed: confirmedProb,
        candidate: remaining * 0.6,
        falsePositive: remaining * 0.25,
        unknown: remaining * 0.15,
      };
    } else if (system.classification === 'candidate') {
      const candidateProb = system.confidence;
      const remaining = 1 - candidateProb;
      probabilities = {
        candidate: candidateProb,
        confirmed: remaining * 0.3,
        falsePositive: remaining * 0.4,
        unknown: remaining * 0.3,
      };
    } else {
      // false-positive
      const falsePositiveProb = system.confidence;
      const remaining = 1 - falsePositiveProb;
      probabilities = {
        falsePositive: falsePositiveProb,
        unknown: remaining * 0.5,
        candidate: remaining * 0.35,
        confirmed: remaining * 0.15,
      };
    }
    
    const newPrediction = {
      type: predictionType as 'confirmed' | 'candidate' | 'false-positive',
      confidence: system.confidence,
      planetType: system.planetType,
      probabilities,
      lightCurveData: Array.from({ length: 50 }, (_, i) => ({
        time: i * 0.1,
        flux: 1 + (Math.random() - 0.5) * 0.001 + 
              (system.transitDepth && i > 20 && i < 30 ? -system.transitDepth : 0),
      })),
      parameters: {
        transitDepth: system.transitDepth || 0.002,
        period: system.orbitalPeriod || 15.3,
        duration: 3.5 + Math.random() * 2,
        snr: system.signalToNoise || 12.4,
      },
    };
    
    setCurrentPrediction(newPrediction);
    
    // Update AI analysis based on system
    const getAnalysisExplanation = () => {
      if (system.classification === 'confirmed') {
        return `Analysis indicates a high-confidence exoplanet detection in the ${system.name} system. The transit signal shows consistent periodic dimming with a depth of ${((system.transitDepth || 0.002) * 100).toFixed(3)}%, characteristic of a ${system.planetType} class planet. The orbital period of ${system.orbitalPeriod} days places this object in an interesting region. Signal-to-noise ratio of ${system.signalToNoise?.toFixed(1)} exceeds detection threshold.`;
      } else if (system.classification === 'candidate') {
        return `${system.name} shows promising exoplanet candidate signals requiring further validation. The ${system.detectionMethod} method detected periodic variations consistent with a ${system.planetType}. Current confidence of ${Math.round(system.confidence * 100)}% suggests additional observations are needed. The orbital period of ${system.orbitalPeriod} days is within expected parameters.`;
      } else {
        return `Analysis of ${system.name} indicates a likely false positive detection with ${Math.round(system.confidence * 100)}% confidence. The signal characteristics suggest stellar activity or instrumental artifacts rather than a genuine exoplanet. Low signal-to-noise ratio of ${system.signalToNoise?.toFixed(1)} and irregular transit patterns support this classification. Recommend excluding from candidate list pending re-analysis.`;
      }
    };
    
    mockAIAnalysis.type = predictionType as any;
    mockAIAnalysis.confidence = system.confidence;
    mockAIAnalysis.planetType = system.planetType;
    mockAIAnalysis.explanation = getAnalysisExplanation();
    
    // Update planet visualization
    const planetTypeMapping: { [key: string]: 'super-earth' | 'gas-giant' | 'earth-like' | 'mini-neptune' | 'hot-jupiter' } = {
      'Super-Earth': 'super-earth',
      'Gas Giant': 'gas-giant',
      'Earth-like': 'earth-like',
      'Rocky Planet': 'earth-like',
      'Mini-Neptune': 'mini-neptune',
      'Hot Jupiter': 'hot-jupiter',
      'Rocky Planets': 'super-earth',
      'Unknown': 'super-earth',
    };
    
    // Determine status label for planet visualization
    const statusLabel: 'Confirmed' | 'Candidate' | 'False Positive' = 
      system.classification === 'confirmed' ? 'Confirmed' :
      system.classification === 'candidate' ? 'Candidate' :
      'False Positive';
    
    setSelectedPlanet({
      planetType: planetTypeMapping[system.planetType] || 'super-earth',
      name: `${system.name}${system.planets > 1 ? ' b' : ''}`,
      radius: system.planetType.includes('Giant') ? 2.5 : 
              system.planetType.includes('Jupiter') ? 3.2 :
              system.planetType.includes('Neptune') ? 1.8 : 1.34,
      orbitalPeriod: system.orbitalPeriod || 112.3,
      isConfirmed: system.classification === 'confirmed',
      status: statusLabel,
    });
    
    setActiveTab('analysis');
  };



  return (
    <div className="min-h-screen cosmic-bg text-white relative overflow-hidden">
      {/* Custom Interactive Cursor */}
      <CustomCursor />
      
      {/* Animated Starfield Background */}
      <StarField />

      {/* Main Container */}
      <div className="relative z-10 min-h-screen">
        {/* Header */}
        <motion.header
          className="glass-panel m-4 p-4"
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <motion.div
                className="w-10 h-10 rounded-full bg-gradient-to-r from-crimson-orbit to-mars-burgundy flex items-center justify-center warm-pulse"
                animate={{ rotate: 360 }}
                transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
              >
                <Globe className="w-5 h-5 text-stellar-gray" />
              </motion.div>
              <div>
                <h1 className="text-2xl font-medium text-crimson-orbit">
                  EXO HUNT AI
                </h1>
                <p className="text-sm text-dusty-rose opacity-80">Deep Space Discovery Agent</p>
              </div>
            </div>
            
            <div className="flex items-center space-x-2">
              <Button
                variant="outline"
                size="sm"
                className="border-dusty-rose/40 hover:bg-crimson-orbit/10 text-dusty-rose hover:text-crimson-orbit"
              >
                <Settings className="w-4 h-4 mr-2" />
                Settings
              </Button>
              <div className="flex items-center space-x-2 text-sm">
                <div className="w-2 h-2 rounded-full bg-crimson-orbit animate-pulse" />
                <span className="text-crimson-orbit font-medium">ONLINE</span>
              </div>
            </div>
          </div>
        </motion.header>

        {/* Main Content */}
        <div className="px-4 pb-4">
          <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-4">
            <TabsList className="glass-panel p-1 h-auto">
              <TabsTrigger 
                value="explorer" 
                className="data-[state=active]:bg-crimson-orbit/20 data-[state=active]:text-crimson-orbit text-dusty-rose hover:text-stellar-gray"
              >
                <Globe className="w-4 h-4 mr-2" />
                Star Explorer
              </TabsTrigger>
              <TabsTrigger 
                value="analysis" 
                className="data-[state=active]:bg-crimson-orbit/20 data-[state=active]:text-crimson-orbit text-dusty-rose hover:text-stellar-gray"
              >
                <Zap className="w-4 h-4 mr-2" />
                Analysis
              </TabsTrigger>
              <TabsTrigger 
                value="upload" 
                className="data-[state=active]:bg-crimson-orbit/20 data-[state=active]:text-crimson-orbit text-dusty-rose hover:text-stellar-gray"
              >
                <Database className="w-4 h-4 mr-2" />
                Data Upload
              </TabsTrigger>
            </TabsList>

            <TabsContent key="explorer" value="explorer" className="space-y-4">
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3 }}
                className="h-[600px]"
              >
                <StarExplorer onSystemSelect={handleSystemSelect} />
              </motion.div>
            </TabsContent>

            <TabsContent key="analysis" value="analysis" className="space-y-4">
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3 }}
                className="grid grid-cols-1 lg:grid-cols-3 gap-6 min-h-[600px]"
              >
                {/* Planet Visualization */}
                <div className="lg:col-span-1">
                  <div className="glass-panel h-[600px] p-6">
                    <h3 className="text-lg font-medium mb-4 text-crimson-orbit">
                      Planet Model
                    </h3>
                    <PlanetVisualization {...selectedPlanet} />
                  </div>
                </div>

                {/* Prediction Results */}
                <div className="lg:col-span-1">
                  <div className="h-[600px] overflow-y-auto">
                    <PredictionPanel prediction={currentPrediction} />
                  </div>
                </div>

                {/* AI Assistant */}
                <div className="lg:col-span-1">
                  <div className="h-[600px]">
                    <AIAssistant currentAnalysis={mockAIAnalysis} />
                  </div>
                </div>
              </motion.div>
            </TabsContent>

            <TabsContent key="upload" value="upload" className="space-y-4">
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3 }}
                className="max-w-2xl mx-auto space-y-6"
              >
                <DataUploadPanel
                  onDataUpload={handleDataUpload}
                  onPredict={handlePredict}
                  onVisualize={handleVisualize}
                  onRetrain={handleRetrain}
                  isProcessing={isProcessing}
                />
                
                {/* Analysis Progress */}
                <AnimatePresence>
                  {isAnalyzing && (
                    <AnalysisProgress
                      isActive={isAnalyzing}
                      fileName={uploadedFile?.name}
                      onComplete={handleAnalysisComplete}
                      onError={handleAnalysisError}
                    />
                  )}
                </AnimatePresence>
              </motion.div>
            </TabsContent>


          </Tabs>
        </div>
      </div>
    </div>
  );
}