export const hasDatabaseConfig = Boolean(process.env.DATABASE_URL);

export function getMissingSetupItems() {
  const missing = [];

  if (!process.env.DATABASE_URL) {
    missing.push("DATABASE_URL");
  }

  if (!process.env.DIRECT_URL) {
    missing.push("DIRECT_URL");
  }

  return missing;
}
