import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { InquiryCategory, InquirySourcePage, ProjectInquiry } from '../types';
import { useLanguage } from '../lib/i18n';
import { Check, Copy, Mail, Send, AlertCircle, RotateCcw, ChevronDown, X } from 'lucide-react';

export interface ProjectInquiryPayload {
  category: InquiryCategory;
  name: string;
  email: string;
  phone?: string;
  timeline?: string;
  budget?: string;
  message: string;
  sourcePage: InquirySourcePage;
}

interface ProjectInquirySectionProps {
  defaultCategory: InquiryCategory;
  sourcePage: InquirySourcePage;
  contactEmail?: string;
  embedded?: boolean;
  onSubmitInquiry: (input: ProjectInquiryPayload) => Promise<ProjectInquiry>;
}

const EMAIL_RE = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;

export const ProjectInquirySection: React.FC<ProjectInquirySectionProps> = ({
  defaultCategory,
  sourcePage,
  contactEmail,
  embedded = false,
  onSubmitInquiry,
}) => {
  const { t } = useLanguage();
  const [category, setCategory] = useState<InquiryCategory>(defaultCategory);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [timeline, setTimeline] = useState('');
  const [budget, setBudget] = useState('');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [copied, setCopied] = useState(false);
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    setCategory(defaultCategory);
    setSubmitted(false);
    setError('');
  }, [defaultCategory]);

  const copy = t.inquiry.categories[category];

  const handleCopyEmail = () => {
    if (!contactEmail) return;
    navigator.clipboard.writeText(contactEmail);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    const trimmedName = name.trim();
    const trimmedEmail = email.trim();
    const trimmedMessage = message.trim();

    if (
      !trimmedName ||
      trimmedName.length > 80 ||
      !EMAIL_RE.test(trimmedEmail) ||
      trimmedEmail.length > 150 ||
      !trimmedMessage ||
      trimmedMessage.length > 2000
    ) {
      setError(t.inquiry.requiredError);
      return;
    }

    setSubmitting(true);
    try {
      await onSubmitInquiry({
        category,
        name: trimmedName,
        email: trimmedEmail,
        phone: phone.trim().slice(0, 60) || undefined,
        timeline: timeline.trim().slice(0, 80) || undefined,
        budget: budget.trim().slice(0, 80) || undefined,
        message: trimmedMessage,
        sourcePage,
      });
      setSubmitted(true);
      setName('');
      setEmail('');
      setPhone('');
      setTimeline('');
      setBudget('');
      setMessage('');
    } catch {
      setError(t.inquiry.submitError);
    } finally {
      setSubmitting(false);
    }
  };

  const formContent = submitted ? (
    <div className="flex flex-col items-start justify-center border border-[#E5E5E5] bg-white p-8 sm:p-10">
      <div className="flex h-10 w-10 items-center justify-center rounded-full border border-[#111111] bg-[#111111] text-white">
        <Check className="h-5 w-5" />
      </div>
      <h4 className="mt-5 text-lg font-bold tracking-tight text-[#111111]">
        {t.inquiry.successTitle}
      </h4>
      <p className="mt-2 max-w-md text-xs leading-relaxed text-[#52525B] sm:text-sm">
        {t.inquiry.successDesc}
      </p>
      <button
        type="button"
        onClick={() => setSubmitted(false)}
        className="mt-6 inline-flex items-center gap-2 border border-[#D4D4D8] bg-white px-4 py-2 text-xs font-medium text-[#111111] hover:border-[#111111] transition-colors"
      >
        <RotateCcw className="h-3.5 w-3.5" />
        <span>{t.inquiry.sendAnother}</span>
      </button>
    </div>
  ) : (
    <form onSubmit={handleSubmit} className="space-y-4">
      {error && (
        <div className="flex items-start gap-2.5 border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-700">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-600" />
          <span>{error}</span>
        </div>
      )}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label className="block text-[11px] font-medium text-[#52525B]">
            {t.inquiry.nameLabel} <span className="text-[#111111]">*</span>
          </label>
          <input
            type="text"
            required
            maxLength={80}
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder={t.inquiry.namePlaceholder}
            className="mt-1.5 w-full rounded-xs border border-[#D4D4D8] bg-white px-3.5 py-2.5 text-sm text-[#111111] placeholder-[#A1A1AA] focus:border-[#111111] focus:outline-none"
          />
        </div>

        <div>
          <label className="block text-[11px] font-medium text-[#52525B]">
            {t.inquiry.emailLabel} <span className="text-[#111111]">*</span>
          </label>
          <input
            type="email"
            required
            maxLength={150}
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder={t.inquiry.emailPlaceholder}
            className="mt-1.5 w-full rounded-xs border border-[#D4D4D8] bg-white px-3.5 py-2.5 text-sm text-[#111111] placeholder-[#A1A1AA] focus:border-[#111111] focus:outline-none"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div>
          <label className="block text-[11px] font-medium text-[#52525B]">
            {t.inquiry.phoneLabel}
          </label>
          <input
            type="text"
            maxLength={60}
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder={t.inquiry.phonePlaceholder}
            className="mt-1.5 w-full rounded-xs border border-[#D4D4D8] bg-white px-3.5 py-2.5 text-xs text-[#111111] placeholder-[#A1A1AA] focus:border-[#111111] focus:outline-none"
          />
        </div>

        <div>
          <label className="block text-[11px] font-medium text-[#52525B]">
            {t.inquiry.timelineLabel}
          </label>
          <input
            type="text"
            maxLength={80}
            value={timeline}
            onChange={(e) => setTimeline(e.target.value)}
            placeholder={t.inquiry.timelinePlaceholder}
            className="mt-1.5 w-full rounded-xs border border-[#D4D4D8] bg-white px-3.5 py-2.5 text-xs text-[#111111] placeholder-[#A1A1AA] focus:border-[#111111] focus:outline-none"
          />
        </div>

        <div>
          <label className="block text-[11px] font-medium text-[#52525B]">
            {t.inquiry.budgetLabel}
          </label>
          <input
            type="text"
            maxLength={80}
            value={budget}
            onChange={(e) => setBudget(e.target.value)}
            placeholder={t.inquiry.budgetPlaceholder}
            className="mt-1.5 w-full rounded-xs border border-[#D4D4D8] bg-white px-3.5 py-2.5 text-xs text-[#111111] placeholder-[#A1A1AA] focus:border-[#111111] focus:outline-none"
          />
        </div>
      </div>

      <div>
        <div className="flex items-center justify-between">
          <label className="block text-[11px] font-medium text-[#52525B]">
            {t.inquiry.messageLabel} <span className="text-[#111111]">*</span>
          </label>
          <span className="text-[11px] text-[#71717A] tabular-nums">
            {message.length} / 2000
          </span>
        </div>
        <textarea
          rows={embedded ? 4 : 5}
          required
          maxLength={2000}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder={copy.messagePlaceholder}
          className="mt-1.5 w-full rounded-xs border border-[#D4D4D8] bg-white p-3.5 text-sm leading-relaxed text-[#111111] placeholder-[#A1A1AA] focus:border-[#111111] focus:outline-none"
        />
      </div>

      <div className="flex flex-col gap-3 pt-1 sm:flex-row sm:items-center sm:justify-between">
        <span className="text-xs text-[#71717A]">{t.inquiry.replyNotice}</span>
        <button
          type="submit"
          disabled={submitting}
          className="inline-flex items-center justify-center gap-2 border border-[#111111] bg-[#111111] px-6 py-3 text-xs font-semibold text-white transition-all hover:bg-[#27272A] disabled:opacity-60 whitespace-nowrap shrink-0"
        >
          <Send className="h-3.5 w-3.5" />
          <span>{submitting ? t.inquiry.submitting : copy.submitLabel}</span>
        </button>
      </div>
    </form>
  );

  if (embedded) {
    return (
      <div className="pt-6 border-t border-[#E5E5E5]">
        <div className="mb-5">
          <div className="text-xs font-medium tracking-wider text-[#666666]">{copy.tag}</div>
          <h4 className="mt-1 text-lg font-bold tracking-tight text-[#111111]">{copy.heading}</h4>
          <p className="mt-1.5 text-xs leading-relaxed text-[#52525B]">{copy.desc}</p>
        </div>
        {formContent}
      </div>
    );
  }

  return (
    <section className="mt-24 border-t border-[#E5E5E5] pt-16">
      <div className="border border-[#E5E5E5] bg-[#FAFAFA] p-8 sm:p-12">
        <div className="flex flex-col justify-between gap-8 lg:flex-row lg:items-end">
          <div>
            <div className="text-xs font-medium tracking-wider text-[#666666]">{copy.tag}</div>
            <h2 className="mt-2.5 text-2xl font-bold tracking-tight text-[#111111] sm:text-3xl text-balance">
              {copy.heading}
            </h2>
            <p className="mt-3 max-w-xl text-sm leading-relaxed text-[#52525B]">{copy.desc}</p>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row sm:items-center shrink-0">
            {contactEmail && (
              <div className="flex items-center justify-between border border-[#E4E4E7] bg-white px-4 py-3 text-xs text-[#111111] sm:min-w-[260px]">
                <span className="flex items-center gap-2 font-medium truncate">
                  <Mail className="h-4 w-4 shrink-0 text-[#71717A]" />
                  <span className="truncate">{contactEmail}</span>
                </span>
                <button
                  type="button"
                  onClick={handleCopyEmail}
                  className="ml-4 flex shrink-0 items-center gap-1 text-[11px] font-medium text-[#52525B] hover:text-[#111111] transition-colors whitespace-nowrap"
                >
                  {copied ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-emerald-700" />
                      <span className="text-emerald-700">{t.aboutView.copied}</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" />
                      <span>{t.aboutView.copy}</span>
                    </>
                  )}
                </button>
              </div>
            )}

            <button
              type="button"
              onClick={() => setIsOpen((prev) => !prev)}
              className="inline-flex items-center justify-center gap-2 border border-[#111111] bg-[#111111] px-6 py-3 text-xs font-semibold text-white transition-all hover:bg-[#27272A] whitespace-nowrap shrink-0"
            >
              <span>{isOpen ? t.inquiry.closeSelector : t.inquiry.selectorBtn}</span>
              {isOpen ? (
                <X className="h-3.5 w-3.5" />
              ) : (
                <ChevronDown className="h-3.5 w-3.5" />
              )}
            </button>
          </div>
        </div>

        <AnimatePresence>
          {isOpen && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
              className="overflow-hidden"
            >
              <div className="mt-8 border-t border-[#E5E5E5] pt-8">
                <div className="mb-5 text-xs font-medium text-[#52525B]">{copy.shortDesc}</div>
                {formContent}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </section>
  );
};
