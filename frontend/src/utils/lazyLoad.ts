
// Lazy loading utilities for performance optimization
import { lazy, ComponentType } from 'react';

// Lazy load components with error handling
export function lazyLoadComponent<T extends ComponentType<any>>(
  importFunc: () => Promise<{ default: T }>,
  fallback?: ComponentType
): T {
  const LazyComponent = lazy(importFunc);
  
  return ((props: any) => (
    <React.Suspense fallback={fallback ? <fallback /> : <div>Loading...</div>}>
      <LazyComponent {...props} />
    </React.Suspense>
  )) as T;
}

// Image lazy loading hook
export function useImageLazyLoad() {
  const [isLoaded, setIsLoaded] = useState(false);
  const [isInView, setIsInView] = useState(false);
  const imgRef = useRef<HTMLImageElement>(null);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsInView(true);
          observer.disconnect();
        }
      },
      { threshold: 0.1 }
    );

    if (imgRef.current) {
      observer.observe(imgRef.current);
    }

    return () => observer.disconnect();
  }, []);

  const handleLoad = () => setIsLoaded(true);

  return { imgRef, isLoaded, isInView, handleLoad };
}

// Code splitting utility
export const createAsyncComponent = <P extends object>(
  loader: () => Promise<{ default: ComponentType<P> }>
) => {
  return lazy(loader);
};
