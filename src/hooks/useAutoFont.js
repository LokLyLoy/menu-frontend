import { useState, useEffect, useRef } from 'react';
import { hasKhmerText, hasEnglishText } from '@/utils/fontUtils';

/**
 * Custom hook for automatic font detection and switching
 * @param {string} text - The text to analyze
 * @returns {object} - Object containing font class and detection results
 */
export const useAutoFont = (text) => {
  const [fontClass, setFontClass] = useState('');
  const [isKhmer, setIsKhmer] = useState(false);
  const [isEnglish, setIsEnglish] = useState(false);
  const [isMixed, setIsMixed] = useState(false);

  useEffect(() => {
    if (!text || typeof text !== 'string') {
      setFontClass('font-english');
      setIsKhmer(false);
      setIsEnglish(false);
      setIsMixed(false);
      return;
    }

    const hasKhmer = hasKhmerText(text);
    const hasEnglish = hasEnglishText(text);

    setIsKhmer(hasKhmer);
    setIsEnglish(hasEnglish);
    setIsMixed(hasKhmer && hasEnglish);

    if (hasKhmer && hasEnglish) {
      setFontClass('font-auto');
    } else if (hasKhmer) {
      setFontClass('font-khmer');
    } else if (hasEnglish) {
      setFontClass('font-english');
    } else {
      setFontClass('font-english');
    }
  }, [text]);

  return {
    fontClass,
    isKhmer,
    isEnglish,
    isMixed
  };
};

/**
 * Hook for applying auto font to DOM elements
 * @param {string} text - The text content
 * @param {string} className - Additional CSS classes
 * @returns {object} - Object containing ref and font class
 */
export const useAutoFontRef = (text, className = '') => {
  const ref = useRef(null);
  const { fontClass } = useAutoFont(text);

  useEffect(() => {
    if (ref.current) {
      // Remove existing font classes
      ref.current.classList.remove('font-english', 'font-khmer', 'font-auto', 'khmer-text');
      
      // Add the appropriate font class
      if (fontClass) {
        ref.current.classList.add(fontClass);
      }
      
      // Add additional classes
      if (className) {
        ref.current.classList.add(...className.split(' '));
      }
    }
  }, [text, fontClass, className]);

  return { ref, fontClass };
};


