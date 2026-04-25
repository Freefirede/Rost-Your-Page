import React, { useState, useRef, useEffect } from 'react';
import { motion } from 'motion/react';
import { RadarScores } from '../logic';

export const RadarChart = ({ scores }: { scores: RadarScores }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const isDark = document.documentElement.classList.contains('dark');
    const accentColor = '#8b5cf6';
    const gridColor = isDark ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0, 0, 0, 0.1)';
    const textColor = isDark ? '#8e9299' : '#64748b';

    const data = [
      { label: 'Branding', value: scores.brandingClarity },
      { label: 'Content', value: scores.contentConsistency },
      { label: 'Engagement', value: scores.engagementSignals },
      { label: 'Bio', value: scores.bioQuality },
      { label: 'Visuals', value: scores.visualIdentity },
    ];

    const width = canvas.width;
    const height = canvas.height;
    const centerX = width / 2;
    const centerY = height / 2;
    const radius = Math.min(width, height) / 2 - 40;
    const sides = data.length;
    const angleStep = (Math.PI * 2) / sides;

    ctx.clearRect(0, 0, width, height);

    ctx.strokeStyle = gridColor;
    ctx.lineWidth = 1;
    for (let i = 1; i <= 5; i++) {
        const r = (radius / 5) * i;
        ctx.beginPath();
        for (let j = 0; j < sides; j++) {
            const x = centerX + r * Math.cos(j * angleStep - Math.PI / 2);
            const y = centerY + r * Math.sin(j * angleStep - Math.PI / 2);
            if (j === 0) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
        }
        ctx.closePath();
        ctx.stroke();
    }

    ctx.beginPath();
    for (let i = 0; i < sides; i++) {
        const x = centerX + radius * Math.cos(i * angleStep - Math.PI / 2);
        const y = centerY + radius * Math.sin(i * angleStep - Math.PI / 2);
        ctx.moveTo(centerX, centerY);
        ctx.lineTo(x, y);

        const labelX = centerX + (radius + 20) * Math.cos(i * angleStep - Math.PI / 2);
        const labelY = centerY + (radius + 20) * Math.sin(i * angleStep - Math.PI / 2);
        ctx.fillStyle = textColor;
        ctx.font = '10px Inter';
        ctx.textAlign = 'center';
        ctx.fillText(data[i].label, labelX, labelY);
    }
    ctx.stroke();

    let progress = 0;
    const animate = () => {
        if (progress > 1) return;
        ctx.clearRect(0, 0, width, height);
        
        ctx.strokeStyle = gridColor;
        for (let i = 1; i <= 5; i++) {
            const r = (radius / 5) * i;
            ctx.beginPath();
            for (let j = 0; j < sides; j++) {
                const x = centerX + r * Math.cos(j * angleStep - Math.PI / 2);
                const y = centerY + r * Math.sin(j * angleStep - Math.PI / 2);
                if (j === 0) ctx.moveTo(x, y);
                else ctx.lineTo(x, y);
            }
            ctx.closePath();
            ctx.stroke();
        }
        ctx.beginPath();
        for (let i = 0; i < sides; i++) {
            const x = centerX + radius * Math.cos(i * angleStep - Math.PI / 2);
            const y = centerY + radius * Math.sin(i * angleStep - Math.PI / 2);
            ctx.moveTo(centerX, centerY);
            ctx.lineTo(x, y);
            const labelX = centerX + (radius + 25) * Math.cos(i * angleStep - Math.PI / 2);
            const labelY = centerY + (radius + 25) * Math.sin(i * angleStep - Math.PI / 2);
            ctx.fillStyle = textColor;
            ctx.font = '500 10px Inter';
            ctx.textAlign = 'center';
            ctx.fillText(data[i].label, labelX, labelY);
        }
        ctx.stroke();

        ctx.beginPath();
        ctx.fillStyle = isDark ? 'rgba(139, 92, 246, 0.15)' : 'rgba(139, 92, 246, 0.2)';
        ctx.strokeStyle = accentColor;
        ctx.lineWidth = 2;

        for (let i = 0; i < sides; i++) {
            const r = (radius * (data[i].value / 10)) * progress;
            const x = centerX + r * Math.cos(i * angleStep - Math.PI / 2);
            const y = centerY + r * Math.sin(i * angleStep - Math.PI / 2);
            if (i === 0) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
        }
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        progress += 0.05;
        requestAnimationFrame(animate);
    };

    animate();
  }, [scores]);

  return <canvas ref={canvasRef} width={300} height={300} className="mx-auto" />;
};

export const ScoreRing = ({ score }: { score: number }) => {
  const [displayScore, setDisplayScore] = useState(0);

  useEffect(() => {
    let start = 0;
    const duration = 1500;
    const startTime = performance.now();

    const animate = (time: number) => {
      const elapsed = time - startTime;
      const progress = Math.min(elapsed / duration, 1);
      const easeOut = 1 - Math.pow(1 - progress, 3);
      setDisplayScore(Math.floor(easeOut * score));
      if (progress < 1) requestAnimationFrame(animate);
    };

    requestAnimationFrame(animate);
  }, [score]);

  const radius = 45;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (displayScore / 100) * circumference;

  return (
    <div className="relative flex items-center justify-center w-40 h-40">
      <svg className="w-full h-full transform -rotate-90">
        <circle
          cx="80"
          cy="80"
          r={radius}
          fill="transparent"
          stroke="rgba(255, 255, 255, 0.05)"
          strokeWidth="8"
        />
        <motion.circle
          cx="80"
          cy="80"
          r={radius}
          fill="transparent"
          stroke="url(#gradient)"
          strokeWidth="10"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          strokeLinecap="round"
        />
        <defs>
          <linearGradient id="gradient" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#8b5cf6" />
            <stop offset="50%" stopColor="#ec4899" />
            <stop offset="100%" stopColor="#06b6d4" />
          </linearGradient>
        </defs>
      </svg>
      <div className="absolute flex flex-col items-center">
        <span className="text-4xl font-bold font-serif italic">{displayScore}</span>
        <span className="micro-label opacity-40">Index</span>
      </div>
    </div>
  );
};
