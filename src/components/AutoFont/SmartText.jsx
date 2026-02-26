"use client";

import React from 'react';
import { hasKhmerText, hasEnglishText } from '@/utils/fontUtils';

/**
 * SmartText component that intelligently splits mixed content and applies appropriate fonts
 * @param {object} props - Component props
 * @param {string} props.text - The text content
 * @param {string} props.className - Additional CSS classes
 * @param {string} props.as - The HTML element to render (default: 'span')
 * @param {object} props...rest - Additional props
 */
const SmartText = ({ 
  text, 
  className = '', 
  as: Component = 'span', 
  ...rest 
}) => {
  if (!text || typeof text !== 'string') {
    return <Component className={className} {...rest}>{text}</Component>;
  }

  // Split text into words and analyze each word
  const words = text.split(/(\s+)/);
  
  const renderWord = (word, index) => {
    // Check if it's whitespace
    if (/^\s+$/.test(word)) {
      return word;
    }

    const isKhmer = hasKhmerText(word);
    const isEnglish = hasEnglishText(word);
    
    let fontClass = 'font-english';
    if (isKhmer && isEnglish) {
      fontClass = 'font-auto';
    } else if (isKhmer) {
      fontClass = 'font-khmer';
    } else if (isEnglish) {
      fontClass = 'font-english';
    }

    return (
      <span key={index} className={fontClass}>
        {word}
      </span>
    );
  };

  return (
    <Component className={className} {...rest}>
      {words.map((word, index) => renderWord(word, index))}
    </Component>
  );
};

export default SmartText;


