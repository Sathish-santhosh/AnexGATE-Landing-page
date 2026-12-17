'use client';

import { useCallback, useEffect, useState } from 'react';
import type { CaptchaChallenge } from '@anexgate/contracts';
import { api } from '@/lib/api';

/** Loads a captcha image from the API; refresh() gets a new one and clears the answer. */
export function useCaptcha() {
  const [challenge, setChallenge] = useState<CaptchaChallenge | null>(null);
  const [answer, setAnswer] = useState('');
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    setAnswer('');
    try {
      setChallenge(await api.get<CaptchaChallenge>('captcha'));
      setError(null);
    } catch {
      setChallenge(null);
      setError('Could not load the captcha. Please refresh it.');
    }
  }, []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- loading the first challenge on mount
    void refresh();
  }, [refresh]);

  return {
    challenge,
    answer,
    setAnswer,
    refresh,
    error,
    fields: { captchaId: challenge?.id ?? '', captchaAnswer: answer },
  };
}
