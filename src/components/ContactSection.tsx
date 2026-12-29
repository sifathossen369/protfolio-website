import { useState, type FormEvent } from 'react';
import {
  ArrowUp,
  ArrowUpRight,
  Check,
  Copy,
  Download,
  FileText,
  Mail,
  MessageSquare,
  Send,
  Share2,
} from 'lucide-react';
import type { ProfileData, SectionId } from '../data/portfolioData';
import {
  formatMailtoHref,
  validateContactInquiry,
  type ContactInquiryInput,
} from '../utils/portfolioLogic';
import { buildWhatsAppUrl } from '../utils/chatAssistant';
import { MagneticButton } from './MagneticButton';
import { ScrollRevealCopy, ScrollRevealHeading } from './ScrollRevealText';

interface ContactSectionProps {
  profile: ProfileData;
  onNavigate: (id: SectionId) => void;
  onDownloadVCard: () => void;
  onDownloadSummary: () => void;
  onOpenChat: () => void;
}

const SCOPES = [
  'RAG & LangGraph Systems',
  'Machine Learning / Deep Learning',
  'Data Science & Analytics',
  'AI Workflow Automation',
];

type DeliveryStatus = 'idle' | 'submitting' | 'delivered' | 'handoff';

export function ContactSection({
  profile,
  onNavigate,
  onDownloadVCard,
  onDownloadSummary,
  onOpenChat,
}: ContactSectionProps) {
  const [copiedEmail, setCopiedEmail] = useState(false);
  const [copiedPhone, setCopiedPhone] = useState(false);
  const [copiedSummary, setCopiedSummary] = useState(false);
  const [copiedShareLink, setCopiedShareLink] = useState(false);

  const [formState, setFormState] = useState<ContactInquiryInput>({
    name: '',
    email: '',
    scope: SCOPES[0],
    message: '',
  });
  const [errors, setErrors] = useState<
    Partial<Record<keyof ContactInquiryInput, string>>
  >({});
  const [submittedInquiry, setSubmittedInquiry] =
    useState<ContactInquiryInput | null>(null);
  const [deliveryStatus, setDeliveryStatus] = useState<DeliveryStatus>('idle');

  const copyText = async (text: string, onDone: () => void) => {
    try {
      await navigator.clipboard.writeText(text);
      onDone();
    } catch {
      const textarea = document.createElement('textarea');
      textarea.value = text;
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      try {
        document.execCommand('copy');
        onDone();
      } finally {
        document.body.removeChild(textarea);
      }
    }
  };

  const handleCopyEmail = () => {
    void copyText(profile.email, () => {
      setCopiedEmail(true);
      window.setTimeout(() => setCopiedEmail(false), 2000);
    });
  };

  const handleCopyPhone = () => {
    void copyText(profile.phone, () => {
      setCopiedPhone(true);
      window.setTimeout(() => setCopiedPhone(false), 2000);
    });
  };

  const handleSharePortfolio = async () => {
    const shareUrl = window.location.origin + window.location.pathname;
    if (navigator.share) {
      try {
        await navigator.share({
          title: `${profile.name} — AI & ML Engineer Portfolio`,
          text: `${profile.role} · Python, ML, RAG & LangGraph`,
          url: shareUrl,
        });
        return;
      } catch {
        // Fallback to clipboard copy if dismissed
      }
    }
    void copyText(shareUrl, () => {
      setCopiedShareLink(true);
      window.setTimeout(() => setCopiedShareLink(false), 2200);
    });
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const validation = validateContactInquiry(formState);
    if (!validation.valid) {
      setErrors(validation.errors);
      return;
    }

    setErrors({});
    setDeliveryStatus('submitting');
    const cleanInquiry: ContactInquiryInput = {
      name: formState.name.trim(),
      email: formState.email.trim(),
      scope: formState.scope,
      message: formState.message.trim(),
    };

    try {
      const controller = new AbortController();
      const timeoutId = window.setTimeout(() => controller.abort(), 5500);

      const response = await fetch(
        `https://formsubmit.co/ajax/${encodeURIComponent(profile.email)}`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Accept: 'application/json',
          },
          signal: controller.signal,
          body: JSON.stringify({
            name: cleanInquiry.name,
            email: cleanInquiry.email,
            scope: cleanInquiry.scope,
            message: cleanInquiry.message,
            _subject: `[Portfolio Inquiry] ${cleanInquiry.scope} — ${cleanInquiry.name}`,
          }),
        }
      );

      window.clearTimeout(timeoutId);
      setSubmittedInquiry(cleanInquiry);
      setDeliveryStatus(response.ok ? 'delivered' : 'handoff');
    } catch {
      setSubmittedInquiry(cleanInquiry);
      setDeliveryStatus('handoff');
    }
  };

  const handleCopyBrief = () => {
    if (!submittedInquiry) return;
    const text = [
      `To: ${profile.email}`,
      `From: ${submittedInquiry.name} <${submittedInquiry.email}>`,
      `Scope: ${submittedInquiry.scope}`,
      '',
      submittedInquiry.message,
    ].join('\n');

    void copyText(text, () => {
      setCopiedSummary(true);
      window.setTimeout(() => setCopiedSummary(false), 2200);
    });
  };

  const submittedWhatsAppHref = submittedInquiry
    ? buildWhatsAppUrl(
        profile.phone,
        `Hi ${profile.name}, I'm ${submittedInquiry.name} (${submittedInquiry.email}).\nScope: ${submittedInquiry.scope}\n\n${submittedInquiry.message}`
      )
    : buildWhatsAppUrl(
        profile.phone,
        `Hi ${profile.name}, I visited your portfolio and would like to connect.`
      );

  return (
    <section
      id="contact"
      aria-labelledby="contact-heading"
      className="relative scroll-mt-16 border-t border-[#F4F0E8]/[0.08] bg-[#070709] pt-20 sm:pt-28"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-72"
        style={{
          background:
            'radial-gradient(ellipse 55% 60% at 50% 0%, rgba(214, 158, 82, 0.08) 0%, rgba(7, 7, 9, 0) 100%)',
        }}
      />

      <div className="relative mx-auto max-w-[1360px] px-5 sm:px-8 lg:px-12">
        <div className="space-y-4">
          <p className="font-mono text-xs tracking-[0.14em] text-[#D69E52]">
            05 · INITIATE COLLABORATION
          </p>
          <ScrollRevealHeading
            id="contact-heading"
            text="Let's build intelligent systems together."
            highlightWords={['intelligent']}
            className="max-w-4xl font-display text-[clamp(2.2rem,5vw,4.4rem)] font-extrabold leading-[1.0] tracking-[-0.035em] text-[#F4F0E8]"
          />
        </div>

        <div className="mt-12 grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Left: Direct Channels & Digital Export Card */}
          <div className="flex flex-col justify-between gap-6 lg:col-span-5">
            <div className="bento-card rounded-2xl p-6 space-y-5">
              <ScrollRevealCopy>
                <p className="text-sm leading-relaxed text-[#A29D95]">
                  Connect directly over email or WhatsApp, or export my digital contact
                  card and technical resume brief in one click.
                </p>
              </ScrollRevealCopy>

              <div className="divide-y divide-[#F4F0E8]/[0.08] border-y border-[#F4F0E8]/[0.08]">
                <div className="flex flex-wrap items-center justify-between gap-3 py-4">
                  <div>
                    <p className="font-mono text-[10px] tracking-[0.1em] text-[#D69E52]">
                      WHATSAPP &amp; PHONE
                    </p>
                    <a
                      href={buildWhatsAppUrl(
                        profile.phone,
                        `Hi ${profile.name}, I visited your portfolio and would like to connect.`
                      )}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-1 block font-mono text-sm text-[#F4F0E8] hover:text-[#D69E52]"
                    >
                      {profile.phone}
                    </a>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={handleCopyPhone}
                      aria-label="Copy phone number"
                      className="inline-flex items-center gap-1 rounded-lg border border-[#F4F0E8]/15 px-2.5 py-1.5 text-xs text-[#F4F0E8] hover:border-[#D69E52]"
                    >
                      {copiedPhone ? (
                        <Check className="h-3.5 w-3.5 text-[#D69E52]" aria-hidden="true" />
                      ) : (
                        <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                      )}
                      <span>{copiedPhone ? 'Copied' : 'Copy'}</span>
                    </button>
                    <button
                      type="button"
                      onClick={onOpenChat}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-[#D69E52]/55 bg-[#D69E52]/12 px-3 py-1.5 text-xs font-semibold text-[#F4F0E8] hover:bg-[#D69E52] hover:text-[#070709]"
                    >
                      <MessageSquare className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Chat</span>
                    </button>
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 py-4">
                  <div className="min-w-0">
                    <p className="font-mono text-[10px] tracking-[0.1em] text-[#6E6A64]">
                      DIRECT EMAIL
                    </p>
                    <a
                      href={`mailto:${profile.email}`}
                      className="mt-1 block truncate font-mono text-sm text-[#F4F0E8] hover:text-[#D69E52]"
                    >
                      {profile.email}
                    </a>
                  </div>
                  <button
                    type="button"
                    onClick={handleCopyEmail}
                    aria-label="Copy email address"
                    className="inline-flex items-center gap-1 rounded-lg border border-[#F4F0E8]/15 px-3 py-1.5 text-xs text-[#F4F0E8] hover:border-[#D69E52]"
                  >
                    {copiedEmail ? (
                      <Check className="h-3.5 w-3.5 text-[#D69E52]" aria-hidden="true" />
                    ) : (
                      <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                    )}
                    <span>{copiedEmail ? 'Copied' : 'Copy'}</span>
                  </button>
                </div>

                <a
                  href={profile.githubUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group flex items-center justify-between py-4"
                >
                  <div>
                    <p className="font-mono text-[10px] tracking-[0.1em] text-[#6E6A64]">
                      GITHUB
                    </p>
                    <p className="mt-1 font-mono text-sm text-[#F4F0E8] group-hover:text-[#D69E52]">
                      {profile.githubHandle}
                    </p>
                  </div>
                  <ArrowUpRight className="h-4 w-4 text-[#A29D95] group-hover:text-[#D69E52]" aria-hidden="true" />
                </a>

                <a
                  href={profile.linkedinUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group flex items-center justify-between py-4"
                >
                  <div>
                    <p className="font-mono text-[10px] tracking-[0.1em] text-[#6E6A64]">
                      LINKEDIN
                    </p>
                    <p className="mt-1 font-mono text-sm text-[#F4F0E8] group-hover:text-[#D69E52]">
                      {profile.linkedinHandle}
                    </p>
                  </div>
                  <ArrowUpRight className="h-4 w-4 text-[#A29D95] group-hover:text-[#D69E52]" aria-hidden="true" />
                </a>
              </div>

              {/* Export & Share Bento Bar */}
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                <button
                  type="button"
                  onClick={onDownloadVCard}
                  className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-[#F4F0E8]/15 bg-[#070709] px-3 py-2.5 font-mono text-[11px] text-[#F4F0E8] transition-colors hover:border-[#D69E52] hover:text-[#D69E52]"
                >
                  <Download className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>vCard (.vcf)</span>
                </button>

                <button
                  type="button"
                  onClick={onDownloadSummary}
                  className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-[#F4F0E8]/15 bg-[#070709] px-3 py-2.5 font-mono text-[11px] text-[#F4F0E8] transition-colors hover:border-[#D69E52] hover:text-[#D69E52]"
                >
                  <FileText className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Summary (.txt)</span>
                </button>

                <button
                  type="button"
                  onClick={handleSharePortfolio}
                  className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-[#F4F0E8]/15 bg-[#070709] px-3 py-2.5 font-mono text-[11px] text-[#F4F0E8] transition-colors hover:border-[#D69E52] hover:text-[#D69E52]"
                >
                  {copiedShareLink ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-[#D69E52]" aria-hidden="true" />
                      <span>Link Copied</span>
                    </>
                  ) : (
                    <>
                      <Share2 className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Share Card</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>

          {/* Right: Real Direct Inquiry Form + Instant Handoff */}
          <div className="bento-card rounded-2xl p-6 sm:p-8 lg:col-span-7">
            {submittedInquiry ? (
              <div className="space-y-6" data-testid="inquiry-confirmation">
                <div className="space-y-2 border-b border-[#F4F0E8]/10 pb-5">
                  <span
                    className={`inline-block rounded-full px-2.5 py-0.5 font-mono text-[11px] ${
                      deliveryStatus === 'delivered'
                        ? 'bg-emerald-500/15 text-emerald-300'
                        : 'bg-[#D69E52]/15 text-[#D69E52]'
                    }`}
                  >
                    {deliveryStatus === 'delivered'
                      ? `Delivered to ${profile.email}`
                      : 'Inquiry Brief Ready'}
                  </span>
                  <h3 className="font-display text-2xl font-bold text-[#F4F0E8]">
                    {deliveryStatus === 'delivered'
                      ? `Message sent, ${submittedInquiry.name}.`
                      : `Ready to send, ${submittedInquiry.name}.`}
                  </h3>
                  <p className="text-sm leading-relaxed text-[#A29D95]">
                    {deliveryStatus === 'delivered'
                      ? `Your inquiry was dispatched directly to ${profile.name}. You can also ping WhatsApp for a faster reply.`
                      : `Send this validated brief directly to ${profile.name} on WhatsApp (${profile.phone}) or open it in your mail client.`}
                  </p>
                </div>

                <div className="space-y-2.5 rounded-xl border border-[#F4F0E8]/[0.08] bg-[#070709] p-5 font-mono text-xs leading-relaxed text-[#F4F0E8]/90">
                  <p>
                    <span className="text-[#6E6A64]">Scope:</span>{' '}
                    {submittedInquiry.scope}
                  </p>
                  <p>
                    <span className="text-[#6E6A64]">Reply To:</span>{' '}
                    {submittedInquiry.email}
                  </p>
                  <p className="whitespace-pre-wrap border-t border-[#F4F0E8]/[0.07] pt-3 text-[#A29D95]">
                    {submittedInquiry.message}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-3">
                  <MagneticButton
                    href={submittedWhatsAppHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="gap-2 rounded-lg bg-[#D69E52] px-5 py-3 text-xs font-semibold text-[#070709] hover:bg-[#E6B46C]"
                  >
                    <MessageSquare className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Send via WhatsApp</span>
                  </MagneticButton>

                  <MagneticButton
                    href={formatMailtoHref(profile.email, submittedInquiry)}
                    className="gap-2 rounded-lg bg-[#F4F0E8] px-5 py-3 text-xs font-semibold text-[#070709] hover:bg-[#D69E52]"
                  >
                    <Mail className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Open Mail App</span>
                  </MagneticButton>

                  <button
                    type="button"
                    onClick={handleCopyBrief}
                    className="inline-flex items-center gap-2 rounded-lg border border-[#F4F0E8]/20 px-4 py-3 text-xs font-medium text-[#F4F0E8] hover:border-[#D69E52]"
                  >
                    {copiedSummary ? (
                      <>
                        <Check className="h-3.5 w-3.5 text-[#D69E52]" aria-hidden="true" />
                        <span>Copied</span>
                      </>
                    ) : (
                      <>
                        <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Copy Brief</span>
                      </>
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setSubmittedInquiry(null);
                      setDeliveryStatus('idle');
                      setFormState({
                        name: '',
                        email: '',
                        scope: SCOPES[0],
                        message: '',
                      });
                    }}
                    className="ml-auto text-xs text-[#A29D95] hover:text-[#F4F0E8]"
                  >
                    New Message
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} noValidate className="space-y-5">
                <div className="space-y-1">
                  <h3 className="font-display text-xl font-bold text-[#F4F0E8]">
                    Send a Direct Message
                  </h3>
                  <p className="text-xs text-[#A29D95]">
                    Dispatches directly to {profile.email} with instant WhatsApp backup.
                  </p>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="contact-name"
                      className="block font-mono text-[11px] tracking-[0.08em] text-[#A29D95]"
                    >
                      YOUR NAME
                    </label>
                    <input
                      id="contact-name"
                      name="name"
                      type="text"
                      autoComplete="name"
                      value={formState.name}
                      onChange={(e) => {
                        setFormState({ ...formState, name: e.target.value });
                        if (errors.name) setErrors({ ...errors, name: undefined });
                      }}
                      placeholder="Alex Rivera"
                      aria-invalid={Boolean(errors.name)}
                      className="mt-2 w-full rounded-lg border border-[#F4F0E8]/15 bg-[#070709] px-4 py-2.5 text-sm text-[#F4F0E8] placeholder:text-[#6E6A64] focus:border-[#D69E52] focus:outline-none"
                    />
                    {errors.name && (
                      <p role="alert" className="mt-1.5 text-xs text-rose-300">
                        {errors.name}
                      </p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="contact-email"
                      className="block font-mono text-[11px] tracking-[0.08em] text-[#A29D95]"
                    >
                      EMAIL ADDRESS
                    </label>
                    <input
                      id="contact-email"
                      name="email"
                      type="email"
                      autoComplete="email"
                      value={formState.email}
                      onChange={(e) => {
                        setFormState({ ...formState, email: e.target.value });
                        if (errors.email) setErrors({ ...errors, email: undefined });
                      }}
                      placeholder="alex@company.com"
                      aria-invalid={Boolean(errors.email)}
                      className="mt-2 w-full rounded-lg border border-[#F4F0E8]/15 bg-[#070709] px-4 py-2.5 text-sm text-[#F4F0E8] placeholder:text-[#6E6A64] focus:border-[#D69E52] focus:outline-none"
                    />
                    {errors.email && (
                      <p role="alert" className="mt-1.5 text-xs text-rose-300">
                        {errors.email}
                      </p>
                    )}
                  </div>
                </div>

                <div>
                  <span className="block font-mono text-[11px] tracking-[0.08em] text-[#A29D95]">
                    COLLABORATION SCOPE
                  </span>
                  <div
                    role="group"
                    aria-label="Collaboration scope"
                    className="mt-2 flex flex-wrap gap-2"
                  >
                    {SCOPES.map((scope) => {
                      const active = formState.scope === scope;
                      return (
                        <button
                          key={scope}
                          type="button"
                          aria-pressed={active}
                          onClick={() => setFormState({ ...formState, scope })}
                          className={`rounded-lg border px-3 py-1.5 text-xs font-medium whitespace-nowrap transition-colors ${
                            active
                              ? 'border-[#D69E52] bg-[#D69E52]/15 text-[#F4F0E8]'
                              : 'border-[#F4F0E8]/12 bg-[#070709] text-[#A29D95] hover:border-[#F4F0E8]/30 hover:text-[#F4F0E8]'
                          }`}
                        >
                          {scope}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="contact-message"
                    className="block font-mono text-[11px] tracking-[0.08em] text-[#A29D95]"
                  >
                    PROJECT BRIEF
                  </label>
                  <textarea
                    id="contact-message"
                    name="message"
                    rows={4}
                    value={formState.message}
                    onChange={(e) => {
                      setFormState({ ...formState, message: e.target.value });
                      if (errors.message) setErrors({ ...errors, message: undefined });
                    }}
                    placeholder="Share a short outline of your AI workflow, ML dataset, RAG pipeline, or timeline..."
                    aria-invalid={Boolean(errors.message)}
                    className="mt-2 w-full rounded-lg border border-[#F4F0E8]/15 bg-[#070709] px-4 py-2.5 text-sm text-[#F4F0E8] placeholder:text-[#6E6A64] focus:border-[#D69E52] focus:outline-none"
                  />
                  {errors.message && (
                    <p role="alert" className="mt-1.5 text-xs text-rose-300">
                      {errors.message}
                    </p>
                  )}
                </div>

                <div className="flex flex-wrap items-center justify-between gap-4 pt-1">
                  <button
                    type="submit"
                    disabled={deliveryStatus === 'submitting'}
                    className="inline-flex items-center gap-2 rounded-lg bg-[#F4F0E8] px-6 py-3 text-xs font-semibold tracking-[0.04em] text-[#070709] transition-colors hover:bg-[#D69E52] disabled:opacity-60"
                  >
                    <span>
                      {deliveryStatus === 'submitting' ? 'Sending...' : 'Send Message'}
                    </span>
                    <Send className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>

                  <span className="font-mono text-[11px] text-[#6E6A64]">
                    Direct to {profile.email}
                  </span>
                </div>
              </form>
            )}
          </div>
        </div>

        {/* Clean Responsive Footer (bottom padded on mobile to avoid floating WhatsApp overlap) */}
        <footer className="mt-20 flex flex-col items-start justify-between gap-4 border-t border-[#F4F0E8]/[0.08] py-8 pb-24 text-xs text-[#6E6A64] sm:flex-row sm:items-center sm:pb-10 sm:pr-44">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 font-mono">
            <span className="text-[#F4F0E8]">{profile.name}</span>
            <span aria-hidden="true">·</span>
            <span>© {new Date().getFullYear()}</span>
            <span aria-hidden="true">·</span>
            <span>{profile.email}</span>
          </div>

          <button
            type="button"
            onClick={() => onNavigate('home')}
            className="inline-flex items-center gap-1.5 font-mono text-xs text-[#A29D95] whitespace-nowrap transition-colors hover:text-[#D69E52]"
          >
            <span>Back to top</span>
            <ArrowUp className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </footer>
      </div>
    </section>
  );
}
