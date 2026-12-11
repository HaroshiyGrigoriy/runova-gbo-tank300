import { useRef, useState } from 'react';
import { getApplicationEndpoint, sendApp, UNAVAILABLE_MESSAGE, validateApplication } from '../services/appService';

export default function useApplicationForm(source) {
  const [form, setForm] = useState({ name: '', city: '', phone: '', comment: '' });
  const [touched, setTouched] = useState({});
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const inFlight = useRef(false);
  const errors = validateApplication(form);
  const available = Boolean(getApplicationEndpoint());
  const handleChange = e => {
    const { name, value } = e.target;
    setForm(f => ({ ...f, [name]: value }));
    setSubmitError('');
  };
  const handleBlur = e => setTouched(t => ({ ...t, [e.target.name]: true }));
  const handleSubmit = async e => {
    e.preventDefault();
    if (inFlight.current || sent) return;
    setTouched({ name: true, city: true, phone: true, comment: true });
    if (Object.keys(validateApplication(form)).length) return;
    if (!available) { setSubmitError(UNAVAILABLE_MESSAGE); return; }
    inFlight.current = true;
    setSending(true);
    setSubmitError('');
    try {
      await sendApp({ ...form, source });
      setSent(true);
      setForm({ name: '', city: '', phone: '', comment: '' });
      setTouched({});
    } catch (error) {
      setSubmitError(error.message);
    } finally {
      inFlight.current = false;
      setSending(false);
    }
  };
  return {
    form, touched, errors, sending, sent, setSent, handleChange, handleBlur, handleSubmit,
    canSubmit: available && !sending && !sent && Object.keys(errors).length === 0,
    message: available ? submitError : UNAVAILABLE_MESSAGE,
  };
}
