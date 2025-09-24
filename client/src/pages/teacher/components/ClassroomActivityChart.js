import React, { useEffect, useState, useRef } from 'react';

const ClassroomActivityChart = ({ activity }) => {
  const canvasRef = useRef(null);
  const [chartInitialized, setChartInitialized] = useState(false);
  
  // Mock data for demonstration - would be replaced by real activity data
  const mockActivity = activity.length > 0 ? activity : [
    { date: '2025-09-15', submissions: 5, logins: 12 },
    { date: '2025-09-16', submissions: 3, logins: 8 },
    { date: '2025-09-17', submissions: 7, logins: 15 },
    { date: '2025-09-18', submissions: 2, logins: 10 },
    { date: '2025-09-19', submissions: 6, logins: 14 },
    { date: '2025-09-20', submissions: 4, logins: 9 },
    { date: '2025-09-21', submissions: 8, logins: 11 }
  ];

  // Render a simple chart representation for demonstration
  useEffect(() => {
    if (!canvasRef.current || chartInitialized) return;
    
    // In a real implementation, you would use a chart library like Chart.js
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    const width = canvas.width;
    const height = canvas.height;
    
    // Clear canvas
    ctx.clearRect(0, 0, width, height);
    
    // Draw a simple bar chart
    const barWidth = (width - 40) / mockActivity.length / 2;
    const maxValue = Math.max(...mockActivity.map(day => Math.max(day.submissions, day.logins)));
    const scale = (height - 60) / (maxValue || 1);
    
    // Draw bars
    mockActivity.forEach((day, i) => {
      const x1 = 30 + (i * (barWidth * 2 + 10));
      const x2 = x1 + barWidth;
      
      // Submissions bar
      const submissionHeight = day.submissions * scale;
      ctx.fillStyle = 'rgba(59, 130, 246, 0.7)';
      ctx.fillRect(x1, height - 30 - submissionHeight, barWidth, submissionHeight);
      
      // Logins bar
      const loginHeight = day.logins * scale;
      ctx.fillStyle = 'rgba(16, 185, 129, 0.7)';
      ctx.fillRect(x2, height - 30 - loginHeight, barWidth, loginHeight);
    });
    
    // Draw axis
    ctx.strokeStyle = '#e5e7eb';
    ctx.beginPath();
    ctx.moveTo(20, 20);
    ctx.lineTo(20, height - 20);
    ctx.lineTo(width - 20, height - 20);
    ctx.stroke();
    
    // Draw legend
    ctx.fillStyle = 'rgba(59, 130, 246, 0.7)';
    ctx.fillRect(width - 120, 30, 10, 10);
    ctx.fillStyle = '#000';
    ctx.font = '12px Arial';
    ctx.fillText('Submissions', width - 105, 40);
    
    ctx.fillStyle = 'rgba(16, 185, 129, 0.7)';
    ctx.fillRect(width - 120, 50, 10, 10);
    ctx.fillStyle = '#000';
    ctx.fillText('Logins', width - 105, 60);
    
    setChartInitialized(true);
  }, [activity, mockActivity, chartInitialized]);

  return (
    <div className="h-64 flex flex-col">
      <div className="flex-1 relative">
        <canvas 
          ref={canvasRef} 
          className="w-full h-full"
          width={800}
          height={300}
        />
      </div>
      <div className="flex justify-center space-x-4 text-xs text-gray-500 mt-2">
        {mockActivity.map((day, index) => (
          <div key={index} className="text-center">
            {new Date(day.date).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}
          </div>
        ))}
      </div>
      <p className="text-xs text-center text-gray-500 mt-4">
        Note: In a production environment, this would be an interactive chart with real data.
      </p>
    </div>
  );
};

export default ClassroomActivityChart;