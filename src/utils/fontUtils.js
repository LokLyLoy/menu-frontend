// Utility functions for automatic font switching between Khmer and English

/**
 * Detects if text contains Khmer characters
 * @param {string} text - The text to check
 * @returns {boolean} - True if text contains Khmer characters
 */
export const hasKhmerText = (text) => {
  if (!text || typeof text !== 'string') return false;
  
  // Khmer Unicode range: U+1780–U+17FF
  const khmerRegex = /[\u1780-\u17FF]/;
  return khmerRegex.test(text);
};

/**
 * Detects if text contains English characters
 * @param {string} text - The text to check
 * @returns {boolean} - True if text contains English characters
 */
export const hasEnglishText = (text) => {
  if (!text || typeof text !== 'string') return false;
  
  // English/Latin Unicode range: U+0020–U+007F (basic Latin)
  const englishRegex = /[A-Za-z]/;
  return englishRegex.test(text);
};

/**
 * Gets the appropriate font class based on text content
 * @param {string} text - The text to analyze
 * @returns {string} - CSS class for font styling
 */
export const getFontClass = (text) => {
  if (!text || typeof text !== 'string') return '';
  
  const hasKhmer = hasKhmerText(text);
  const hasEnglish = hasEnglishText(text);
  
  if (hasKhmer && hasEnglish) {
    // Mixed content - use auto font switching
    return 'font-auto';
  } else if (hasKhmer) {
    // Pure Khmer text
    return 'font-khmer';
  } else if (hasEnglish) {
    // Pure English text
    return 'font-english';
  }
  
  // Default to English for other characters
  return 'font-english';
};

/**
 * Creates a React component that automatically applies the correct font
 * @param {string} text - The text content
 * @param {string} className - Additional CSS classes
 * @param {React.ComponentType} as - The component type to render (default: 'span')
 * @returns {JSX.Element} - React element with appropriate font class
 */
export const AutoFontText = ({ text, className = '', as: Component = 'span', ...props }) => {
  const fontClass = getFontClass(text);
  return (
    <Component className={`${fontClass} ${className}`} {...props}>
      {text}
    </Component>
  );
};

/**
 * Generates a URL-friendly slug from a name or title
 * @param {string} name - The name to convert to slug
 * @returns {string} - URL-friendly slug
 */
export const generateSlug = (name) => {
  if (!name || typeof name !== 'string') return '';
  
  return name
    .toLowerCase()
    .replace(/\s+/g, "-")           // Replace spaces with hyphens
    .replace(/[+&]/g, "-")         // Replace + and & with hyphens
    .replace(/--+/g, "-")          // Replace multiple hyphens with single hyphen
    .replace(/^-|-$/g, "");        // Remove leading/trailing hyphens
};


