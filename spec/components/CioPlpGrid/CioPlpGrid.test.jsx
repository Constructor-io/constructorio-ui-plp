/* eslint-disable max-classes-per-file */
import React from 'react';
import { act, fireEvent, render, waitFor, within } from '@testing-library/react';
import '@testing-library/jest-dom';
import CioPlpGrid, { RequestStatus } from '../../../src/components/CioPlpGrid';
import CioPlp from '../../../src/components/CioPlp';
import { DEMO_API_KEY } from '../../../src/constants';
import mockApiSearchResponse from '../../local_examples/apiSearchResponse.json';
import mockApiBrowseResponse from '../../local_examples/apiBrowseResponse.json';
import {
  transformBrowseResponse,
  transformSearchResponse,
  cnstrcDataAttrs,
} from '../../../src/utils';
import useCioPlp from '../../../src/hooks/useCioPlp';
import useRequestConfigs from '../../../src/hooks/useRequestConfigs';
import { getAttribute } from '../../test-utils';

const actualUseCioPlp = jest.requireActual('../../../src/hooks/useCioPlp').default;
const actualUseRequestConfigs = jest.requireActual('../../../src/hooks/useRequestConfigs').default;

const mockPagination = jest.fn();

jest.mock('../../../src/components/Pagination', () => ({
  __esModule: true,
  default: (props) => {
    mockPagination(props);
    return null;
  },
}));

jest.mock('../../../src/hooks/useCioPlp');
jest.mock('../../../src/hooks/useRequestConfigs');
jest.mock('@constructor-io/constructorio-client-javascript/lib/modules/search.js', () => {
  const Search = class {
    // eslint-disable-next-line @typescript-eslint/no-useless-constructor, @typescript-eslint/no-empty-function
    constructor() {}

    getSearchResults = jest.fn().mockImplementation((searchQuery) => {
      if (searchQuery === 'test zero results') {
        return {
          response: { results: [], total_num_results: 0, groups: [], facets: [], sort_options: [] },
          result_id: 'test-zero-results',
          request: {},
        };
      }

      return mockApiSearchResponse;
    });
  };

  return Search;
});

jest.mock('@constructor-io/constructorio-client-javascript/lib/modules/browse.js', () => {
  const Browse = class {
    // eslint-disable-next-line @typescript-eslint/no-useless-constructor, @typescript-eslint/no-empty-function
    constructor() {}

    getBrowseResults = jest.fn().mockResolvedValue(mockApiBrowseResponse);
  };

  return Browse;
});

describe('Testing Component: CioPlpGrid', () => {
  const originalWindowLocation = window.location;

  beforeEach(() => {
    const spy = jest.spyOn(console, 'error');
    spy.mockImplementation(() => {});

    window.location = 'https://example.com';

    useCioPlp.mockImplementation(actualUseCioPlp);
    useRequestConfigs.mockImplementation(actualUseRequestConfigs);
    mockPagination.mockClear();
  });

  afterEach(() => {
    window.location = originalWindowLocation;
    jest.restoreAllMocks();
  });

  it('Should throw error if used outside the CioPlp', () => {
    expect(() => render(<CioPlpGrid />)).toThrow();
  });

  it('Should render spinner while fetching data', async () => {
    useCioPlp.mockReturnValue({ status: RequestStatus.FETCHING, isSearchPage: true });

    const { getByTestId } = render(
      <CioPlp apiKey={DEMO_API_KEY}>
        <CioPlpGrid />
      </CioPlp>,
    );

    await waitFor(() => expect(getByTestId('cio-spinner')).toBeInTheDocument());
  });

  it('Should not render spinner if data has been fetched', async () => {
    useCioPlp.mockReturnValue({ status: RequestStatus.SUCCESS, isSearchPage: true });

    const { queryByTestId } = render(
      <CioPlp apiKey={DEMO_API_KEY}>
        <CioPlpGrid />
      </CioPlp>,
    );

    await waitFor(() => expect(queryByTestId('cio-spinner')).toBeFalsy());
  });

  it('Should not render spinner if there has been an error while fetching data', async () => {
    useCioPlp.mockReturnValue({
      status: RequestStatus.ERROR,
      data: null,
    });

    const { queryByTestId } = render(
      <CioPlp apiKey={DEMO_API_KEY}>
        <CioPlpGrid />
      </CioPlp>,
    );

    await waitFor(() => expect(queryByTestId('cio-spinner')).toBeFalsy());
  });

  it('Should not render custom spinner if there has been an error while fetching data', async () => {
    useCioPlp.mockReturnValue({
      status: RequestStatus.ERROR,
      data: null,
    });

    const { queryByText } = render(
      <CioPlp apiKey={DEMO_API_KEY}>
        <CioPlpGrid spinner={<div>spinner</div>} />
      </CioPlp>,
    );

    await waitFor(() => expect(queryByText('spinner')).toBeFalsy());
  });

  it('Should not render custom spinner if data has been fetched', async () => {
    useCioPlp.mockReturnValue({
      status: RequestStatus.SUCCESS,
      data: { response: {} },
    });

    const { queryByText } = render(
      <CioPlp apiKey={DEMO_API_KEY}>
        <CioPlpGrid spinner={<div>spinner</div>} />
      </CioPlp>,
    );

    await waitFor(() => expect(queryByText('spinner')).toBeFalsy());
  });

  it('Should render custom spinner while fetching data if provided', async () => {
    useCioPlp.mockReturnValue({ status: RequestStatus.FETCHING, isSearchPage: true });

    const { getByText, queryByTestId } = render(
      <CioPlp apiKey={DEMO_API_KEY}>
        <CioPlpGrid spinner={<div>spinner</div>} />
      </CioPlp>,
    );

    await waitFor(() => {
      expect(getByText('spinner')).toBeInTheDocument();
      expect(queryByTestId('cio-spinner')).toBeFalsy();
    });
  });

  it('Should render spinner inside the cio-plp-loading wrapper', async () => {
    useCioPlp.mockReturnValue({ status: RequestStatus.FETCHING, isSearchPage: true });

    const { getByTestId } = render(
      <CioPlp apiKey={DEMO_API_KEY}>
        <CioPlpGrid />
      </CioPlp>,
    );

    await waitFor(() => {
      const spinner = getByTestId('cio-spinner');
      expect(spinner.parentElement).toHaveClass('cio-plp-loading');
    });
  });

  it('Should render componentOverrides.spinner from context while fetching data', async () => {
    useCioPlp.mockReturnValue({ status: RequestStatus.FETCHING, isSearchPage: true });

    const { getByText, queryByTestId } = render(
      <CioPlp
        apiKey={DEMO_API_KEY}
        componentOverrides={{ spinner: { reactNode: <div>overridden spinner</div> } }}>
        <CioPlpGrid />
      </CioPlp>,
    );

    await waitFor(() => {
      expect(getByText('overridden spinner')).toBeInTheDocument();
      expect(queryByTestId('cio-spinner')).toBeFalsy();
    });
  });

  it('Should let the legacy spinner prop win over componentOverrides.spinner', async () => {
    useCioPlp.mockReturnValue({ status: RequestStatus.FETCHING, isSearchPage: true });

    const { getByText, queryByText } = render(
      <CioPlp
        apiKey={DEMO_API_KEY}
        componentOverrides={{ spinner: { reactNode: <div>overridden spinner</div> } }}>
        <CioPlpGrid spinner={<div>legacy spinner</div>} />
      </CioPlp>,
    );

    await waitFor(() => {
      expect(getByText('legacy spinner')).toBeInTheDocument();
      expect(queryByText('overridden spinner')).toBeFalsy();
    });
  });

  it('Should render results when data is fetched for Search', async () => {
    useRequestConfigs.mockImplementation(() => ({
      getRequestConfigs: () => ({ query: 'shoes' }),
      setRequestConfigs: jest.fn(),
    }));

    const mockSearchData = transformSearchResponse(mockApiSearchResponse);

    const { getByText } = render(
      <CioPlp apiKey={DEMO_API_KEY}>
        <CioPlpGrid />
      </CioPlp>,
    );

    await waitFor(() =>
      expect(getByText(mockSearchData.response.results[0].itemName)).toBeInTheDocument(),
    );
  });

  it('Should render results when data is fetched for Browse', async () => {
    useRequestConfigs.mockImplementation(() => ({
      getRequestConfigs: () => ({ filterName: 'group_id', filterValue: '1030' }),
      setRequestConfigs: jest.fn(),
    }));

    const mockBrowseData = transformBrowseResponse(mockApiBrowseResponse);

    const { getByText } = render(
      <CioPlp apiKey={DEMO_API_KEY}>
        <CioPlpGrid />
      </CioPlp>,
    );

    await waitFor(() => {
      expect(getByText(mockBrowseData.response.results[0].itemName)).toBeInTheDocument();
    });
  });

  it('Should render redirect data when a search redirect response is received', async () => {
    // Mock redirect data
    const mockRedirectData = {
      redirect: {
        data: {
          url: 'https://example.com/redirect-url',
        },
      },
    };

    const mockOnRedirect = jest.fn();
    jest.spyOn(require('../../../src/hooks/useCioPlpContext'), 'useCioPlpContext').mockReturnValue({
      callbacks: {
        onRedirect: mockOnRedirect,
      },
    });

    useCioPlp.mockReturnValue({
      status: RequestStatus.SUCCESS,
      isSearchPage: true,
      data: mockRedirectData,
    });

    render(
      <CioPlp apiKey={DEMO_API_KEY}>
        <CioPlpGrid />
      </CioPlp>,
    );

    await waitFor(() => {
      expect(mockOnRedirect).toHaveBeenCalledWith('https://example.com/redirect-url');
    });
  });

  it('Should render results with data attributes when data is fetched for Browse', async () => {
    useRequestConfigs.mockImplementation(() => ({
      getRequestConfigs: () => ({ filterName: 'group_id', filterValue: '1030' }),
      setRequestConfigs: jest.fn(),
    }));

    const mockBrowseData = transformBrowseResponse(mockApiBrowseResponse);

    const { container } = render(
      <CioPlp apiKey={DEMO_API_KEY}>
        <CioPlpGrid />
      </CioPlp>,
    );

    await waitFor(() => {
      const getAttributeFromContainer = getAttribute(container);
      const totalNumResults = getAttributeFromContainer(cnstrcDataAttrs.common.numResults);
      const resultId = getAttributeFromContainer(cnstrcDataAttrs.common.resultId);
      const filterName = getAttributeFromContainer(cnstrcDataAttrs.browse.filterName);
      const filterValue = getAttributeFromContainer(cnstrcDataAttrs.browse.filterValue);
      const resultPage = getAttributeFromContainer(cnstrcDataAttrs.common.resultPage);

      expect(
        container.querySelector(`[${cnstrcDataAttrs.browse.browseContainer}]`),
      ).toBeInTheDocument();
      expect(totalNumResults).toEqual(String(mockBrowseData.response.totalNumResults));
      expect(resultId).toEqual(String(mockBrowseData.resultId));
      expect(filterName).toEqual(String(mockBrowseData.request.browse_filter_name));
      expect(filterValue).toEqual(String(mockBrowseData.request.browse_filter_value));
      expect(resultPage).toEqual(String(mockBrowseData.request.page));
    });
  });

  it('Should render results when provided with initialSearchResponse', async () => {
    const mockSearchData = transformSearchResponse(mockApiSearchResponse);

    const { getByText } = render(
      <CioPlp apiKey={DEMO_API_KEY}>
        <CioPlpGrid initialSearchResponse={mockApiSearchResponse} />
      </CioPlp>,
    );

    await waitFor(() =>
      expect(getByText(mockSearchData.response.results[0].itemName)).toBeInTheDocument(),
    );
  });

  it('Should render results when provided with initialBrowseResponse', async () => {
    const mockBrowseData = transformBrowseResponse(mockApiBrowseResponse);

    const { getByText } = render(
      <CioPlp apiKey={DEMO_API_KEY}>
        <CioPlpGrid initialBrowseResponse={mockApiBrowseResponse} />
      </CioPlp>,
    );

    await waitFor(() =>
      expect(getByText(mockBrowseData.response.results[0].itemName)).toBeInTheDocument(),
    );
  });

  it('Should include Search cnstrc beacon data attributes when data is fetched with results returned', async () => {
    useRequestConfigs.mockImplementation(() => ({
      getRequestConfigs: () => ({ query: 'shoes' }),
      setRequestConfigs: jest.fn(),
    }));

    const mockSearchData = transformSearchResponse(mockApiSearchResponse);

    const { container } = render(
      <CioPlp apiKey={DEMO_API_KEY}>
        <CioPlpGrid />
      </CioPlp>,
    );

    await waitFor(() => {
      const getAttributeFromContainer = getAttribute(container);
      const totalNumResults = getAttributeFromContainer(cnstrcDataAttrs.common.numResults);
      const resultId = getAttributeFromContainer(cnstrcDataAttrs.common.resultId);
      const searchTerm = getAttributeFromContainer(cnstrcDataAttrs.search.searchTerm);
      const resultPage = getAttributeFromContainer(cnstrcDataAttrs.common.resultPage);

      expect(
        container.querySelector(`[${cnstrcDataAttrs.search.searchContainer}]`),
      ).toBeInTheDocument();
      expect(totalNumResults).toEqual(String(mockSearchData.response.totalNumResults));
      expect(resultId).toEqual(mockSearchData.resultId);
      expect(searchTerm).toEqual(mockSearchData.request.term);
      expect(resultPage).toEqual(String(mockSearchData.request.page));
    });
  });

  it('Should include Search cnstrc beacon data attributes when data is fetched with zero results returned', async () => {
    useRequestConfigs.mockImplementation(() => ({
      getRequestConfigs: () => ({ query: 'test zero results' }),
      setRequestConfigs: jest.fn(),
    }));

    const { container } = render(
      <CioPlp apiKey={DEMO_API_KEY}>
        <CioPlpGrid />
      </CioPlp>,
    );

    await waitFor(() => {
      const getAttributeFromContainer = getAttribute(container);
      const totalNumResults = getAttributeFromContainer(cnstrcDataAttrs.common.numResults);
      const resultId = getAttributeFromContainer(cnstrcDataAttrs.common.resultId);
      const zeroResult = getAttributeFromContainer(cnstrcDataAttrs.common.zeroResults);

      expect(container.querySelector('.cio-zero-results-header')).toBeInTheDocument();
      expect(
        container.querySelector(`[${cnstrcDataAttrs.search.searchContainer}]`),
      ).toBeInTheDocument();
      expect(totalNumResults).toEqual('0');
      expect(resultId).toEqual('test-zero-results');
      expect(zeroResult).toBe('true');
    });
  });

  it('Should render CioPlpGrid with hideGroups set to true on the client', async () => {
    const { container } = render(
      <CioPlp apiKey={DEMO_API_KEY}>
        <CioPlpGrid
          groupsConfigs={{ hideGroups: true }}
          initialSearchResponse={mockApiSearchResponse}
        />
      </CioPlp>,
    );

    // Groups container should not be present when hideGroups is true
    await waitFor(() => {
      expect(container.querySelector('.cio-groups-container')).not.toBeInTheDocument();
      expect(container.querySelector('.cio-groups-breadcrumbs')).not.toBeInTheDocument();
    });
  });

  it('Should render CioPlpGrid with hideGroups set to false on the client', async () => {
    const { container } = render(
      <CioPlp apiKey={DEMO_API_KEY}>
        <CioPlpGrid
          groupsConfigs={{ hideGroups: false }}
          initialSearchResponse={mockApiSearchResponse}
        />
      </CioPlp>,
    );

    // Groups container should be present when hideGroups is false
    await waitFor(() => {
      expect(container.querySelector('.cio-groups-container')).toBeInTheDocument();
      expect(container.querySelector('.cio-groups-breadcrumbs')).toBeInTheDocument();
    });
  });

  it('Should forward paginationConfigs to the Pagination component when passed at CioPlpGrid level', async () => {
    render(
      <CioPlp apiKey={DEMO_API_KEY}>
        <CioPlpGrid
          paginationConfigs={{ useAnchors: true, windowSize: 7 }}
          initialSearchResponse={mockApiSearchResponse}
        />
      </CioPlp>,
    );

    await waitFor(() => {
      expect(mockPagination).toHaveBeenCalled();
      expect(mockPagination.mock.calls[0][0]).toEqual(
        expect.objectContaining({ useAnchors: true, windowSize: 7 }),
      );
    });
  });

  it('Should forward paginationConfigs to the Pagination component when passed at CioPlp level', async () => {
    render(
      <CioPlp
        apiKey={DEMO_API_KEY}
        paginationConfigs={{ useAnchors: true, windowSize: 7 }}
        initialSearchResponse={mockApiSearchResponse}
      />,
    );

    await waitFor(() => {
      expect(mockPagination).toHaveBeenCalled();
      expect(mockPagination.mock.calls[0][0]).toEqual(
        expect.objectContaining({ useAnchors: true, windowSize: 7 }),
      );
    });
  });

  describe('Live region (screen reader announcements)', () => {
    const searchData = transformSearchResponse(mockApiSearchResponse);

    // Minimum shape CioPlpGrid reads off useCioPlp when rendering the results branch.
    const basePlpData = {
      isSearchPage: true,
      isBrowsePage: false,
      searchQuery: 'shirt',
      filters: { facets: [] },
      sort: { sortOptions: [] },
      groups: {},
      pagination: {},
      plpContainerCnstrcDataAttributes: {},
    };

    const withResults = (totalNumResults, results = searchData.response.results) => ({
      ...basePlpData,
      status: RequestStatus.SUCCESS,
      data: {
        ...searchData,
        response: { ...searchData.response, totalNumResults, results },
      },
    });

    const renderWithStatus = (plpOverrides, plpProps = {}) => {
      useCioPlp.mockReturnValue({ ...basePlpData, ...plpOverrides });

      return render(
        <CioPlp apiKey={DEMO_API_KEY} {...plpProps}>
          <CioPlpGrid />
        </CioPlp>,
      );
    };

    it('Should render the live region from first paint, before any results arrive', async () => {
      // The region must exist in the DOM at load: assistive tech only announces
      // *changes* to an already-present region, so one injected later never announces.
      const { getByRole } = renderWithStatus({ status: RequestStatus.STALE, data: null });

      const liveRegion = getByRole('status');
      expect(liveRegion).toBeInTheDocument();
      expect(liveRegion).toHaveAttribute('aria-live', 'polite');
      expect(liveRegion).toBeEmptyDOMElement();
    });

    it('Should keep the live region mounted while fetching', async () => {
      const { getByRole } = renderWithStatus({ status: RequestStatus.FETCHING });

      await waitFor(() => expect(getByRole('status')).toBeInTheDocument());
    });

    it('Should keep the live region mounted on the zero results page', async () => {
      const { getByRole } = renderWithStatus({
        status: RequestStatus.SUCCESS,
        isSearchPage: false,
        isBrowsePage: false,
        data: null,
      });

      await waitFor(() => expect(getByRole('status')).toBeInTheDocument());
    });

    it('Should announce results on load, after the empty region has been registered', async () => {
      // With the default URL helpers every filter/sort/page change reloads the page, so the
      // load is the only point at which the result of the user's action can be announced
      const { getByRole } = renderWithStatus(withResults(42));

      expect(getByRole('status')).toBeEmptyDOMElement();
      await waitFor(() => expect(getByRole('status')).toHaveTextContent('42 results found'));
    });

    it('Should announce hydrated results (initialSearchResponse, status STALE)', async () => {
      const { getByRole } = renderWithStatus({
        ...withResults(42),
        status: RequestStatus.STALE,
      });

      await waitFor(() => expect(getByRole('status')).toHaveTextContent('42 results found'));
    });

    it('Should use the singular form for one result', async () => {
      const { getByRole } = renderWithStatus(
        withResults(1, searchData.response.results.slice(0, 1)),
      );

      await waitFor(() => expect(getByRole('status')).toHaveTextContent(/^1 result found$/));
    });

    it('Should announce loading, then results, when a later request is made', async () => {
      useCioPlp.mockReturnValue(withResults(42));
      const ui = () => (
        <CioPlp apiKey={DEMO_API_KEY}>
          <CioPlpGrid />
        </CioPlp>
      );
      const { getByRole, rerender } = render(ui());
      await waitFor(() => expect(getByRole('status')).toHaveTextContent('42 results found'));

      useCioPlp.mockReturnValue({ ...withResults(42), status: RequestStatus.FETCHING });
      rerender(ui());
      await waitFor(() => expect(getByRole('status')).toHaveTextContent('Loading results'));

      // Same count as before must still be announced, since it's a new response
      useCioPlp.mockReturnValue({
        ...withResults(42),
        data: { ...withResults(42).data, resultId: 'new-result-id' },
      });
      rerender(ui());
      await waitFor(() => expect(getByRole('status')).toHaveTextContent('42 results found'));
    });

    it('Should not re-announce when a new translations object has the same content', async () => {
      jest.useFakeTimers();
      useCioPlp.mockReturnValue(withResults(42));
      const ui = () => (
        <CioPlp apiKey={DEMO_API_KEY} translations={{ Filters: 'Filters' }}>
          <CioPlpGrid />
        </CioPlp>
      );
      const { getByRole, rerender } = render(ui());
      act(() => jest.advanceTimersByTime(500));
      expect(getByRole('status')).toHaveTextContent('42 results found');

      rerender(ui());
      // A re-announcement would clear the region first
      expect(getByRole('status')).toHaveTextContent('42 results found');
      jest.useRealTimers();
    });

    it('Should keep previous results and focus mounted while new results are fetched', async () => {
      useCioPlp.mockReturnValue(withResults(42));
      const ui = () => (
        <CioPlp apiKey={DEMO_API_KEY}>
          <CioPlpGrid />
        </CioPlp>
      );
      const { container, getByText, getByTestId, rerender } = render(ui());
      const firstItemName = searchData.response.results[0].itemName;
      const sortTrigger = container.querySelector('.cio-plp-sort button.collapsible');
      sortTrigger.focus();

      useCioPlp.mockReturnValue({ ...withResults(42), status: RequestStatus.FETCHING });
      rerender(ui());

      expect(getByTestId('cio-spinner')).toBeInTheDocument();
      expect(getByText(firstItemName)).toBeInTheDocument();
      expect(container.querySelector('.cio-plp-grid')).toHaveAttribute('aria-busy', 'true');
      expect(document.activeElement).toBe(sortTrigger);
    });

    it('Should name the mobile filters dialog', async () => {
      const { getByRole, getByText } = renderWithStatus(withResults(42), {
        translations: { Filters: 'Filtros' },
      });

      fireEvent.click(getByText('Filtros', { selector: 'button' }));
      expect(getByRole('dialog', { name: 'Filtros' })).toBeInTheDocument();
    });

    it('Should announce results from within the open mobile filters dialog', async () => {
      // `aria-modal` hides the page-level region from assistive tech while the dialog is open
      const { getByRole, getByText } = renderWithStatus(withResults(42));

      fireEvent.click(getByText('Filters', { selector: 'button' }));
      const dialog = getByRole('dialog', { name: 'Filters' });

      await waitFor(() =>
        expect(within(dialog).getByRole('status')).toHaveTextContent('42 results found'),
      );
    });

    it('Should give the mobile dialog filter options their own ids, so each has a name', () => {
      // Filters render in both the sidebar and the modal; shared ids would point every
      // modal `<label for>` at the hidden sidebar checkbox
      const { container, getByRole, getByText } = renderWithStatus({
        ...withResults(42),
        filters: { facets: searchData.response.facets },
      });

      fireEvent.click(getByText('Filters', { selector: 'button' }));
      const dialog = getByRole('dialog', { name: 'Filters' });
      const ids = Array.from(container.querySelectorAll('[id]')).map((el) => el.id);

      expect(new Set(ids).size).toBe(ids.length);
      within(dialog)
        .getAllByRole('checkbox')
        .forEach((checkbox) => expect(checkbox).toHaveAccessibleName());
    });

    it('Should announce the new result count after results change', async () => {
      useCioPlp.mockReturnValue(withResults(searchData.response.totalNumResults));

      const { getByRole, rerender } = render(
        <CioPlp apiKey={DEMO_API_KEY}>
          <CioPlpGrid />
        </CioPlp>,
      );

      await waitFor(() => expect(getByRole('status')).toBeEmptyDOMElement());

      // Simulate a filter change: new response, different total
      useCioPlp.mockReturnValue(withResults(7));

      rerender(
        <CioPlp apiKey={DEMO_API_KEY}>
          <CioPlpGrid />
        </CioPlp>,
      );

      await waitFor(() => expect(getByRole('status')).toHaveTextContent('7 results found'));
    });

    it('Should announce zero results distinctly', async () => {
      useCioPlp.mockReturnValue(withResults(searchData.response.totalNumResults));

      const { getByRole, rerender } = render(
        <CioPlp apiKey={DEMO_API_KEY}>
          <CioPlpGrid />
        </CioPlp>,
      );

      await waitFor(() => expect(getByRole('status')).toBeEmptyDOMElement());

      useCioPlp.mockReturnValue(withResults(0, []));

      rerender(
        <CioPlp apiKey={DEMO_API_KEY}>
          <CioPlpGrid />
        </CioPlp>,
      );

      await waitFor(() => expect(getByRole('status')).toHaveTextContent('No results found'));
    });

    it('Should use the translations prop for announcements', async () => {
      const translations = {
        '{count} results found': '{count} resultados encontrados',
      };

      useCioPlp.mockReturnValue(withResults(searchData.response.totalNumResults));

      const { getByRole, rerender } = render(
        <CioPlp apiKey={DEMO_API_KEY} translations={translations}>
          <CioPlpGrid />
        </CioPlp>,
      );

      await waitFor(() => expect(getByRole('status')).toBeEmptyDOMElement());

      useCioPlp.mockReturnValue(withResults(7));

      rerender(
        <CioPlp apiKey={DEMO_API_KEY} translations={translations}>
          <CioPlpGrid />
        </CioPlp>,
      );

      await waitFor(() =>
        expect(getByRole('status')).toHaveTextContent('7 resultados encontrados'),
      );
    });
  });
});
