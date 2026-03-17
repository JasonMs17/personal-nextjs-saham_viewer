// Placeholder untuk getBearerToken
// Implementasikan sesuai dengan cara mendapatkan token dari Stockbit
export const getBearerToken = async (): Promise<string> => {
  const token = import.meta.env.VITE_BEARER_TOKEN;
  if (!token) throw new Error('Bearer token not found in .env');
  return `Bearer ${token}`;
};