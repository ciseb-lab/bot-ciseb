export const INSTITUTIONAL_EMAIL_DOMAINS = [
  'escola.seduc.pa.gov.br',
  'seduc.pa.gov.br',
] as const;

export const ADMIN_EMAILS = [
  'kevin.santos@seduc.pa.gov.br',
  'rafael.herdy@seduc.pa.gov.br',
  'fabianne.luz@seduc.pa.gov.br',
  'lygia.ferreira@seduc.pa.gov.br',
  'ciseb.adm@escola.seduc.pa.gov.br',
] as const;

export function isInstitutionalEmail(value: string): boolean {
  const email = value.trim().toLowerCase();
  const match = email.match(/^[^@\s]+@([^@\s]+)$/);
  if (!match) return false;
  return (INSTITUTIONAL_EMAIL_DOMAINS as readonly string[]).includes(match[1]);
}

export function isAdminEmail(value: string): boolean {
  const email = value.trim().toLowerCase();
  return (ADMIN_EMAILS as readonly string[]).includes(email);
}
