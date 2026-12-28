import React from 'react';
import { render } from '@testing-library/react';
import '@testing-library/jest-dom';
import Filters from '../../../src/components/Filters';
import CioPlp from '../../../src/components/CioPlp';
import { DEMO_API_KEY } from '../../../src/constants';
import hierarchicalFacets from '../../local_examples/sampleHierarchicalFacets.json';

// Stands in for React < 18, which has no `useId`
jest.mock('../../../src/hooks/useOptionalId', () => ({
  __esModule: true,
  default: () => undefined,
}));

describe('Filter option ids on React versions without useId', () => {
  it('Should render options without ids, each label still reaching its own checkbox', () => {
    const { container } = render(
      <CioPlp apiKey={DEMO_API_KEY}>
        <Filters facets={hierarchicalFacets} defaultHierarchyCollapsed={false} />
      </CioPlp>,
    );
    const labels = container.querySelectorAll('.cio-filter-group label');

    expect(labels.length).toBeGreaterThan(0);
    expect(container.querySelectorAll('.cio-filter-group [id]')).toHaveLength(0);
    expect(container.querySelectorAll('[for], [aria-controls]')).toHaveLength(0);
    labels.forEach((label) => expect(label.control).toBe(label.querySelector('input')));
  });
});
