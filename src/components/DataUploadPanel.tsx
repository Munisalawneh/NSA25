import { motion } from 'motion/react';
import { useState, useCallback } from 'react';
import { Upload, Zap, Eye, RotateCcw } from 'lucide-react';
import { Button } from './ui/button';

interface DataUploadPanelProps {
  onDataUpload: (data: File) => void;
  onPredict: () => void;
  onVisualize: () => void;
  onRetrain: () => void;
  isProcessing: boolean;
}

export function DataUploadPanel({ 
  onDataUpload, 
  onPredict, 
  onVisualize, 
  onRetrain,
  isProcessing 
}: DataUploadPanelProps) {
  const [isDragOver, setIsDragOver] = useState(false);
  const [uploadedFile, setUploadedFile] = useState<File | null>(null);

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
    
    const files = e.dataTransfer.files;
    if (files.length > 0) {
      const file = files[0];
      setUploadedFile(file);
      onDataUpload(file);
    }
  }, [onDataUpload]);

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setUploadedFile(file);
      onDataUpload(file);
    }
  };

  return (
    <div className="space-y-6">
      {/* Upload Zone */}
      <motion.div
        className={`glass-panel p-8 border-2 border-dashed transition-all duration-300 ${
          isDragOver 
            ? 'border-cyan-400 shadow-cyan-400/30' 
            : uploadedFile 
              ? 'border-green-400 shadow-green-400/20'
              : 'border-gray-600 hover:border-cyan-400/50'
        }`}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        animate={isDragOver ? { scale: 1.02 } : { scale: 1 }}
        whileHover={{ y: -2 }}
      >
        <div className="text-center">
          {/* Upload Icon with Particle Effect */}
          <motion.div 
            className="relative mx-auto w-16 h-16 mb-4"
            animate={{ 
              rotateY: isDragOver ? 180 : 0,
              scale: isDragOver ? 1.1 : 1
            }}
            transition={{ duration: 0.3 }}
          >
            <div className={`w-full h-full rounded-full flex items-center justify-center ${
              uploadedFile ? 'bg-green-400/20' : 'bg-cyan-400/20'
            }`}>
              <Upload className={`w-8 h-8 ${
                uploadedFile ? 'text-green-400' : 'text-cyan-400'
              }`} />
            </div>
            
            {/* Particle effects */}
            {isDragOver && (
              <div className="absolute inset-0">
                {[...Array(8)].map((_, i) => (
                  <motion.div
                    key={i}
                    className="absolute w-1 h-1 bg-cyan-400 rounded-full"
                    style={{
                      left: '50%',
                      top: '50%',
                    }}
                    animate={{
                      x: Math.cos(i * 45 * Math.PI / 180) * 30,
                      y: Math.sin(i * 45 * Math.PI / 180) * 30,
                      opacity: [1, 0],
                    }}
                    transition={{
                      duration: 1,
                      repeat: Infinity,
                      delay: i * 0.1,
                    }}
                  />
                ))}
              </div>
            )}
          </motion.div>

          {uploadedFile ? (
            <div>
              <h3 className="text-lg font-medium text-green-400 mb-2">
                File Uploaded Successfully
              </h3>
              <p className="text-sm text-gray-300 mb-2">{uploadedFile.name}</p>
              <p className="text-xs text-gray-400">
                {(uploadedFile.size / 1024 / 1024).toFixed(2)} MB
              </p>
            </div>
          ) : (
            <div>
              <h3 className="text-lg font-medium text-cyan-300 mb-2">
                Upload Light Curve Data
              </h3>
              <p className="text-sm text-gray-400 mb-4">
                Drag and drop your stellar photometry files here
              </p>
              <p className="text-xs text-gray-500">
                Supports .fits, .csv, .dat files up to 50MB
              </p>
            </div>
          )}

          {/* Hidden file input */}
          <input
            type="file"
            id="file-upload"
            className="hidden"
            accept=".fits,.csv,.dat"
            onChange={handleFileSelect}
          />
          
          {!uploadedFile && (
            <Button
              variant="outline"
              className="mt-4 border-cyan-400/50 text-cyan-400 hover:bg-cyan-400/10"
              onClick={() => document.getElementById('file-upload')?.click()}
            >
              Browse Files
            </Button>
          )}
        </div>
      </motion.div>

      {/* Action Buttons */}
      <div className="grid grid-cols-3 gap-4">
        <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
          <Button
            onClick={onPredict}
            disabled={!uploadedFile || isProcessing}
            className="w-full h-14 bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-white font-medium shadow-lg shadow-cyan-500/25 disabled:opacity-50"
          >
            <Zap className="w-5 h-5 mr-2" />
            {isProcessing ? 'Processing...' : 'Predict'}
          </Button>
        </motion.div>

        <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
          <Button
            onClick={onVisualize}
            disabled={!uploadedFile}
            variant="outline"
            className="w-full h-14 border-purple-400/50 text-purple-400 hover:bg-purple-400/10 font-medium"
          >
            <Eye className="w-5 h-5 mr-2" />
            Visualize
          </Button>
        </motion.div>

        <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
          <Button
            onClick={onRetrain}
            disabled={!uploadedFile}
            variant="outline"
            className="w-full h-14 border-orange-400/50 text-orange-400 hover:bg-orange-400/10 font-medium"
          >
            <RotateCcw className="w-5 h-5 mr-2" />
            Retrain
          </Button>
        </motion.div>
      </div>

      {/* Processing Indicator */}
      {isProcessing && (
        <motion.div
          className="glass-panel p-4"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <div className="flex items-center justify-center space-x-3">
            <div className="flex space-x-1">
              {[0, 1, 2].map((i) => (
                <motion.div
                  key={i}
                  className="w-2 h-8 bg-cyan-400 rounded-full"
                  animate={{ 
                    scaleY: [1, 2, 1],
                    opacity: [0.5, 1, 0.5]
                  }}
                  transition={{ 
                    duration: 1, 
                    repeat: Infinity, 
                    delay: i * 0.2 
                  }}
                />
              ))}
            </div>
            <span className="text-cyan-300 font-medium">
              Analyzing stellar transit patterns...
            </span>
          </div>
          
          {/* Progress bar */}
          <div className="mt-3 w-full bg-gray-700 rounded-full h-2">
            <motion.div
              className="h-2 bg-gradient-to-r from-cyan-400 to-purple-500 rounded-full"
              animate={{ width: ['0%', '100%'] }}
              transition={{ duration: 3, ease: "easeInOut" }}
            />
          </div>
        </motion.div>
      )}
    </div>
  );
}