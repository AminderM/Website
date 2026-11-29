// Single source for the backend address. Set per environment through
// REACT_APP_BACKEND_URL (.env.production in CI). Never hard-code a host here.
export const BACKEND_URL = process.env.REACT_APP_BACKEND_URL || '';
