import { describe, it, expect } from 'vitest';
import { buildPartyInputFields, buildDynamicFieldInputFields, collectPartyUpdates, collectDynamicFieldUpdates, collectSignatoryCreates } from '../../src/shared/template_fields.js';

describe('shared/template_fields', () => {
  describe('buildPartyInputFields', () => {
    it('returns empty array for no parties', () => {
      expect(buildPartyInputFields([])).toEqual([]);
    });

    it('generates 9 fields per party (4 party + 5 signatory)', () => {
      const parties = [
        { uuid: 'p1', reference: 'Employer' },
      ];
      const fields = buildPartyInputFields(parties);
      expect(fields).toHaveLength(9);
      expect(fields.map((f) => f.key)).toEqual([
        'party__p1__entity_type',
        'party__p1__entity_name',
        'party__p1__address',
        'party__p1__scope',
        'party__p1__signatory_1__email',
        'party__p1__signatory_1__first_name',
        'party__p1__signatory_1__last_name',
        'party__p1__signatory_1__mobile_phone',
        'party__p1__signatory_1__title',
      ]);
    });

    it('uses party reference as label prefix', () => {
      const parties = [{ uuid: 'p1', reference: 'Client' }];
      const fields = buildPartyInputFields(parties);
      expect(fields[0]?.label).toBe('Client: Entity Type');
      expect(fields[1]?.label).toBe('Client: Entity Name');
    });

    it('falls back to uuid when reference is missing', () => {
      const parties = [{ uuid: 'p1' }];
      const fields = buildPartyInputFields(parties);
      expect(fields[0]?.label).toBe('p1: Entity Type');
    });

    it('generates fields for multiple parties', () => {
      const parties = [
        { uuid: 'p1', reference: 'Employer' },
        { uuid: 'p2', reference: 'Employee' },
      ];
      const fields = buildPartyInputFields(parties);
      expect(fields).toHaveLength(18);
    });

    it('signatory fields are optional and have correct labels', () => {
      const parties = [{ uuid: 'p1', reference: 'Client' }];
      const fields = buildPartyInputFields(parties);
      const sigFields = fields.filter((f) => f.key.includes('signatory_1'));
      expect(sigFields).toHaveLength(5);
      sigFields.forEach((f) => {
        expect(f.required).toBe(false);
        expect(f.label).toMatch(/^Client: Signatory /);
      });
    });

    it('sets correct choices for entity_type and scope', () => {
      const parties = [{ uuid: 'p1', reference: 'Test' }];
      const fields = buildPartyInputFields(parties);
      const entityType = fields.find((f) => f.key === 'party__p1__entity_type');
      const scope = fields.find((f) => f.key === 'party__p1__scope');
      expect(entityType?.choices).toEqual(['business', 'person']);
      expect(scope?.choices).toEqual(['internal', 'internal_and_external']);
    });
  });

  describe('buildDynamicFieldInputFields', () => {
    it('returns empty array for no fields', () => {
      expect(buildDynamicFieldInputFields([])).toEqual([]);
    });

    it('generates a string field for text type', () => {
      const dynamicFields = [
        { uuid: 'df1', name: 'Subject', type: 'text', select_values: null, settings: null },
      ];
      const fields = buildDynamicFieldInputFields(dynamicFields);
      expect(fields).toHaveLength(1);
      expect(fields[0]).toMatchObject({
        key: 'dynfield__df1',
        label: 'Subject',
        type: 'string',
      });
    });

    it('generates a number field for number type', () => {
      const dynamicFields = [
        { uuid: 'df1', name: 'Count', type: 'number', select_values: null, settings: null },
      ];
      const fields = buildDynamicFieldInputFields(dynamicFields);
      expect(fields[0]?.type).toBe('number');
    });

    it('generates choices for select type', () => {
      const dynamicFields = [
        { uuid: 'df1', name: 'Priority', type: 'select', select_values: ['low', 'medium', 'high'], settings: null },
      ];
      const fields = buildDynamicFieldInputFields(dynamicFields);
      expect(fields[0]?.choices).toEqual(['low', 'medium', 'high']);
    });

    it('includes currency info in helpText', () => {
      const dynamicFields = [
        {
          uuid: 'df1',
          name: 'Amount',
          type: 'currency',
          select_values: null,
          settings: { currencies: ['EUR', 'USD'] },
        },
      ];
      const fields = buildDynamicFieldInputFields(dynamicFields);
      expect(fields[0]?.helpText).toContain('EUR');
      expect(fields[0]?.helpText).toContain('USD');
    });

    it('marks mandatory fields as required', () => {
      const dynamicFields = [
        { uuid: 'df1', name: 'Required Field', type: 'text', is_mandatory: true, select_values: null, settings: null },
      ];
      const fields = buildDynamicFieldInputFields(dynamicFields);
      expect(fields[0]?.required).toBe(true);
    });

    it('marks non-mandatory fields as not required', () => {
      const dynamicFields = [
        { uuid: 'df1', name: 'Optional Field', type: 'text', is_mandatory: false, select_values: null, settings: null },
      ];
      const fields = buildDynamicFieldInputFields(dynamicFields);
      expect(fields[0]?.required).toBe(false);
    });

    it('uses default helpText for unknown type', () => {
      const dynamicFields = [
        { uuid: 'df1', name: 'Custom', type: 'unknown_type', select_values: null, settings: null },
      ];
      const fields = buildDynamicFieldInputFields(dynamicFields);
      expect(fields[0]?.helpText).toContain('unknown_type');
    });
  });

  describe('collectPartyUpdates', () => {
    it('returns empty object when no party keys', () => {
      expect(collectPartyUpdates({ name: 'test' })).toEqual({});
    });

    it('groups fields by party uuid', () => {
      const inputData = {
        'party__p1__entity_type': 'business',
        'party__p1__entity_name': 'ACME',
        'party__p2__entity_name': 'Globex',
      };
      const result = collectPartyUpdates(inputData);
      expect(result).toEqual({
        p1: { entity_type: 'business', entity_name: 'ACME' },
        p2: { entity_name: 'Globex' },
      });
    });

    it('skips empty and null values', () => {
      const inputData = {
        'party__p1__entity_type': 'business',
        'party__p1__entity_name': '',
        'party__p1__address': null,
      };
      const result = collectPartyUpdates(inputData);
      expect(result).toEqual({
        p1: { entity_type: 'business' },
      });
    });

    it('ignores keys with wrong format', () => {
      const inputData = {
        'party__p1': 'value',
        'party__': 'value',
      };
      expect(collectPartyUpdates(inputData)).toEqual({});
    });
  });

  describe('collectSignatoryCreates', () => {
    it('returns empty object when no signatory keys', () => {
      expect(collectSignatoryCreates({ name: 'test' })).toEqual({});
    });

    it('collects signatory fields grouped by party uuid', () => {
      const inputData = {
        'party__p1__signatory_1__email': 'john@test.com',
        'party__p1__signatory_1__first_name': 'John',
        'party__p1__signatory_1__last_name': 'Doe',
      };
      const result = collectSignatoryCreates(inputData);
      expect(result).toEqual({
        p1: { email: 'john@test.com', first_name: 'John', last_name: 'Doe' },
      });
    });

    it('ignores signatory entries without email', () => {
      const inputData = {
        'party__p1__signatory_1__first_name': 'John',
        'party__p1__signatory_1__last_name': 'Doe',
      };
      expect(collectSignatoryCreates(inputData)).toEqual({});
    });

    it('skips empty and null values', () => {
      const inputData = {
        'party__p1__signatory_1__email': 'john@test.com',
        'party__p1__signatory_1__first_name': '',
        'party__p1__signatory_1__last_name': null,
      };
      const result = collectSignatoryCreates(inputData);
      expect(result).toEqual({
        p1: { email: 'john@test.com' },
      });
    });

    it('does not interfere with collectPartyUpdates', () => {
      const inputData = {
        'party__p1__entity_name': 'ACME',
        'party__p1__signatory_1__email': 'john@test.com',
      };
      expect(collectPartyUpdates(inputData)).toEqual({
        p1: { entity_name: 'ACME' },
      });
      expect(collectSignatoryCreates(inputData)).toEqual({
        p1: { email: 'john@test.com' },
      });
    });
  });

  describe('collectDynamicFieldUpdates', () => {
    it('returns empty object when no dynfield keys', () => {
      expect(collectDynamicFieldUpdates({ name: 'test' })).toEqual({});
    });

    it('collects field uuid to value mapping', () => {
      const inputData = {
        'dynfield__df1': 'hello',
        'dynfield__df2': '42',
      };
      expect(collectDynamicFieldUpdates(inputData)).toEqual({
        df1: 'hello',
        df2: '42',
      });
    });

    it('skips empty values', () => {
      const inputData = {
        'dynfield__df1': 'hello',
        'dynfield__df2': '',
        'dynfield__df3': null,
      };
      expect(collectDynamicFieldUpdates(inputData)).toEqual({
        df1: 'hello',
      });
    });
  });
});
