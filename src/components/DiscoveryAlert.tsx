import { motion, AnimatePresence } from 'motion/react';
import { AlertTriangle, Star, Zap, X } from 'lucide-react';
import { Button } from './ui/button';

interface Discovery {
  id: string;
  type: 'unknown' | 'candidate' | 'priority';
  name: string;
  confidence: number;
  planetType?: string;
  details: string;
  timestamp: Date;
}

interface DiscoveryAlertProps {
  discoveries: Discovery[];
  onDismiss: (id: string) => void;
  onInvestigate: (id: string) => void;
}

export function DiscoveryAlert({ discoveries, onDismiss, onInvestigate }: DiscoveryAlertProps) {
  const getAlertIcon = (type: Discovery['type']) => {
    switch (type) {
      case 'unknown':
        return <Star className="w-5 h-5" />;
      case 'candidate':
        return <Zap className="w-5 h-5" />;
      case 'priority':
        return <AlertTriangle className="w-5 h-5" />;
    }
  };

  const getAlertColor = (type: Discovery['type']) => {
    switch (type) {
      case 'unknown':
        return 'from-purple-500 to-pink-500';
      case 'candidate':
        return 'from-yellow-400 to-orange-500';
      case 'priority':
        return 'from-red-500 to-pink-600';
    }
  };

  const getAlertBorder = (type: Discovery['type']) => {
    switch (type) {
      case 'unknown':
        return 'border-purple-400/50 shadow-purple-400/20';
      case 'candidate':
        return 'border-yellow-400/50 shadow-yellow-400/20';
      case 'priority':
        return 'border-red-400/50 shadow-red-400/20';
    }
  };

  if (discoveries.length === 0) return null;

  return (
    <div className="fixed top-4 right-4 z-50 space-y-3 max-w-sm">
      <AnimatePresence>
        {discoveries.map((discovery, index) => (
          <motion.div
            key={discovery.id}
            initial={{ opacity: 0, x: 300, scale: 0.8 }}
            animate={{ opacity: 1, x: 0, scale: 1 }}
            exit={{ opacity: 0, x: 300, scale: 0.8 }}
            transition={{ 
              duration: 0.5, 
              delay: index * 0.1,
              type: "spring",
              damping: 20,
              stiffness: 300
            }}
            className={`glass-panel p-4 ${getAlertBorder(discovery.type)} relative overflow-hidden`}
          >
            {/* Animated background gradient */}
            <motion.div
              className={`absolute inset-0 bg-gradient-to-r ${getAlertColor(discovery.type)} opacity-5`}
              animate={{ 
                x: ['-100%', '100%'],
              }}
              transition={{ 
                duration: 3, 
                repeat: Infinity, 
                ease: "linear" 
              }}
            />

            {/* Pulsing border effect */}
            <motion.div
              className={`absolute inset-0 border-2 ${getAlertBorder(discovery.type)} rounded-lg`}
              animate={{ 
                opacity: [0.3, 0.8, 0.3],
                scale: [1, 1.02, 1]
              }}
              transition={{ 
                duration: 2, 
                repeat: Infinity,
                ease: "easeInOut"
              }}
            />

            <div className="relative z-10">
              {/* Header */}
              <div className="flex items-start justify-between mb-3">
                <div className="flex items-center space-x-2">
                  <motion.div
                    className={`p-1 rounded-full bg-gradient-to-r ${getAlertColor(discovery.type)}`}
                    animate={{ 
                      rotate: [0, 360],
                      scale: [1, 1.1, 1]
                    }}
                    transition={{ 
                      rotate: { duration: 4, repeat: Infinity, ease: "linear" },
                      scale: { duration: 2, repeat: Infinity, ease: "easeInOut" }
                    }}
                  >
                    {getAlertIcon(discovery.type)}
                  </motion.div>
                  <div>
                    <h4 className="text-sm font-medium text-white">
                      {discovery.type === 'unknown' && 'Unknown Object Detected'}
                      {discovery.type === 'candidate' && 'New Candidate'}
                      {discovery.type === 'priority' && 'Priority Alert'}
                    </h4>
                    <p className="text-xs text-gray-400">
                      {discovery.timestamp.toLocaleTimeString()}
                    </p>
                  </div>
                </div>
                
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => onDismiss(discovery.id)}
                  className="h-6 w-6 p-0 text-gray-400 hover:text-white"
                >
                  <X className="w-4 h-4" />
                </Button>
              </div>

              {/* Object Name */}
              <div className="mb-2">
                <span className="text-lg font-medium text-cyan-300">
                  {discovery.name}
                </span>
                {discovery.planetType && (
                  <span className="ml-2 text-xs px-2 py-1 rounded-full bg-gold-500/20 text-gold-300 border border-gold-500/30">
                    {discovery.planetType}
                  </span>
                )}
              </div>

              {/* Confidence Bar */}
              <div className="mb-3">
                <div className="flex justify-between text-xs text-gray-400 mb-1">
                  <span>Confidence</span>
                  <span>{Math.round(discovery.confidence * 100)}%</span>
                </div>
                <div className="w-full bg-gray-700 rounded-full h-2">
                  <motion.div
                    className={`h-2 bg-gradient-to-r ${getAlertColor(discovery.type)} rounded-full`}
                    initial={{ width: 0 }}
                    animate={{ width: `${discovery.confidence * 100}%` }}
                    transition={{ duration: 1, delay: 0.5 }}
                  />
                </div>
              </div>

              {/* Details */}
              <p className="text-sm text-gray-300 mb-4 leading-relaxed">
                {discovery.details}
              </p>

              {/* Action Buttons */}
              <div className="flex gap-2">
                <Button
                  size="sm"
                  onClick={() => onInvestigate(discovery.id)}
                  className={`flex-1 bg-gradient-to-r ${getAlertColor(discovery.type)} text-white font-medium`}
                >
                  Investigate
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => onDismiss(discovery.id)}
                  className="border-gray-600 text-gray-300 hover:bg-gray-700"
                >
                  Later
                </Button>
              </div>

              {/* Floating particles effect */}
              <div className="absolute inset-0 pointer-events-none overflow-hidden">
                {[...Array(3)].map((_, i) => (
                  <motion.div
                    key={`particle-${discovery.id}-${i}`}
                    className={`absolute w-1 h-1 bg-gradient-to-r ${getAlertColor(discovery.type)} rounded-full`}
                    style={{
                      left: `${30 + i * 20}%`,
                      top: `${20 + i * 15}%`,
                    }}
                    animate={{
                      y: [-10, -20, -10],
                      opacity: [0, 0.6, 0],
                      scale: [0, 1, 0],
                    }}
                    transition={{
                      duration: 2.5,
                      repeat: Infinity,
                      delay: i * 0.5,
                    }}
                  />
                ))}
              </div>
            </div>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}