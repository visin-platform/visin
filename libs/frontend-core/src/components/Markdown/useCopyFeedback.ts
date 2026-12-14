import { useEffect, useState } from 'react';
import { useCopyText } from '../../hooks/useCopyText';

export function useCopyFeedback(text: string) {
  const { copy, copying } = useCopyText();
  const [copied, setCopied] = useState(0);
  useEffect(() => {
    if (!copied) return;
    const timer = setTimeout(() => setCopied(0), 2000);
    return () => clearTimeout(timer);
  }, [copied]);
  return {
    copied: copied > 0,
    copying,
    onCopy: async () => {
      if (await copy(text)) setCopied((previous) => previous + 1);
    }
  };
}
