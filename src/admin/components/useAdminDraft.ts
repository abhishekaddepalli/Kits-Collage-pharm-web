import { useCallback, useEffect, useMemo, useRef, useState } from 'react';

export function useAdminDraft<T>(source: T) {
  const [draft, setDraft] = useState<T>(() => structuredCloneSafe(source));
  const [appliedBanner, setAppliedBanner] = useState<string | null>(null);
  const sourceJson = useMemo(() => JSON.stringify(source), [source]);
  const draftJson = useMemo(() => JSON.stringify(draft), [draft]);
  const lastCommittedJsonRef = useRef<string>(sourceJson);
  const dirty = draftJson !== sourceJson;

  // Sync external source updates (e.g. bootstrap finished loading) only if user hasn't made local edits
  useEffect(() => {
    if (sourceJson !== lastCommittedJsonRef.current && !dirty) {
      setDraft(structuredCloneSafe(source));
      lastCommittedJsonRef.current = sourceJson;
    }
  }, [sourceJson, source, dirty]);

  const discard = useCallback(() => {
    setDraft(structuredCloneSafe(source));
    lastCommittedJsonRef.current = JSON.stringify(source);
    setAppliedBanner(null);
  }, [source]);

  const notifyApplied = useCallback((message = 'Changes applied and saved to live website.') => {
    lastCommittedJsonRef.current = JSON.stringify(draft);
    setAppliedBanner(message);
    window.setTimeout(() => {
      setAppliedBanner((cur) => (cur === message ? null : cur));
    }, 3500);
  }, [draft]);

  return {
    draft,
    setDraft,
    dirty,
    discard,
    appliedBanner,
    notifyApplied,
  };
}

function structuredCloneSafe<T>(val: T): T {
  try {
    return JSON.parse(JSON.stringify(val)) as T;
  } catch {
    return val;
  }
}
