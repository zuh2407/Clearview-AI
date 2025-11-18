
import React from 'react';
import { AnalysisCard } from './AnalysisCard';
import { BarChartIcon } from './IconComponents';

interface RiskTimelineChartProps {
    riskHistory: { time: number; risk: number }[];
}

export const RiskTimelineChart: React.FC<RiskTimelineChartProps> = ({ riskHistory }) => {
    const width = 500;
    const height = 150;
    const padding = 20;

    const points = riskHistory.map((d, i) => {
        const x = (i / (riskHistory.length - 1)) * (width - padding * 2) + padding;
        const y = height - padding - (d.risk / 100) * (height - padding * 2);
        return `${x},${y}`;
    }).join(' ');
    
    const lastPoint = riskHistory[riskHistory.length - 1];

    return (
        <AnalysisCard title="Risk Timeline" icon={<BarChartIcon />}>
            <div className="w-full h-full bg-brand-bg rounded-lg p-2 relative">
                {riskHistory.length < 2 ? (
                    <div className="flex items-center justify-center h-full text-brand-muted">
                        Awaiting analysis data...
                    </div>
                ) : (
                    <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-full">
                        {/* Y-axis lines and labels */}
                        {[0, 25, 50, 75, 100].map(val => (
                            <g key={val}>
                                <line
                                    x1={padding}
                                    y1={height - padding - (val / 100) * (height - padding * 2)}
                                    x2={width - padding}
                                    y2={height - padding - (val / 100) * (height - padding * 2)}
                                    stroke="#30363D"
                                    strokeWidth="1"
                                />
                                <text
                                    x={padding - 5}
                                    y={height - padding - (val / 100) * (height - padding * 2) + 3}
                                    fill="#8B949E"
                                    fontSize="10"
                                    textAnchor="end"
                                >
                                    {val}
                                </text>
                            </g>
                        ))}
                        
                        {/* Gradient definition */}
                        <defs>
                            <linearGradient id="lineGradient" x1="0%" y1="0%" x2="0%" y2="100%">
                                <stop offset="0%" stopColor="#F85149" />
                                <stop offset="50%" stopColor="#D29922" />
                                <stop offset="100%" stopColor="#3FB950" />
                            </linearGradient>
                            <linearGradient id="areaGradient" x1="0" y1="0" x2="0" y2="1">
                                <stop offset="0%" stopColor="#F85149" stopOpacity={0.3}/>
                                <stop offset="50%" stopColor="#D29922" stopOpacity={0.1}/>
                                <stop offset="100%" stopColor="#3FB950" stopOpacity={0.0}/>
                            </linearGradient>
                        </defs>
                        
                        {/* Area under the curve */}
                        <polygon
                            points={`${padding},${height-padding} ${points} ${width - padding},${height-padding}`}
                            fill="url(#areaGradient)"
                        />

                        {/* The line graph */}
                        <polyline
                            fill="none"
                            stroke="#58A6FF"
                            strokeWidth="2"
                            points={points}
                        />

                         {/* Current value indicator */}
                        {lastPoint && (
                            <circle 
                                cx={(riskHistory.length - 1) / (riskHistory.length - 1) * (width - padding * 2) + padding}
                                cy={height - padding - (lastPoint.risk / 100) * (height - padding * 2)}
                                r="4"
                                fill="#58A6FF"
                                stroke="#0D1117"
                                strokeWidth="2"
                            />
                        )}
                    </svg>
                )}
            </div>
        </AnalysisCard>
    );
};