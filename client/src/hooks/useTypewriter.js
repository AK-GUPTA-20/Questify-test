import { useState, useCallback, useRef } from 'react';

export function useTypewriter() {
  const [displayedText, setDisplayedText] = useState('');
  const queueRef = useRef([]);
  const processingRef = useRef(false);

  const processQueue = useCallback(() => {
    if (queueRef.current.length === 0) {
      processingRef.current = false;
      return;
    }
    processingRef.current = true;
    const token = queueRef.current.shift();
    setDisplayedText(prev => prev + token);
    requestAnimationFrame(processQueue);
  }, []);

  const addToken = useCallback((token) => {
    queueRef.current.push(token);
    if (!processingRef.current) processQueue();
  }, [processQueue]);

  const reset = useCallback(() => {
    queueRef.current = [];
    processingRef.current = false;
    setDisplayedText('');
  }, []);

  return { displayedText, addToken, reset };
}
