import { describe, expect, it } from 'vitest';

import { zapierVersion } from '../../src/shared/version.js';

describe('shared/version', () => {
	it('keeps release versions', () => {
		expect(zapierVersion('2.0.1')).toBe('2.0.1');
	});

	it('maps a nimver prerelease to one labeled version per track', () => {
		expect(zapierVersion('2.0.1-rc.1')).toBe('2.0.1-rc');
		expect(zapierVersion('2.1.0-beta.12')).toBe('2.1.0-beta');
	});

	it('keeps labels that are already valid', () => {
		expect(zapierVersion('0.0.0-ci')).toBe('0.0.0-ci');
	});
});
