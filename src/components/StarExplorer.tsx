import { motion } from 'motion/react';
import { useState } from 'react';
import { Search, Navigation, Compass, CheckCircle, AlertTriangle, HelpCircle } from 'lucide-react';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Badge } from './ui/badge';

export interface StarSystem {
  id: string;
  name: string;
  x: number;
  y: number;
  planets: number;
  distance: number;
  type: 'main-sequence' | 'red-giant' | 'white-dwarf' | 'binary';
  hasExoplanets: boolean;
  classification: 'confirmed' | 'candidate' | 'false-positive';
  confidence: number;
  planetType: string;
  detectionMethod: string;
  transitDepth?: number;
  orbitalPeriod?: number;
  signalToNoise?: number;
}

interface StarExplorerProps {
  onSystemSelect: (system: StarSystem) => void;
}

export function StarExplorer({ onSystemSelect }: StarExplorerProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedSystem, setSelectedSystem] = useState<string | null>(null);
  const [viewMode, setViewMode] = useState<'galaxy' | 'local'>('galaxy');
  const [starSystems] = useState<StarSystem[]>([
    {
      id: '1',
      name: 'Kepler-442',
      x: 20,
      y: 30,
      planets: 2,
      distance: 1200,
      type: 'main-sequence',
      hasExoplanets: true,
      classification: 'confirmed',
      confidence: 0.89,
      planetType: 'Super-Earth',
      detectionMethod: 'Transit',
      transitDepth: 0.002,
      orbitalPeriod: 15.3,
      signalToNoise: 12.4,
    },
    {
      id: '2',
      name: 'TOI-715',
      x: 60,
      y: 20,
      planets: 1,
      distance: 137,
      type: 'main-sequence',
      hasExoplanets: true,
      classification: 'candidate',
      confidence: 0.72,
      planetType: 'Rocky Planet',
      detectionMethod: 'Transit',
      transitDepth: 0.0015,
      orbitalPeriod: 19.2,
      signalToNoise: 8.7,
    },
    {
      id: '3',
      name: 'HD 40307',
      x: 40,
      y: 70,
      planets: 3,
      distance: 42,
      type: 'main-sequence',
      hasExoplanets: true,
      classification: 'confirmed',
      confidence: 0.94,
      planetType: 'Gas Giant',
      detectionMethod: 'Radial Velocity',
      orbitalPeriod: 87.5,
      signalToNoise: 15.2,
    },
    {
      id: '4',
      name: 'Wolf 1061',
      x: 80,
      y: 50,
      planets: 3,
      distance: 14,
      type: 'red-giant',
      hasExoplanets: true,
      classification: 'false-positive',
      confidence: 0.31,
      planetType: 'Unknown',
      detectionMethod: 'Transit',
      transitDepth: 0.0008,
      orbitalPeriod: 5.4,
      signalToNoise: 4.2,
    },
    {
      id: '5',
      name: 'GJ 667C',
      x: 25,
      y: 80,
      planets: 2,
      distance: 23,
      type: 'main-sequence',
      hasExoplanets: true,
      classification: 'confirmed',
      confidence: 0.87,
      planetType: 'Super-Earth',
      detectionMethod: 'Transit',
      transitDepth: 0.0018,
      orbitalPeriod: 28.1,
      signalToNoise: 11.8,
    },
    {
      id: '6',
      name: 'TRAPPIST-1',
      x: 55,
      y: 65,
      planets: 7,
      distance: 40,
      type: 'main-sequence',
      hasExoplanets: true,
      classification: 'confirmed',
      confidence: 0.96,
      planetType: 'Rocky Planets',
      detectionMethod: 'Transit',
      transitDepth: 0.0025,
      orbitalPeriod: 6.1,
      signalToNoise: 18.3,
    },
    {
      id: '7',
      name: 'KOI-4878',
      x: 70,
      y: 35,
      planets: 1,
      distance: 890,
      type: 'main-sequence',
      hasExoplanets: true,
      classification: 'candidate',
      confidence: 0.68,
      planetType: 'Mini-Neptune',
      detectionMethod: 'Transit',
      transitDepth: 0.0012,
      orbitalPeriod: 42.7,
      signalToNoise: 7.9,
    },
    {
      id: '8',
      name: 'KIC-8462852',
      x: 15,
      y: 50,
      planets: 1,
      distance: 1470,
      type: 'main-sequence',
      hasExoplanets: true,
      classification: 'false-positive',
      confidence: 0.82,
      planetType: 'Unknown',
      detectionMethod: 'Transit',
      transitDepth: 0.0005,
      orbitalPeriod: 11.3,
      signalToNoise: 3.1,
    },
    {
      id: '9',
      name: 'Proxima Cen',
      x: 45,
      y: 40,
      planets: 2,
      distance: 4.2,
      type: 'main-sequence',
      hasExoplanets: true,
      classification: 'confirmed',
      confidence: 0.91,
      planetType: 'Earth-like',
      detectionMethod: 'Radial Velocity',
      orbitalPeriod: 11.2,
      signalToNoise: 13.6,
    },
    {
      id: '10',
      name: 'TOI-2024',
      x: 85,
      y: 75,
      planets: 1,
      distance: 520,
      type: 'binary',
      hasExoplanets: true,
      classification: 'candidate',
      confidence: 0.76,
      planetType: 'Hot Jupiter',
      detectionMethod: 'Transit',
      transitDepth: 0.0022,
      orbitalPeriod: 3.8,
      signalToNoise: 9.4,
    },
  ]);

  const getStarColor = (type: StarSystem['type']) => {
    switch (type) {
      case 'main-sequence':
        return 'from-yellow-300 to-orange-400';
      case 'red-giant':
        return 'from-red-400 to-orange-600';
      case 'white-dwarf':
        return 'from-blue-200 to-white';
      case 'binary':
        return 'from-cyan-400 to-purple-500';
    }
  };

  const getClassificationColor = (classification: StarSystem['classification']) => {
    switch (classification) {
      case 'confirmed':
        return 'text-green-400 border-green-400/50';
      case 'candidate':
        return 'text-yellow-400 border-yellow-400/50';
      case 'false-positive':
        return 'text-red-400 border-red-400/50';
    }
  };

  const getClassificationIcon = (classification: StarSystem['classification']) => {
    switch (classification) {
      case 'confirmed':
        return <CheckCircle className="w-3 h-3" />;
      case 'candidate':
        return <HelpCircle className="w-3 h-3" />;
      case 'false-positive':
        return <AlertTriangle className="w-3 h-3" />;
    }
  };

  const getClassificationRingColor = (classification: StarSystem['classification']) => {
    switch (classification) {
      case 'confirmed':
        return 'border-green-400 shadow-green-400/50';
      case 'candidate':
        return 'border-yellow-400 shadow-yellow-400/50';
      case 'false-positive':
        return 'border-red-400 shadow-red-400/50';
    }
  };

  const getStarSize = (distance: number) => {
    return Math.max(8, Math.min(20, 20 - (distance / 100)));
  };

  const filteredSystems = starSystems.filter(system =>
    system.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="h-full flex flex-col">
      {/* Header Controls */}
      <div className="glass-panel p-4 mb-4">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-xl font-medium text-cyan-300">
              Star Explorer
            </h2>
            <p className="text-xs text-gray-400 mt-1">
              Interactive 3D Map of Exoplanet Systems
            </p>
          </div>
          <div className="flex gap-2">
            <Button
              variant={viewMode === 'galaxy' ? 'default' : 'outline'}
              size="sm"
              onClick={() => setViewMode('galaxy')}
              className="text-xs"
            >
              <Compass className="w-4 h-4 mr-1" />
              Galaxy View
            </Button>
            <Button
              variant={viewMode === 'local' ? 'default' : 'outline'}
              size="sm"
              onClick={() => setViewMode('local')}
              className="text-xs"
            >
              <Navigation className="w-4 h-4 mr-1" />
              Local Group
            </Button>
          </div>
        </div>

        {/* Search */}
        <div className="relative mb-3">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
          <Input
            type="text"
            placeholder="Search star systems..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10 bg-black/20 border-cyan-400/30 text-white placeholder:text-gray-400"
          />
        </div>

        {/* Classification Legend */}
        <div className="flex gap-3 text-xs">
          <div className="flex items-center gap-1 text-green-400">
            <CheckCircle className="w-3 h-3" />
            <span>Confirmed</span>
          </div>
          <div className="flex items-center gap-1 text-yellow-400">
            <HelpCircle className="w-3 h-3" />
            <span>Candidate</span>
          </div>
          <div className="flex items-center gap-1 text-red-400">
            <AlertTriangle className="w-3 h-3" />
            <span>False Positive</span>
          </div>
        </div>
      </div>

      {/* 3D Star Map */}
      <div className="flex-1 glass-panel p-6 relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-indigo-900/20 via-purple-900/20 to-pink-900/20" />
        
        {/* Grid Background */}
        <div className="absolute inset-0 opacity-20">
          <div
            className="w-full h-full"
            style={{
              backgroundImage: `
                linear-gradient(rgba(0, 255, 255, 0.1) 1px, transparent 1px),
                linear-gradient(90deg, rgba(0, 255, 255, 0.1) 1px, transparent 1px)
              `,
              backgroundSize: '50px 50px',
            }}
          />
        </div>

        {/* Star Systems */}
        <div className="relative w-full h-full overflow-hidden">
          {/* Deep Space Background Layers */}
          <div className="absolute inset-0 bg-gradient-radial from-indigo-950/20 via-slate-900/10 to-black/90" />
          
          {/* Cosmic Gas Clouds */}
          <div className="absolute inset-0 opacity-30">
            <div className="absolute top-[20%] left-[15%] w-32 h-24 bg-gradient-radial from-purple-600/20 via-purple-800/10 to-transparent rounded-full blur-xl animate-pulse" />
            <div className="absolute top-[60%] right-[25%] w-40 h-20 bg-gradient-radial from-cyan-500/15 via-blue-700/8 to-transparent rounded-full blur-2xl animate-pulse" style={{ animationDelay: '1s' }} />
            <div className="absolute bottom-[30%] left-[40%] w-24 h-32 bg-gradient-radial from-pink-600/20 via-purple-900/10 to-transparent rounded-full blur-xl animate-pulse" style={{ animationDelay: '2s' }} />
          </div>

          {/* Distant Star Field */}
          <div className="absolute inset-0 opacity-60">
            {Array.from({ length: 50 }).map((_, i) => (
              <div
                key={`bg-star-${i}`}
                className="absolute w-px h-px bg-white rounded-full animate-pulse"
                style={{
                  left: `${Math.random() * 100}%`,
                  top: `${Math.random() * 100}%`,
                  animationDelay: `${Math.random() * 3}s`,
                  animationDuration: `${2 + Math.random() * 2}s`,
                }}
              />
            ))}
          </div>

          {/* Floating Space Dust Particles */}
          <div className="absolute inset-0 pointer-events-none">
            {Array.from({ length: 20 }).map((_, i) => (
              <motion.div
                key={`dust-${i}`}
                className="absolute w-0.5 h-0.5 bg-gray-400/40 rounded-full"
                style={{
                  left: `${Math.random() * 100}%`,
                  top: `${Math.random() * 100}%`,
                }}
                animate={{
                  x: [0, Math.random() * 100 - 50],
                  y: [0, Math.random() * 100 - 50],
                  opacity: [0.1, 0.6, 0.1],
                }}
                transition={{
                  duration: 8 + Math.random() * 4,
                  repeat: Infinity,
                  ease: "linear",
                  delay: Math.random() * 5,
                }}
              />
            ))}
          </div>

          {/* Main Star Systems */}
          {filteredSystems.map((system) => (
            <motion.div
              key={system.id}
              className="absolute cursor-pointer group z-10"
              style={{
                left: `${system.x}%`,
                top: `${system.y}%`,
                transform: 'translate(-50%, -50%)',
              }}
              whileHover={{ scale: 1.2, z: 20 }}
              onClick={() => {
                setSelectedSystem(system.id);
                onSystemSelect(system);
              }}
              initial={{ opacity: 0, scale: 0 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: Math.random() * 2 }}
            >
              {/* Star */}
              <motion.div
                className={`rounded-full bg-gradient-to-br ${getStarColor(system.type)} relative`}
                style={{
                  width: getStarSize(system.distance),
                  height: getStarSize(system.distance),
                  filter: 'drop-shadow(0 0 8px rgba(255, 255, 255, 0.3))',
                }}
                animate={{
                  boxShadow: [
                    `0 0 ${getStarSize(system.distance)}px rgba(255, 193, 7, 0.4)`,
                    `0 0 ${getStarSize(system.distance) * 1.5}px rgba(255, 193, 7, 0.6)`,
                    `0 0 ${getStarSize(system.distance)}px rgba(255, 193, 7, 0.4)`,
                  ],
                }}
                transition={{ duration: 2 + Math.random(), repeat: Infinity }}
              >
                {/* Classification Indicator */}
                {system.hasExoplanets && (
                  <div className={`absolute -top-1 -right-1 w-3 h-3 rounded-full border-2 border-black ${
                    system.classification === 'confirmed' ? 'bg-green-400' :
                    system.classification === 'candidate' ? 'bg-yellow-400' :
                    'bg-red-400'
                  }`}>
                    <div className={`absolute inset-0 rounded-full animate-ping ${
                      system.classification === 'confirmed' ? 'bg-green-400' :
                      system.classification === 'candidate' ? 'bg-yellow-400' :
                      'bg-red-400'
                    }`} />
                  </div>
                )}
              </motion.div>

              {/* System Info Tooltip */}
              <motion.div
                className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 glass-panel p-3 min-w-[200px] opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-50"
                initial={{ y: 10 }}
                whileHover={{ y: 0 }}
              >
                <div className="flex items-center justify-between mb-2">
                  <h4 className="text-sm font-medium text-cyan-300">
                    {system.name}
                  </h4>
                  <Badge variant="outline" className={`text-xs ${getClassificationColor(system.classification)}`}>
                    <span className="flex items-center gap-1">
                      {getClassificationIcon(system.classification)}
                      {system.classification}
                    </span>
                  </Badge>
                </div>
                <div className="text-xs text-gray-300 space-y-1">
                  <div className="flex justify-between">
                    <span>Distance:</span>
                    <span>{system.distance} ly</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Planets:</span>
                    <span className="text-cyan-400">{system.planets}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Type:</span>
                    <span className="text-orange-400">{system.planetType}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Confidence:</span>
                    <span className={
                      system.classification === 'confirmed' ? 'text-green-400' :
                      system.classification === 'candidate' ? 'text-yellow-400' :
                      'text-red-400'
                    }>
                      {Math.round(system.confidence * 100)}%
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span>Method:</span>
                    <span className="text-purple-400">{system.detectionMethod}</span>
                  </div>
                </div>
              </motion.div>

              {/* Selection Ring */}
              {selectedSystem === system.id && (
                <motion.div
                  className={`absolute inset-0 border-2 rounded-full ${getClassificationRingColor(system.classification)}`}
                  style={{
                    width: getStarSize(system.distance) + 10,
                    height: getStarSize(system.distance) + 10,
                    left: -5,
                    top: -5,
                  }}
                  animate={{
                    scale: [1, 1.2, 1],
                    opacity: [0.8, 0.4, 0.8],
                  }}
                  transition={{
                    duration: 2,
                    repeat: Infinity,
                  }}
                />
              )}
            </motion.div>
          ))}

          {/* Depth Overlay for Atmospheric Effect */}
          <div className="absolute inset-0 bg-gradient-to-b from-transparent via-transparent to-slate-900/20 pointer-events-none" />
        </div>

        {/* Navigation Controls */}
        <div className="absolute bottom-4 left-4 flex gap-2">

          <Button
            size="sm"
            variant="outline"
            className="bg-black/20 backdrop-blur border-cyan-400/30 text-cyan-400"
          >
            Reset View
          </Button>
        </div>

        {/* Info Panel */}
        <div className="absolute top-4 right-4 glass-panel p-3 min-w-[220px]">
          <h4 className="text-sm font-medium text-cyan-300 mb-2">
            {viewMode === 'galaxy' ? 'Galaxy' : 'Local Star Group'}
          </h4>
          <div className="text-xs text-gray-300 space-y-1">
            <div className="flex justify-between">
              <span>Systems:</span>
              <span className="text-cyan-400">{filteredSystems.length}</span>
            </div>
            <div className="flex justify-between">
              <span>Exoplanets:</span>
              <span className="text-green-400">
                {filteredSystems.reduce((sum, s) => sum + s.planets, 0)}
              </span>
            </div>
            <div className="flex justify-between">
              <span>Confirmed:</span>
              <span className="text-green-400">
                {filteredSystems.filter(s => s.classification === 'confirmed').length}
              </span>
            </div>
            <div className="flex justify-between">
              <span>Candidates:</span>
              <span className="text-yellow-400">
                {filteredSystems.filter(s => s.classification === 'candidate').length}
              </span>
            </div>
            <div className="flex justify-between">
              <span>Range:</span>
              <span className="text-yellow-400">
                {Math.max(...filteredSystems.map(s => s.distance))} ly
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}