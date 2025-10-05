import { motion } from 'motion/react';
import { useState } from 'react';
import { LineChart, Line, XAxis, YAxis, ResponsiveContainer, Tooltip } from 'recharts';
import { Badge } from './ui/badge';
import { Progress } from './ui/progress';

interface PredictionData {
  type: 'confirmed' | 'candidate' | 'false-positive' | 'unknown';
  confidence: number;
  planetType?: string;
  probabilities: {
    confirmed: number;
    candidate: number;
    falsePositive: number;
    unknown: number;
  };
  lightCurveData: Array<{ time: number; flux: number; }>;
  parameters: {
    transitDepth: number;
    period: number;
    duration: number;
    snr: number;
  };
}

interface PredictionPanelProps {
  prediction: PredictionData | null;
}

export function PredictionPanel({ prediction }: PredictionPanelProps) {
  const [activeTab, setActiveTab] = useState<'overview' | 'analysis' | 'lightcurve'>('overview');

  if (!prediction) {
    return (
      <div className="glass-panel p-8 text-center">
        <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-gradient-to-r from-cyan-400/20 to-purple-500/20 flex items-center justify-center">
          <motion.div
            className="w-8 h-8 border-2 border-cyan-400 border-t-transparent rounded-full"
            animate={{ rotate: 360 }}
            transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
          />
        </div>
        <h3 className="text-lg font-medium text-gray-400 mb-2">
          No Analysis Available
        </h3>
        <p className="text-sm text-gray-500">
          Upload data and run prediction to see results
        </p>
      </div>
    );
  }

  const getProbabilityColor = (type: string) => {
    switch (type) {
      case 'confirmed':
        return 'bg-green-500';
      case 'candidate':
        return 'bg-yellow-500';
      case 'falsePositive':
        return 'bg-red-500';
      case 'unknown':
        return 'bg-purple-500';
      default:
        return 'bg-gray-500';
    }
  };

  const getTypeColor = (type: string) => {
    switch (type) {
      case 'confirmed':
        return 'border-green-400/50 text-green-400';
      case 'candidate':
        return 'border-yellow-400/50 text-yellow-400';
      case 'false-positive':
        return 'border-red-400/50 text-red-400';
      case 'unknown':
        return 'border-purple-400/50 text-purple-400';
      default:
        return 'border-gray-400/50 text-gray-400';
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="glass-panel p-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-medium text-cyan-300">
            Prediction Results
          </h2>
          <motion.div
            className={`px-3 py-1 rounded-full border ${getTypeColor(prediction.type)} font-medium uppercase text-sm`}
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ type: "spring", duration: 0.5 }}
          >
            {prediction.type.replace('-', ' ')}
          </motion.div>
        </div>

        {/* Probability Rings */}
        <div className="grid grid-cols-4 gap-4">
          {Object.entries(prediction.probabilities).map(([key, value]) => (
            <motion.div
              key={key}
              className="text-center"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
            >
              <div className="relative w-16 h-16 mx-auto mb-2">
                <svg className="w-16 h-16 transform -rotate-90">
                  <circle
                    cx="32"
                    cy="32"
                    r="28"
                    stroke="rgba(255,255,255,0.1)"
                    strokeWidth="4"
                    fill="none"
                  />
                  <motion.circle
                    cx="32"
                    cy="32"
                    r="28"
                    stroke={getProbabilityColor(key).replace('bg-', '')}
                    strokeWidth="4"
                    fill="none"
                    strokeLinecap="round"
                    strokeDasharray={`${2 * Math.PI * 28}`}
                    initial={{ strokeDashoffset: 2 * Math.PI * 28 }}
                    animate={{ strokeDashoffset: 2 * Math.PI * 28 * (1 - value) }}
                    transition={{ duration: 1, delay: 0.5 }}
                    className={getProbabilityColor(key).replace('bg-', 'stroke-')}
                  />
                </svg>
                <div className="absolute inset-0 flex items-center justify-center">
                  <span className="text-sm font-medium text-white">
                    {(value * 100).toFixed(0)}%
                  </span>
                </div>
              </div>
              <span className="text-xs text-gray-400 capitalize">
                {key.replace(/([A-Z])/g, ' $1').toLowerCase()}
              </span>
            </motion.div>
          ))}
        </div>
      </div>

      {/* Tabs */}
      <div className="glass-panel">
        <div className="border-b border-gray-600/30">
          <nav className="flex space-x-8 px-6">
            {[
              { id: 'overview', label: 'Overview' },
              { id: 'analysis', label: 'Analysis' },
              { id: 'lightcurve', label: 'Light Curve' },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`py-4 px-1 border-b-2 font-medium text-sm transition-colors ${
                  activeTab === tab.id
                    ? 'border-cyan-400 text-cyan-400'
                    : 'border-transparent text-gray-400 hover:text-gray-300'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </nav>
        </div>

        <div className="p-6">
          {activeTab === 'overview' && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="space-y-6"
            >
              {prediction.planetType && (
                <div>
                  <h4 className="text-lg font-medium text-cyan-300 mb-3">
                    Planet Classification
                  </h4>
                  <Badge variant="outline" className="text-gold-300 border-gold-500/30 bg-gold-500/10">
                    {prediction.planetType}
                  </Badge>
                </div>
              )}

              <div>
                <h4 className="text-lg font-medium text-cyan-300 mb-3">
                  Detection Parameters
                </h4>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-400">Transit Depth</span>
                      <span className="text-white">{prediction.parameters.transitDepth.toFixed(3)}%</span>
                    </div>
                    <Progress value={prediction.parameters.transitDepth * 1000} className="h-2" />
                  </div>
                  <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-400">Orbital Period</span>
                      <span className="text-white">{prediction.parameters.period.toFixed(2)} days</span>
                    </div>
                    <Progress value={Math.min(prediction.parameters.period * 2, 100)} className="h-2" />
                  </div>
                  <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-400">Duration</span>
                      <span className="text-white">{prediction.parameters.duration.toFixed(2)} hours</span>
                    </div>
                    <Progress value={prediction.parameters.duration * 5} className="h-2" />
                  </div>
                  <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-400">Signal-to-Noise</span>
                      <span className="text-white">{prediction.parameters.snr.toFixed(1)}</span>
                    </div>
                    <Progress value={Math.min(prediction.parameters.snr * 5, 100)} className="h-2" />
                  </div>
                </div>
              </div>
            </motion.div>
          )}

          {activeTab === 'analysis' && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="space-y-6"
            >
              <div>
                <h4 className="text-lg font-medium text-cyan-300 mb-3">
                  Confidence Analysis
                </h4>
                <div className="space-y-3">
                  <div className="flex items-center justify-between p-3 rounded-lg bg-black/20">
                    <span className="text-sm text-gray-300">Overall Confidence</span>
                    <span className="text-lg font-medium text-cyan-400">
                      {(prediction.confidence * 100).toFixed(1)}%
                    </span>
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div className="p-3 rounded-lg bg-black/20">
                      <div className="text-xs text-gray-400 mb-1">Transit Quality</div>
                      <div className="text-sm font-medium text-green-400">Excellent</div>
                    </div>
                    <div className="p-3 rounded-lg bg-black/20">
                      <div className="text-xs text-gray-400 mb-1">Periodicity</div>
                      <div className="text-sm font-medium text-yellow-400">Strong</div>
                    </div>
                  </div>
                </div>
              </div>

              <div>
                <h4 className="text-lg font-medium text-cyan-300 mb-3">
                  Risk Factors
                </h4>
                <div className="space-y-2">
                  <div className="flex items-center justify-between p-2 text-sm">
                    <span className="text-gray-300">Stellar Variability</span>
                    <span className="text-green-400">Low</span>
                  </div>
                  <div className="flex items-center justify-between p-2 text-sm">
                    <span className="text-gray-300">Binary Contamination</span>
                    <span className="text-yellow-400">Medium</span>
                  </div>
                  <div className="flex items-center justify-between p-2 text-sm">
                    <span className="text-gray-300">Instrumental Noise</span>
                    <span className="text-green-400">Low</span>
                  </div>
                </div>
              </div>
            </motion.div>
          )}

          {activeTab === 'lightcurve' && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="space-y-6"
            >
              <div>
                <h4 className="text-lg font-medium text-cyan-300 mb-3">
                  Transit Light Curve
                </h4>
                <div className="h-64 bg-black/20 rounded-lg p-4">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={prediction.lightCurveData}>
                      <XAxis 
                        dataKey="time" 
                        stroke="#64748b"
                        fontSize={12}
                      />
                      <YAxis 
                        stroke="#64748b"
                        fontSize={12}
                      />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: 'rgba(15, 23, 42, 0.9)',
                          border: '1px solid rgba(0, 255, 255, 0.3)',
                          borderRadius: '8px',
                          color: '#e0e6ff',
                        }}
                      />
                      <Line
                        type="monotone"
                        dataKey="flux"
                        stroke="#00ffff"
                        strokeWidth={2}
                        dot={false}
                        activeDot={{ r: 4, fill: '#00ffff' }}
                      />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-4 text-center">
                <div className="p-3 rounded-lg bg-black/20">
                  <div className="text-2xl font-medium text-cyan-400">
                    {prediction.lightCurveData.length}
                  </div>
                  <div className="text-xs text-gray-400">Data Points</div>
                </div>
                <div className="p-3 rounded-lg bg-black/20">
                  <div className="text-2xl font-medium text-cyan-400">
                    {(Math.max(...prediction.lightCurveData.map(d => d.time)) - 
                      Math.min(...prediction.lightCurveData.map(d => d.time))).toFixed(1)}
                  </div>
                  <div className="text-xs text-gray-400">Duration (days)</div>
                </div>
                <div className="p-3 rounded-lg bg-black/20">
                  <div className="text-2xl font-medium text-cyan-400">
                    {((Math.max(...prediction.lightCurveData.map(d => d.flux)) - 
                       Math.min(...prediction.lightCurveData.map(d => d.flux))) * 100).toFixed(2)}%
                  </div>
                  <div className="text-xs text-gray-400">Depth</div>
                </div>
              </div>
            </motion.div>
          )}
        </div>
      </div>
    </div>
  );
}