/**
 * The version Zapier gets for a package.json version.
 *
 * Releases (2.1.0) stay as they are. A nimver prerelease (2.1.0-rc.3) becomes the labeled
 * version 2.1.0-rc: Zapier labels allow only letters, digits and hyphens, and one labeled
 * version per track keeps the team's test Zaps on the latest iteration.
 */
export const zapierVersion = (version: string): string =>
	version.replace(/^([^-]+-[^.]+)\..*$/, '$1');
