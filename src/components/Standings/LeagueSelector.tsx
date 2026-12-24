import { League } from '@/types/standings';
import { useState, useRef } from 'react';
import Image from 'next/image';
import styles from './LeagueSelector.module.css';

interface LeagueSelectorProps {
  onLeagueSelect: (leagueCode: string) => void;
}

const leagues: League[] = [
  { code: 'PL', name: 'Premier League', country: 'England', flag: '🏴󠁧󠁢󠁥󠁮󠁧󠁿', image: '/premierleague.webp' },
  { code: 'PD', name: 'La Liga', country: 'Spain', flag: '🇪🇸', image: '/laliga.webp' },
  { code: 'FL1', name: 'Ligue 1', country: 'France', flag: '🇫🇷', image: '/ligue1.webp' },
  { code: 'BL1', name: 'Bundesliga', country: 'Germany', flag: '🇩🇪', image: '/bundesliga.webp' },
  { code: 'SA', name: 'Serie A', country: 'Italy', flag: '🇮🇹', image: '/seriea.webp' },
];

// UCL league data (separate from rotating carousel)
const uclLeague = { code: 'CL', name: 'Champions League', country: 'Europe', flag: '🇪🇺', image: '/ucl.webp' };

export default function LeagueSelector({ onLeagueSelect }: LeagueSelectorProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [isTransitioning, setIsTransitioning] = useState(false);
  const [rotation, setRotation] = useState(0);
  const touchStartX = useRef(0);

  const MIN_OPACITY = 0.2;
  const ITEM_COUNT = leagues.length;
  const ANGLE_STEP = (2 * Math.PI) / ITEM_COUNT;

  const handlePrevious = () => {
    if (isTransitioning) return;
    setIsTransitioning(true);
    setRotation(prev => prev + ANGLE_STEP);
    setActiveIndex((prev) => (prev === 0 ? leagues.length - 1 : prev - 1));
    setTimeout(() => setIsTransitioning(false), 500);
  };

  const handleNext = () => {
    if (isTransitioning) return;
    setIsTransitioning(true);
    setRotation(prev => prev - ANGLE_STEP);
    setActiveIndex((prev) => (prev === leagues.length - 1 ? 0 : prev + 1));
    setTimeout(() => setIsTransitioning(false), 500);
  };

  const getItemStyle = (index: number) => {
    const angle = rotation + (index * ANGLE_STEP);
    // CSS supplies the viewport-dependent distances before hydration.
    const depth = Math.cos(angle);
    const x = `calc(var(--radius) * ${Math.sin(angle).toFixed(6)})`;
    const z = `calc(var(--radius) * ${depth.toFixed(6)})`;
    const isFront = depth > 0.9;
    const y = isFront ? 'var(--front-y)' : depth < -0.7 ? 'var(--back-y)' : 'var(--side-y)';
    const opacity = Math.max(MIN_OPACITY, (depth + 1) / 2);
    const scale = (0.5 + (depth + 1) * 0.25) * (isFront ? 1.2 : 1);

    return {
      transform: `translate3d(${x}, ${y}, ${z}) scale(${scale.toFixed(6)})`,
      opacity: opacity.toFixed(2),
      zIndex: Math.round((depth + 1) * 300),
      transition: isTransitioning ? 'transform 0.5s ease-out, opacity 0.5s ease-out' : 'none',
    };
  };

  const handleLogoClick = (index: number) => {
    onLeagueSelect(leagues[index].code);
  };

  // Touch handlers for swipe functionality
  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0].clientX;
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    const touchEndX = e.changedTouches[0].clientX;
    const diffX = touchEndX - touchStartX.current;
    
    // Threshold - require at least 50px of swipe distance
    if (Math.abs(diffX) > 50) {
      if (diffX > 0) {
        // Swipe right - go to previous
        handlePrevious();
      } else {
        // Swipe left - go to next
        handleNext();
      }
    }
  };

  return (
    <div className={`relative w-full ${styles.selector}`}>
      <div 
        className="relative w-full h-[var(--carousel-height)] bg-black overflow-visible"
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
      >
        {/* UCL Logo - positioned above the centered league within the black background */}
        <div className="absolute left-1/2 -translate-x-1/2 top-[2%] sm:top-[\5%] z-[60]">
          <div 
            className="cursor-pointer hover:scale-110 transition-transform duration-300"
            onClick={() => onLeagueSelect(uclLeague.code)}
          >
             <Image
               src={uclLeague.image}
               alt={uclLeague.name}
               width={100}
               height={100}
               className="w-16 h-16 xs:w-20 xs:h-20 sm:w-24 sm:h-24 md:w-28 md:h-28 object-contain"
               style={{
                 filter: 'drop-shadow(0 0 12px rgba(255, 255, 255, 0.50))',
               }}
               priority
             />
          </div>
        </div>
        {/* Perspective container */}
        <div 
          className="relative w-full h-full"
          style={{
            perspective: '1000px',
            perspectiveOrigin: '50% 50%',
            transformStyle: 'preserve-3d'
          }}
        >
          {/* Carousel container */}
          <div 
            className="absolute w-full h-full left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2"
            style={{
              transformStyle: 'preserve-3d',
            }}
          >
            {leagues.map((league, index) => {
              const isCenter = index === activeIndex;
              return (
                <div
                  key={league.code}
                  style={getItemStyle(index)}
                  className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 cursor-pointer"
                  onClick={() => isCenter && handleLogoClick(index)}
                >
                  <div 
                    className="relative w-full h-full" 
                    style={{ 
                      transformStyle: 'preserve-3d',
                      width: 'var(--logo-size)',
                      height: 'var(--logo-size)',
                    }}
                  >
                    <Image
                      src={league.image}
                      alt={league.name}
                      width={180}
                      height={180}
                      className="w-full h-full object-contain pointer-events-auto"
                      style={{
                        filter: isCenter ? 'drop-shadow(0 0 6px rgba(255, 255, 255, 0.15))' : 'none',
                        zIndex: isCenter ? 50 : 'auto',
                      }}
                      priority
                      onClick={isCenter ? (e) => {
                        e.stopPropagation();
                        handleLogoClick(index);
                      } : undefined}
                    />
                    {/* Reflection - reduced size and opacity */}
                    <div
                      className="absolute w-full h-full top-full left-0 transform-gpu scale-y-[-0.15] origin-top opacity-10"
                      style={{
                        background: 'linear-gradient(to bottom, rgba(255,255,255,0.1), transparent)',
                        filter: 'blur(1px)',
                        pointerEvents: 'none',
                      }}
                    >
                      <Image
                        src={league.image}
                        alt=""
                        width={180}
                        height={180}
                        className="w-full h-full object-contain"
                        loading="eager"
                      />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Add a clickable overlay for the center logo */}
        {leagues.map((league, index) => {
          const isCenter = index === activeIndex;
          if (isCenter) {
            return (
              <div 
                key={`overlay-${league.code}`}
                className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 cursor-pointer z-[100]"
                onClick={() => handleLogoClick(index)}
                style={{
                  pointerEvents: 'auto',
                  width: 'var(--logo-size)',
                  height: 'var(--logo-size)',
                }}
              />
            );
          }
          return null;
        })}

        {/* Navigation arrows - positioned differently based on screen size */}
        <button
          onClick={handlePrevious}
          className={`absolute left-1 xs:left-2 sm:left-[5%] md:left-[10%] bottom-[15%] md:bottom-[25%] xl:bottom-auto xl:top-1/2 xl:-translate-y-1/2 text-white/80 hover:text-white transition-colors z-50 p-2 sm:p-3`}
          disabled={isTransitioning}
          aria-label="Previous league"
        >
          <svg className="w-5 h-5 xs:w-6 xs:h-6 md:w-8 md:h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
        </button>

        <button
          onClick={handleNext}
          className={`absolute right-1 xs:right-2 sm:right-[5%] md:right-[10%] bottom-[15%] md:bottom-[25%] xl:bottom-auto xl:top-1/2 xl:-translate-y-1/2 text-white/80 hover:text-white transition-colors z-50 p-2 sm:p-3`}
          disabled={isTransitioning}
          aria-label="Next league"
        >
          <svg className="w-5 h-5 xs:w-6 xs:h-6 md:w-8 md:h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
          </svg>
        </button>
      </div>
    </div>
  );
} 