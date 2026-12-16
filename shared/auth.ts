export function getAdminPassword(): string {
  return process.env.ADMIN_PASSWORD || 'confra2026';
}

export function extractAdminPassword(
  headers: Record<string, string | string[] | undefined>,
  queryPassword?: string | string[]
): string {
  const headerVal = headers['x-admin-password'];
  if (typeof headerVal === 'string' && headerVal.length > 0) {
    return headerVal;
  }
  if (Array.isArray(headerVal) && headerVal[0]) {
    return headerVal[0];
  }
  if (typeof queryPassword === 'string' && queryPassword.length > 0) {
    return queryPassword;
  }
  return '';
}

export function isAuthorizedAdmin(provided: string): boolean {
  return Boolean(provided) && provided === getAdminPassword();
}
