import React from 'react';
import { hydrateRoot } from 'react-dom/client';
import { act } from '@testing-library/react';
import Filters from '../../../src/components/Filters';
import CioPlp from '../../../src/components/CioPlp';
import { DEMO_API_KEY } from '../../../src/constants';
import hierarchicalFacets from '../../local_examples/sampleHierarchicalFacets.json';

// jsdom has no TextEncoder, which react-dom/server needs at import time
global.TextEncoder = require('util').TextEncoder;
const { renderToString } = require('react-dom/server');

describe('Filter option ids across server render and hydration', () => {
  it('Should hydrate server markup without a mismatch', async () => {
    const app = (
      <CioPlp apiKey={DEMO_API_KEY}>
        <Filters facets={hierarchicalFacets} defaultHierarchyCollapsed={false} />
      </CioPlp>
    );
    const container = document.createElement('div');
    document.body.appendChild(container);
    container.innerHTML = renderToString(app);
    const serverIds = Array.from(container.querySelectorAll('input')).map((input) => input.id);
    const consoleError = jest.spyOn(console, 'error').mockImplementation(() => {});
    const onRecoverableError = jest.fn();

    await act(async () => {
      hydrateRoot(container, app, { onRecoverableError });
    });

    expect(serverIds.every(Boolean)).toBe(true);
    expect(Array.from(container.querySelectorAll('input')).map((input) => input.id)).toEqual(
      serverIds,
    );
    expect(onRecoverableError).not.toHaveBeenCalled();
    expect(consoleError).not.toHaveBeenCalled();
    consoleError.mockRestore();
  });
});
