import { useState, useEffect } from 'react';

interface PlanetVisualizationProps {
  planetType: 'super-earth' | 'gas-giant' | 'mini-neptune' | 'terrestrial' | 'unknown' | 'earth-like' | 'hot-jupiter';
  name: string;
  radius: number;
  orbitalPeriod: number;
  isConfirmed: boolean;
  status?: 'Confirmed' | 'Candidate' | 'False Positive';
}

export function PlanetVisualization({ 
  planetType, 
  name, 
  radius, 
  orbitalPeriod, 
  isConfirmed,
  status
}: PlanetVisualizationProps) {
  const [isHovered, setIsHovered] = useState(false);

  const getPlanetColors = () => {
    switch (planetType) {
      case 'super-earth':
        return {
          light: '#66BB6A',
          mid: '#42A5F5',
          dark: '#1E88E5',
          shadow: '#0D47A1',
          atmosphere: 'rgba(102, 187, 106, 0.3)',
          surface1: '#4CAF50',
          surface2: '#2196F3'
        };
      case 'gas-giant':
        return {
          light: '#FFB74D',
          mid: '#FF9800',
          dark: '#F57C00',
          shadow: '#E65100',
          atmosphere: 'rgba(255, 183, 77, 0.3)',
          surface1: '#FFA726',
          surface2: '#FF8A65'
        };
      case 'mini-neptune':
        return {
          light: '#64B5F6',
          mid: '#42A5F5',
          dark: '#2196F3',
          shadow: '#1565C0',
          atmosphere: 'rgba(100, 181, 246, 0.3)',
          surface1: '#2196F3',
          surface2: '#1976D2'
        };
      case 'terrestrial':
        return {
          light: '#FFCC80',
          mid: '#FFB74D',
          dark: '#FFA726',
          shadow: '#F57C00',
          atmosphere: 'rgba(255, 204, 128, 0.2)',
          surface1: '#FF9800',
          surface2: '#FF6F00'
        };
      case 'earth-like':
        return {
          light: '#4DD0E1',
          mid: '#26C6DA',
          dark: '#00ACC1',
          shadow: '#00838F',
          atmosphere: 'rgba(77, 208, 225, 0.4)',
          surface1: '#00BCD4',
          surface2: '#4CAF50'
        };
      case 'hot-jupiter':
        return {
          light: '#FF7043',
          mid: '#F4511E',
          dark: '#E64A19',
          shadow: '#BF360C',
          atmosphere: 'rgba(255, 112, 67, 0.3)',
          surface1: '#FF5722',
          surface2: '#D84315'
        };
      default:
        return {
          light: '#BA68C8',
          mid: '#AB47BC',
          dark: '#8E24AA',
          shadow: '#6A1B9A',
          atmosphere: 'rgba(186, 104, 200, 0.3)',
          surface1: '#9C27B0',
          surface2: '#7B1FA2'
        };
    }
  };

  const getPlanetSize = () => {
    const baseSize = Math.min(Math.max(radius * 22, 110), 200);
    return baseSize;
  };

  const colors = getPlanetColors();
  const planetSize = getPlanetSize();
  const hasRings = planetType === 'gas-giant' || planetType === 'hot-jupiter';
  
  // Orbit timing based on orbital period (scaled for visual appeal)
  const orbitDuration = Math.min(Math.max(10 + (orbitalPeriod / 20), 10), 15);
  const planetSpinDuration = 8;

  return (
    <div className="relative flex flex-col items-center justify-center h-full overflow-visible">
      {/* Orbital container with perspective */}
      <div className="absolute inset-0 flex items-center justify-center">
        
        {/* Orbital path ellipse - tilted for perspective */}
        <div 
          className="absolute border border-dusty-rose/20 rounded-full"
          style={{
            width: '280px',
            height: '200px',
            transform: 'rotateX(60deg) rotateZ(-20deg)',
          }}
        />
        <div 
          className="absolute border border-dusty-rose/10 rounded-full"
          style={{
            width: '320px',
            height: '230px',
            transform: 'rotateX(60deg) rotateZ(-20deg)',
          }}
        />

        {/* Central Star */}
        <div className="absolute star-container">
          <div
            className="star-core"
            style={{
              width: '50px',
              height: '50px',
              background: 'radial-gradient(circle at 35% 35%, #FFFDE7 0%, #FFF59D 25%, #FFD54F 45%, #FFC107 65%, #FF8F00 85%, #E65100 100%)',
              borderRadius: '50%',
              boxShadow: `
                0 0 20px rgba(255, 193, 7, 0.9),
                0 0 40px rgba(255, 152, 0, 0.7),
                0 0 60px rgba(255, 152, 0, 0.5),
                inset -5px -5px 15px rgba(0, 0, 0, 0.3),
                inset 3px 3px 10px rgba(255, 255, 255, 0.4)
              `,
            }}
          >
            {/* Star corona */}
            <div 
              style={{
                position: 'absolute',
                inset: '-10px',
                background: 'radial-gradient(circle, rgba(255, 193, 7, 0.4) 0%, rgba(255, 152, 0, 0.2) 50%, transparent 70%)',
                borderRadius: '50%',
                filter: 'blur(8px)',
                animation: 'star-pulse 3s ease-in-out infinite',
              }}
            />
          </div>
        </div>

        {/* Orbiting planet system */}
        <div 
          className="planet-orbit-container"
          style={{
            position: 'absolute',
            animation: `orbit-ellipse ${orbitDuration}s cubic-bezier(0.4, 0, 0.2, 1) infinite`,
          }}
        >
          {/* Back half of rings (behind planet) */}
          {hasRings && (
            <div className="ring-back-half" style={{ 
              position: 'absolute',
              left: '50%',
              top: '50%',
              transform: 'translate(-50%, -50%)',
            }}>
              <div 
                className="ring-element"
                style={{
                  width: `${planetSize * 2.2}px`,
                  height: `${planetSize * 2.2}px`,
                  border: '4px solid rgba(210, 170, 173, 0.35)',
                  borderRadius: '50%',
                  position: 'absolute',
                  left: '50%',
                  top: '50%',
                  transform: 'translate(-50%, -50%) rotateX(75deg)',
                  clipPath: 'polygon(0 0, 100% 0, 100% 45%, 0 45%)',
                  boxShadow: 'inset 0 -15px 25px rgba(0, 0, 0, 0.4)',
                }}
              />
              <div 
                className="ring-element"
                style={{
                  width: `${planetSize * 2.5}px`,
                  height: `${planetSize * 2.5}px`,
                  border: '3px solid rgba(210, 170, 173, 0.2)',
                  borderRadius: '50%',
                  position: 'absolute',
                  left: '50%',
                  top: '50%',
                  transform: 'translate(-50%, -50%) rotateX(75deg)',
                  clipPath: 'polygon(0 0, 100% 0, 100% 45%, 0 45%)',
                }}
              />
              {/* Shadow cast by planet on back rings */}
              <div
                className="planet-shadow-on-ring"
                style={{
                  width: `${planetSize * 0.6}px`,
                  height: `${planetSize * 2.2}px`,
                  background: 'radial-gradient(ellipse, rgba(0, 0, 0, 0.7) 0%, rgba(0, 0, 0, 0.3) 40%, transparent 70%)',
                  position: 'absolute',
                  left: '50%',
                  top: '50%',
                  transform: 'translate(-50%, -50%) rotateX(75deg)',
                  filter: 'blur(6px)',
                  animation: `ring-shadow-opacity ${orbitDuration}s cubic-bezier(0.4, 0, 0.2, 1) infinite`,
                }}
              />
            </div>
          )}

          {/* Planet sphere */}
          <div
            className="planet-sphere"
            onMouseEnter={() => setIsHovered(true)}
            onMouseLeave={() => setIsHovered(false)}
            style={{
              position: 'relative',
              width: `${planetSize}px`,
              height: `${planetSize}px`,
              borderRadius: '50%',
              cursor: 'pointer',
            }}
          >
            {/* Base sphere with lighting gradient - static (doesn't rotate) */}
            <div
              className="planet-base"
              style={{
                position: 'absolute',
                inset: 0,
                borderRadius: '50%',
                background: `radial-gradient(circle at 28% 28%, ${colors.light} 0%, ${colors.mid} 35%, ${colors.dark} 60%, ${colors.shadow} 100%)`,
                boxShadow: `
                  inset -${planetSize * 0.15}px -${planetSize * 0.15}px ${planetSize * 0.25}px rgba(0, 0, 0, 0.7),
                  inset ${planetSize * 0.08}px ${planetSize * 0.08}px ${planetSize * 0.12}px rgba(255, 255, 255, 0.15),
                  0 0 ${planetSize * 0.2}px ${colors.atmosphere}
                `,
              }}
            />

            {/* Rotating surface texture layer */}
            <div
              className="planet-surface-rotating"
              style={{
                position: 'absolute',
                inset: 0,
                borderRadius: '50%',
                overflow: 'hidden',
              }}
            >
              {/* Surface pattern that translates horizontally */}
              <div
                style={{
                  position: 'absolute',
                  width: '300%',
                  height: '100%',
                  left: '-100%',
                  background: `
                    repeating-linear-gradient(
                      90deg,
                      transparent 0px,
                      ${colors.surface1}30 10px,
                      ${colors.surface2}20 20px,
                      transparent 30px,
                      ${colors.surface1}15 45px,
                      transparent 60px
                    ),
                    repeating-linear-gradient(
                      0deg,
                      transparent 0px,
                      rgba(0, 0, 0, 0.1) 15px,
                      transparent 30px,
                      rgba(255, 255, 255, 0.05) 45px,
                      transparent 60px
                    )
                  `,
                  animation: `planet-surface-spin ${planetSpinDuration}s linear infinite`,
                  mixBlendMode: 'overlay',
                  opacity: 0.6,
                }}
              />
              
              {/* Additional surface features - clouds/continents */}
              <div
                style={{
                  position: 'absolute',
                  width: '200%',
                  height: '100%',
                  left: '-50%',
                  opacity: 0.4,
                  animation: `planet-surface-spin ${planetSpinDuration * 1.3}s linear infinite`,
                }}
              >
                <div style={{
                  position: 'absolute',
                  width: '25%',
                  height: '35%',
                  background: 'rgba(0, 0, 0, 0.25)',
                  borderRadius: '50%',
                  top: '20%',
                  left: '15%',
                  filter: 'blur(4px)',
                }} />
                <div style={{
                  position: 'absolute',
                  width: '30%',
                  height: '25%',
                  background: 'rgba(255, 255, 255, 0.12)',
                  borderRadius: '50%',
                  top: '55%',
                  left: '40%',
                  filter: 'blur(3px)',
                }} />
                <div style={{
                  position: 'absolute',
                  width: '20%',
                  height: '30%',
                  background: 'rgba(0, 0, 0, 0.2)',
                  borderRadius: '50%',
                  top: '35%',
                  left: '65%',
                  filter: 'blur(5px)',
                }} />
              </div>
            </div>

            {/* Terminator (day/night line) - static */}
            <div
              style={{
                position: 'absolute',
                inset: 0,
                borderRadius: '50%',
                background: 'linear-gradient(105deg, transparent 35%, rgba(0, 0, 0, 0.3) 50%, rgba(0, 0, 0, 0.7) 70%, rgba(0, 0, 0, 0.85) 100%)',
                pointerEvents: 'none',
              }}
            />

            {/* Specular highlight from star - static */}
            <div
              style={{
                position: 'absolute',
                width: '35%',
                height: '35%',
                top: '18%',
                left: '20%',
                background: 'radial-gradient(circle, rgba(255, 255, 255, 0.5) 0%, rgba(255, 255, 255, 0.2) 40%, transparent 70%)',
                borderRadius: '50%',
                filter: 'blur(8px)',
                pointerEvents: 'none',
              }}
            />

            {/* Atmospheric glow - static */}
            <div
              style={{
                position: 'absolute',
                inset: '-6px',
                borderRadius: '50%',
                background: `radial-gradient(circle, transparent 62%, ${colors.atmosphere} 70%, transparent 85%)`,
                filter: 'blur(4px)',
                pointerEvents: 'none',
              }}
            />

            {/* Outer atmospheric halo */}
            <div
              style={{
                position: 'absolute',
                inset: '-12px',
                borderRadius: '50%',
                background: `radial-gradient(circle, transparent 60%, ${colors.atmosphere} 75%, transparent 90%)`,
                filter: 'blur(10px)',
                opacity: 0.7,
                pointerEvents: 'none',
                animation: 'atmosphere-pulse 4s ease-in-out infinite',
              }}
            />

            {/* Ring shadow cast on planet (when planet is behind rings) */}
            {hasRings && (
              <div
                style={{
                  position: 'absolute',
                  inset: 0,
                  borderRadius: '50%',
                  background: 'linear-gradient(180deg, rgba(0, 0, 0, 0.6) 0%, transparent 15%, transparent 85%, rgba(0, 0, 0, 0.6) 100%)',
                  opacity: 0.8,
                  pointerEvents: 'none',
                  animation: `ring-shadow-on-planet ${orbitDuration}s cubic-bezier(0.4, 0, 0.2, 1) infinite`,
                }}
              />
            )}
          </div>

          {/* Front half of rings (in front of planet) */}
          {hasRings && (
            <div className="ring-front-half" style={{ 
              position: 'absolute',
              left: '50%',
              top: '50%',
              transform: 'translate(-50%, -50%)',
              pointerEvents: 'none',
            }}>
              <div 
                className="ring-element"
                style={{
                  width: `${planetSize * 2.2}px`,
                  height: `${planetSize * 2.2}px`,
                  border: '4px solid rgba(210, 170, 173, 0.5)',
                  borderTop: '4px solid rgba(210, 170, 173, 0.7)',
                  borderRadius: '50%',
                  position: 'absolute',
                  left: '50%',
                  top: '50%',
                  transform: 'translate(-50%, -50%) rotateX(75deg)',
                  clipPath: 'polygon(0 55%, 100% 55%, 100% 100%, 0 100%)',
                  boxShadow: `
                    0 5px 20px rgba(0, 0, 0, 0.3),
                    inset 0 10px 20px rgba(255, 255, 255, 0.15)
                  `,
                }}
              />
              <div 
                className="ring-element"
                style={{
                  width: `${planetSize * 2.5}px`,
                  height: `${planetSize * 2.5}px`,
                  border: '3px solid rgba(210, 170, 173, 0.3)',
                  borderTop: '3px solid rgba(210, 170, 173, 0.4)',
                  borderRadius: '50%',
                  position: 'absolute',
                  left: '50%',
                  top: '50%',
                  transform: 'translate(-50%, -50%) rotateX(75deg)',
                  clipPath: 'polygon(0 55%, 100% 55%, 100% 100%, 0 100%)',
                }}
              />
            </div>
          )}
        </div>
      </div>

      {/* Planet Info Panel */}
      <div
        className="absolute bottom-8 left-1/2 transform -translate-x-1/2 glass-panel p-4 min-w-[220px] z-10 transition-opacity duration-300"
        style={{ opacity: isHovered ? 1 : 0.85 }}
      >
        <h3 className="font-medium text-crimson-orbit mb-2">{name}</h3>
        <div className="space-y-1 text-sm text-stellar-gray">
          <div className="flex justify-between">
            <span className="text-dusty-rose">Type:</span>
            <span className="text-crimson-orbit capitalize">{planetType.replace('-', ' ')}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-dusty-rose">Radius:</span>
            <span className="text-crimson-orbit">{radius.toFixed(2)} R⊕</span>
          </div>
          <div className="flex justify-between">
            <span className="text-dusty-rose">Period:</span>
            <span className="text-crimson-orbit">{orbitalPeriod.toFixed(1)} days</span>
          </div>
          <div className="flex justify-between">
            <span className="text-dusty-rose">Status:</span>
            <span className={
              status === 'Confirmed' ? 'text-crimson-orbit' :
              status === 'False Positive' ? 'text-mars-burgundy' :
              'text-dusty-rose'
            }>
              {status || (isConfirmed ? 'Confirmed' : 'Candidate')}
            </span>
          </div>
        </div>
      </div>

      {/* Discovery pulse for candidates */}
      {!isConfirmed && (
        <div
          className="absolute pointer-events-none"
          style={{
            width: `${planetSize + 60}px`,
            height: `${planetSize + 60}px`,
            left: '50%',
            top: '50%',
            transform: 'translate(-50%, -50%)',
            border: '2px solid rgba(149, 52, 63, 0.5)',
            borderRadius: '50%',
            animation: 'discovery-pulse 3s ease-out infinite',
          }}
        />
      )}
    </div>
  );
}
