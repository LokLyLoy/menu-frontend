"use client";

import React from 'react';
import { useAutoFont } from '@/hooks/useAutoFont';

/**
 * AutoFont component that automatically applies the correct font based on text content
 * @param {object} props - Component props
 * @param {string} props.text - The text content
 * @param {string} props.className - Additional CSS classes
 * @param {string} props.as - The HTML element to render (default: 'span')
 * @param {object} props.children - Child elements
 * @param {object} props...rest - Additional props
 */
const AutoFont = ({ 
  text, 
  className = '', 
  as: Component = 'span', 
  children, 
  ...rest 
}) => {
  const { fontClass, isKhmer, isEnglish, isMixed } = useAutoFont(text || children);

  const combinedClassName = `${fontClass} ${className}`.trim();

  return (
    <Component 
      className={combinedClassName}
      data-font-type={isMixed ? 'mixed' : isKhmer ? 'khmer' : 'english'}
      {...rest}
    >
      {children || text}
    </Component>
  );
};

export default AutoFont;


