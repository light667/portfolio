import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Send, CheckCircle, AlertCircle, Loader2 } from 'lucide-react';
import Heading from './ui/Heading';
import { PROFILE } from '../data/portfolio';

const FORMSPREE_URL = 'https://formspree.io/f/xgoppyvo';
const EMPTY = { name: '', email: '', type: '', message: '' };

const Contact = () => {
  const { t } = useTranslation();
  const [formData, setFormData] = useState(EMPTY);
  const [status, setStatus] = useState('idle');

  const handleChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.name || !formData.email || !formData.message) return;
    setStatus('sending');
    try {
      const response = await fetch(FORMSPREE_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify(formData),
      });
      if (response.ok) {
        setStatus('success');
        setFormData(EMPTY);
      } else {
        setStatus('error');
      }
    } catch (error) {
      console.error('Form error:', error);
      setStatus('error');
    }
    setTimeout(() => setStatus('idle'), 6000);
  };

  const channels = [
    { label: 'WhatsApp', value: PROFILE.phone, href: PROFILE.whatsapp },
    { label: 'LinkedIn', value: 'Kokou Light Djossou', href: PROFILE.linkedin },
    { label: 'GitHub', value: 'light667', href: PROFILE.github },
  ];

  return (
    <section id="contact" className="-mt-px bg-paper">
      <div className="section rounded-t-[32px] bg-sky text-ink md:rounded-t-[48px]">
        <div className="wrap grid gap-14 lg:grid-cols-12 lg:gap-10">
          <div className="lg:col-span-6">
            <Heading className="text-white">{t('contact.heading')}</Heading>
            <p className="mt-6 max-w-[28rem] text-[19px] font-medium leading-snug">{t('contact.intro')}</p>
            <a href={`mailto:${PROFILE.email}`} className="link mt-10 break-all text-[20px] sm:text-[24px]">
              {PROFILE.email}
            </a>
            <dl className="mt-8 space-y-2">
              {channels.map((c) => (
                <div key={c.label} className="flex gap-4">
                  <dt className="w-24">{c.label}</dt>
                  <dd>
                    <a href={c.href} target="_blank" rel="noreferrer" className="link">{c.value}</a>
                  </dd>
                </div>
              ))}
            </dl>
          </div>
          <div className="lg:col-span-6">
            <form
              onSubmit={handleSubmit}
              className="space-y-5 rounded-card bg-white p-6 sm:p-8"
            >
              <div className="grid gap-5 sm:grid-cols-2">
                <div>
                  <label htmlFor="c-name" className="mb-2 block text-[15px] font-medium">{t('contact.name')}</label>
                  <input id="c-name" type="text" name="name" autoComplete="name" value={formData.name} onChange={handleChange} required placeholder={t('contact.name_ph')} className="field" />
                </div>
                <div>
                  <label htmlFor="c-email" className="mb-2 block text-[15px] font-medium">{t('contact.email')}</label>
                  <input id="c-email" type="email" name="email" autoComplete="email" value={formData.email} onChange={handleChange} required placeholder={t('contact.email_ph')} className="field" />
                </div>
              </div>
              <div>
                <label htmlFor="c-type" className="mb-2 block text-[15px] font-medium">{t('contact.type')}</label>
                <select id="c-type" name="type" value={formData.type} onChange={handleChange} className="field cursor-pointer">
                  <option value="">{t('contact.type_select')}</option>
                  <option value="opportunity">{t('contact.type_job')}</option>
                  <option value="collaboration">{t('contact.type_collab')}</option>
                  <option value="other">{t('contact.type_other')}</option>
                </select>
              </div>
              <div>
                <label htmlFor="c-message" className="mb-2 block text-[15px] font-medium">{t('contact.message')}</label>
                <textarea id="c-message" rows="5" name="message" value={formData.message} onChange={handleChange} required placeholder={t('contact.message_ph')} className="field resize-none" />
              </div>

              <button type="submit" disabled={status === 'sending'} className="btn-ink w-full disabled:cursor-not-allowed disabled:opacity-70">
                {status === 'sending' ? (
                  <>
                    {t('contact.sending')}
                    <Loader2 size={18} className="animate-spin" />
                  </>
                ) : (
                  <>
                    {t('contact.send')}
                    <Send size={18} />
                  </>
                )}
              </button>

              <div aria-live="polite">
                {status === 'success' && (
                  <p className="flex items-center gap-3 rounded-[10px] bg-[#E4F4EA] p-4 text-[15px] text-[#14603A]">
                    <CheckCircle size={20} className="shrink-0" />
                    {t('contact.success')}
                  </p>
                )}
                {status === 'error' && (
                  <p className="flex items-center gap-3 rounded-[10px] bg-[#FBE9E9] p-4 text-[15px] text-[#A32020]">
                    <AlertCircle size={20} className="shrink-0" />
                    {t('contact.error')}
                  </p>
                )}
              </div>
            </form>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Contact;
