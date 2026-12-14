/**
 * Thin React wrapper around an HTML5 <canvas>.
 * Delegates actual drawing to a vanilla JavaScript renderer from utils/canvasCharts.js.
 * Props: draw(canvas, data), data, height (default 260)
 */
import { useEffect, useRef } from 'react';

function ChartCanvas({ draw, data, height = 260 }) {
  const canvasRef = useRef(null);

  useEffect(() => {
    const render = () => {
      if (canvasRef.current) draw(canvasRef.current, data);
    };
    render();
    window.addEventListener('resize', render);
    return () => window.removeEventListener('resize', render);
  }, [draw, data]);

  return <canvas ref={canvasRef} className="chart-canvas" style={{ height }} />;
}

export default ChartCanvas;
