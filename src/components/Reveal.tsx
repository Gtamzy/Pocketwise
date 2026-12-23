import {useEffect, useRef, useState} from 'react';
import type {CSSProperties, ReactNode} from 'react';

interface RevealProps {
  children: ReactNode;
  delay?: number;
  className?: string;
  style?: CSSProperties;
}

export function Reveal({children, delay = 0, className = '', style}: RevealProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const node = ref.current;
    if (!node) return;

    if (typeof IntersectionObserver === 'undefined') {
      setVisible(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setVisible(true);
            observer.unobserve(entry.target);
          }
        }
      },
      {threshold: 0.12, rootMargin: '0px 0px -36px 0px'},
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  const mergedStyle = {
    '--pw-delay': `${delay}ms`,
    ...style,
  } as CSSProperties;

  return (
    <div
      ref={ref}
      className={`pw-reveal ${visible ? 'pw-reveal-visible' : ''} ${className}`}
      style={mergedStyle}
    >
      {children}
    </div>
  );
}
