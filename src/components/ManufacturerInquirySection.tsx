import { useState, type FormEvent } from 'react';
import { Check, CheckCircle2, Mail, MapPin, Phone, Smartphone } from 'lucide-react';

interface ContactFormState {
  name: string;
  email: string;
  company: string;
  message: string;
}

const INITIAL_FORM: ContactFormState = {
  name: '',
  email: '',
  company: '',
  message: '',
};

export default function ManufacturerInquirySection() {
  const [form, setForm] = useState<ContactFormState>(INITIAL_FORM);
  const [error, setError] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState<boolean>(false);

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const trimmedName = form.name.trim();
    const trimmedEmail = form.email.trim();
    const trimmedMessage = form.message.trim();

    if (!trimmedName) {
      setError('Please enter your name.');
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(trimmedEmail)) {
      setError('Please enter a valid email address.');
      return;
    }

    if (!trimmedMessage) {
      setError('Please enter a message.');
      return;
    }

    setError(null);
    setSubmitted(true);
  };

  return (
    <section
      id="contact"
      aria-labelledby="contact-heading"
      className="scroll-mt-16 bg-[#EFF6F8] py-20 sm:py-24"
    >
      <div className="mx-auto max-w-[1280px] px-6 sm:px-10">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:gap-16 items-start">
          {/* Left Column: Get In Touch Form */}
          <div className="lg:col-span-7">
            <p className="text-xs font-semibold text-[#0B8F81] mb-3">
              Licensing &amp; Manufacturer Inquiries
            </p>
            <h2
              id="contact-heading"
              className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#162768] text-balance mb-6"
            >
              Get In Touch
            </h2>

            {submitted ? (
              <div className="rounded-xl border border-[#D8E4EE] bg-white p-8 sm:p-10">
                <div className="mb-4 inline-flex h-10 w-10 items-center justify-center rounded-full bg-[#0FB5A3]/15 text-[#0B8F81]">
                  <Check className="h-5 w-5" aria-hidden="true" />
                </div>
                <h3 className="font-display text-xl font-bold text-[#162768] mb-2">
                  Inquiry Received
                </h3>
                <p className="text-sm leading-relaxed text-[#475C78] mb-6">
                  Thank you, <span className="font-medium text-[#162768]">{form.name}</span>
                  {form.company.trim() ? (
                    <>
                      {' '}
                      from <span className="font-medium text-[#162768]">{form.company.trim()}</span>
                    </>
                  ) : null}
                  . Your licensing inquiry has been prepared for{' '}
                  <span className="font-medium text-[#162768]">{form.email}</span>. You can also reach us directly at{' '}
                  <a
                    href="mailto:david@mdi-plus.com"
                    className="font-medium text-[#0B8F81] hover:underline"
                  >
                    david@mdi-plus.com
                  </a>
                  .
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setForm(INITIAL_FORM);
                    setSubmitted(false);
                  }}
                  className="px-4 py-2 text-xs font-medium text-[#162768] border border-[#D8E4EE] rounded-lg hover:bg-[#EFF6F8] transition-colors cursor-pointer whitespace-nowrap"
                >
                  Send Another Message
                </button>
              </div>
            ) : (
              <form
                onSubmit={handleSubmit}
                noValidate
                className="rounded-xl border border-[#D8E4EE] bg-white p-6 sm:p-8 space-y-5"
              >
                <div>
                  <label
                    htmlFor="contact-name"
                    className="block text-xs font-medium text-[#162768] mb-1.5"
                  >
                    Your Name <span className="text-red-500" aria-hidden="true">*</span>
                  </label>
                  <input
                    id="contact-name"
                    type="text"
                    required
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    placeholder="Enter your full name"
                    className="w-full rounded-lg border border-[#D8E4EE] px-3.5 py-2.5 text-sm text-[#162768] placeholder:text-[#475C78]/60 focus:border-[#0FB5A3] focus:outline-none"
                  />
                </div>

                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="contact-email"
                      className="block text-xs font-medium text-[#162768] mb-1.5"
                    >
                      Email Address <span className="text-red-500" aria-hidden="true">*</span>
                    </label>
                    <input
                      id="contact-email"
                      type="email"
                      required
                      value={form.email}
                      onChange={(e) => setForm({ ...form, email: e.target.value })}
                      placeholder="name@company.com"
                      className="w-full rounded-lg border border-[#D8E4EE] px-3.5 py-2.5 text-sm text-[#162768] placeholder:text-[#475C78]/60 focus:border-[#0FB5A3] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="contact-company"
                      className="block text-xs font-medium text-[#162768] mb-1.5"
                    >
                      Company Name
                    </label>
                    <input
                      id="contact-company"
                      type="text"
                      value={form.company}
                      onChange={(e) => setForm({ ...form, company: e.target.value })}
                      placeholder="Optional"
                      className="w-full rounded-lg border border-[#D8E4EE] px-3.5 py-2.5 text-sm text-[#162768] placeholder:text-[#475C78]/60 focus:border-[#0FB5A3] focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="contact-message"
                    className="block text-xs font-medium text-[#162768] mb-1.5"
                  >
                    Message <span className="text-red-500" aria-hidden="true">*</span>
                  </label>
                  <textarea
                    id="contact-message"
                    rows={5}
                    required
                    value={form.message}
                    onChange={(e) => setForm({ ...form, message: e.target.value })}
                    placeholder="Tell us about your pMDI portfolio, packaging requirements, or licensing inquiry."
                    className="w-full rounded-lg border border-[#D8E4EE] px-3.5 py-2.5 text-sm text-[#162768] placeholder:text-[#475C78]/60 focus:border-[#0FB5A3] focus:outline-none"
                  />
                </div>

                {error && (
                  <p role="alert" className="text-xs font-medium text-red-600">
                    {error}
                  </p>
                )}

                <div className="flex items-center justify-between gap-4 pt-1">
                  <span className="text-xs text-[#475C78]">
                    Required fields marked with *
                  </span>
                  <button
                    type="submit"
                    className="px-6 py-2.5 text-xs font-semibold text-white bg-[#162768] rounded-lg hover:bg-[#0B8F81] transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0FB5A3]"
                  >
                    Submit
                  </button>
                </div>
              </form>
            )}
          </div>

          {/* Right Column: How to Obtain A License & Direct Contact Information */}
          <div className="lg:col-span-5 lg:pt-7">
            <p className="text-xs font-semibold text-[#0B8F81] mb-3">
              Intellectual Property &amp; Contact
            </p>
            <h3 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#162768] text-balance mb-6">
              How to Obtain A License
            </h3>

            <div className="mb-8 flex items-start gap-3">
              <CheckCircle2
                className="mt-0.5 h-5 w-5 shrink-0 text-[#0B8F81]"
                aria-hidden="true"
              />
              <div>
                <h4 className="font-display text-base font-bold text-[#162768] mb-2">
                  Our Intellectual Property is currently Patent Pending.
                </h4>
                <p className="text-sm sm:text-base leading-relaxed text-[#475C78]">
                  Our IP covers the innovation of using an Inhaler holder, carton or
                  packaging by the addition of apertures or holes, allowing it to be
                  used as a spacer. There is room within the IP for manufacturers to
                  personalise the design, board, coatings or tamper evident aspects of
                  the pack or holder.
                </p>
              </div>
            </div>

            <div className="space-y-4 border-t border-[#D8E4EE] pt-6 text-sm">
              <div className="flex items-center gap-3">
                <Phone className="h-4 w-4 shrink-0 text-[#0B8F81]" aria-hidden="true" />
                <a
                  href="tel:+35345493406"
                  className="font-medium text-[#162768] hover:text-[#0B8F81] transition-colors tabular-nums"
                >
                  Tel: +353 45 493406
                </a>
              </div>

              <div className="flex items-center gap-3">
                <Smartphone className="h-4 w-4 shrink-0 text-[#0B8F81]" aria-hidden="true" />
                <a
                  href="tel:+353879086123"
                  className="font-medium text-[#162768] hover:text-[#0B8F81] transition-colors tabular-nums"
                >
                  Mobile: +353 87 9086 123
                </a>
              </div>

              <div className="flex items-center gap-3">
                <Mail className="h-4 w-4 shrink-0 text-[#0B8F81]" aria-hidden="true" />
                <a
                  href="mailto:david@mdi-plus.com"
                  className="font-medium text-[#162768] hover:text-[#0B8F81] transition-colors"
                >
                  david@mdi-plus.com
                </a>
              </div>

              <div className="flex items-start gap-3">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#0B8F81]" aria-hidden="true" />
                <address className="not-italic leading-relaxed text-[#475C78]">
                  MDI Plus Ltd. Suite 3 &amp; 4, ACEC, Woodstock Ind. Est.,
                  Kilkenny Road, Athy, Co Kildare. R14 T270, Ireland
                </address>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
