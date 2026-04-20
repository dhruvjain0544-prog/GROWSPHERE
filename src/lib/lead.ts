export const LOGO_LIGHT_PATH = '/growsphere-logo-light.png';
export const LOGO_DARK_PATH = '/growsphere-logo-dark.png';
export const LOGO_MARK_PATH = '/growsphere-mark.png';
export const PRIMARY_CONTACT_EMAIL = 'growsphereconsulting@gmail.com';
export const DISPLAY_CONTACT_EMAIL = 'growth@growsphere.ai';

export const validateEmail = (email: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());

export const validatePhone = (phone: string) => /^[\d\s()+-]{7,}$/.test(phone.trim());

export const buildMailtoLink = (subject: string, body: string) =>
  `mailto:${PRIMARY_CONTACT_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;

export const openLeadMailer = async (subject: string, body: string) => {
  const mailto = buildMailtoLink(subject, body);
  let copied = false;

  const fallback = `To: ${PRIMARY_CONTACT_EMAIL}\nSubject: ${subject}\n\n${body}`;

  if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(fallback);
      copied = true;
    } catch {
      copied = false;
    }
  }

  if (typeof window !== 'undefined') {
    window.location.href = mailto;
  }

  return { copied, mailto };
};
