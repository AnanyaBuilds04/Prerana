import React, { useEffect, useState } from 'react';
import { MatchBand } from '../types';
import { getBandStyles } from '../lib/format';

export interface MatchScoreProps {
  /** Match percentage score from 0 to 100 */
  score: number;
  /** Match band categorization */
  band: MatchBand;
  /** Display size variant */
  size?: 'sm' | 'md' | 'lg';
  /** Whether to show the text band label next to or below the ring */
  showBandLabel?: boolean;
  /** Optional custom class name */
  className?: string;
}

export const MatchScore: React.FC<MatchScoreProps> = ({
  score,
  band,
  size = 'md',
  showBandLabel = true,
  className = '',
}) => {
  const [animatedScore, setAnimatedScore] = useState(0);
  const styles = getBandStyles(band);

  useEffect(() => {
    const timer = setTimeout(() => {
      setAnimatedScore(score);
    }, 80);
    return () => clearTimeout(timer);
  }, [score]);

  // Dimension settings
  const config = {
    sm: { diameter: 44, strokeWidth: 4, radius: 18, textClass: 'text-xs font-semibold', labelClass: 'text-xs' },
    md: { diameter: 58, strokeWidth: 5, radius: 24, textClass: 'text-sm font-bold', labelClass: 'text-xs' },
    lg: { diameter: 88, strokeWidth: 7, radius: 36, textClass: 'text-xl font-bold', labelClass: 'text-sm' },
  }[size];

  const circumference = 2 * Math.PI * config.radius;
  const strokeDashoffset = circumference - (animatedScore / 100) * circumference;

  return (
    <div className={`inline-flex items-center gap-2.5 ${className}`}>
      <div
        className="relative inline-flex items-center justify-center flex-shrink-0"
        style={{ width: config.diameter, height: config.diameter }}
        role="progressbar"
        aria-valuenow={score}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label={`Match score: ${score} percent, ${band}`}
      >
        <svg
          className="transform -rotate-90"
          width={config.diameter}
          height={config.diameter}
          viewBox={`0 0 ${config.diameter} ${config.diameter}`}
        >
          {/* Background Track */}
          <circle
            cx={config.diameter / 2}
            cy={config.diameter / 2}
            r={config.radius}
            fill="transparent"
            stroke={styles.ringTrack}
            strokeWidth={config.strokeWidth}
          />
          {/* Animated Progress Ring */}
          <circle
            cx={config.diameter / 2}
            cy={config.diameter / 2}
            r={config.radius}
            fill="transparent"
            stroke={styles.ringColor}
            strokeWidth={config.strokeWidth}
            strokeDasharray={circumference}
            strokeDashoffset={strokeDashoffset}
            strokeLinecap="round"
            className="transition-all duration-700 ease-out"
          />
        </svg>

        {/* Numeric Score */}
        <div className="absolute inset-0 flex items-center justify-center">
          <span className={`text-deep-brown font-serif ${config.textClass}`}>
            {Math.round(score)}%
          </span>
        </div>
      </div>

      {showBandLabel && (
        <div className="flex flex-col">
          <span className={`px-2 py-0.5 rounded-full border text-xs leading-tight inline-block w-fit ${styles.badgeBg} ${styles.badgeText} ${styles.badgeBorder}`}>
            {band}
          </span>
        </div>
      )}
    </div>
  );
};
