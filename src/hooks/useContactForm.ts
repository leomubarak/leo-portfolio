import { useCallback, useRef, useState } from 'react';
import { validateField, validateForm } from '@/lib/validation';
import type { ContactFormErrors, ContactFormValues } from '@/lib/validation';

export type SubmitStatus = 'idle' | 'submitting' | 'success' | 'error';

const EMPTY_VALUES: ContactFormValues = {
  name: '',
  email: '',
  subject: '',
  message: '',
};

const ENDPOINT = '/api/contact';

export const isContactEndpointConfigured = true;

export function useContactForm() {
  const [values, setValues] = useState<ContactFormValues>(EMPTY_VALUES);
  const [errors, setErrors] = useState<ContactFormErrors>({});
  const [touched, setTouched] = useState<Partial<Record<keyof ContactFormValues, boolean>>>({});
  const [status, setStatus] = useState<SubmitStatus>('idle');
  const [statusMessage, setStatusMessage] = useState('');
  const pending = useRef(false);
  const honeypot = useRef('');

  const setValue = useCallback(
    (field: keyof ContactFormValues, value: string) => {
      setValues((current) => ({ ...current, [field]: value }));

      if (touched[field]) {
        setErrors((current) => ({
          ...current,
          [field]: validateField(field, value),
        }));
      }
    },
    [touched],
  );

  const handleBlur = useCallback(
    (field: keyof ContactFormValues) => {
      setTouched((current) => ({ ...current, [field]: true }));

      setErrors((current) => ({
        ...current,
        [field]: validateField(field, values[field]),
      }));
    },
    [values],
  );

  const setHoneypot = useCallback((value: string) => {
    honeypot.current = value;
  }, []);

  const submit = useCallback(async (): Promise<keyof ContactFormValues | null> => {
    if (pending.current) return null;
    const nextErrors = validateForm(values);

    setErrors(nextErrors);

    setTouched({
      name: true,
      email: true,
      subject: true,
      message: true,
    });

    const firstInvalid = (Object.keys(nextErrors) as (keyof ContactFormValues)[])[0];

    if (firstInvalid) {
      setStatus('idle');
      return firstInvalid;
    }

    // Honeypot spam protection
    if (honeypot.current.trim().length > 0) {
      setStatus('error');
      setStatusMessage('Please reload the page or email me directly.');
      return null;
    }

    pending.current = true;
    setStatus('submitting');
    setStatusMessage('');

    try {
      const response = await fetch(ENDPOINT, {
        signal: AbortSignal.timeout(15000),
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify(values),
      });

      const result = await response.json().catch(() => null);

      if (response.status === 504) throw new DOMException('Timed out', 'TimeoutError');
      if (!response.ok || result?.success !== true) {
        throw new Error(result?.error || `Request failed with status ${response.status}`);
      }

      setStatus('success');
      setStatusMessage('Thanks, your message has been sent. I will reply as soon as I can.');

      setValues(EMPTY_VALUES);
      setTouched({});
    } catch (error) {
      setStatus('error');
      setStatusMessage(
        error instanceof DOMException && error.name === 'TimeoutError'
          ? 'Sending timed out. Delivery is unconfirmed. You can email leomubarak11@gmail.com directly.'
          : 'Unable to confirm sending. Please retry or email leomubarak11@gmail.com directly.',
      );
    } finally {
      pending.current = false;
    }
    return null;
  }, [values]);

  const reset = useCallback(() => {
    setValues(EMPTY_VALUES);
    setErrors({});
    setTouched({});
    setStatus('idle');
    setStatusMessage('');
  }, []);

  return {
    values,
    errors,
    status,
    statusMessage,
    setValue,
    handleBlur,
    setHoneypot,
    submit,
    reset,
  };
}
