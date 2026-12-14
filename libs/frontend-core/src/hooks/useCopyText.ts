import { useEffect, useRef, useState } from 'react';
import { useToast } from '../components/Toast';

export interface CopyTextOptions {
  successMessage?: string | false;
  failureMessage?: string | false;
}

export function useCopyText({
  successMessage = 'Copied to clipboard',
  failureMessage = 'Could not copy. Select and copy the text manually.'
}: CopyTextOptions = {}) {
  const toast = useToast();
  const pending = useRef(false);
  const mounted = useRef(false);
  const [copying, setCopying] = useState(false);
  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
    };
  }, []);

  const copy = async (text: string): Promise<boolean> => {
    if (pending.current) return false;
    pending.current = true;
    setCopying(true);
    try {
      await navigator.clipboard.writeText(text);
      if (!mounted.current) return false;
      if (successMessage) toast(successMessage, 'success');
      return true;
    } catch {
      if (mounted.current && failureMessage) toast(failureMessage, 'error');
      return false;
    } finally {
      pending.current = false;
      if (mounted.current) setCopying(false);
    }
  };

  return { copy, copying };
}
