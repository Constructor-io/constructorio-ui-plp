import React, { useState } from 'react';
import {
  GetBrowseResultsResponse,
  SearchResponse,
} from '@constructor-io/constructorio-client-javascript/lib/types';
import { Spinner } from '@constructor-io/constructorio-ui-components';
import ProductCard from '../ProductCard';
import Filters from '../Filters';
import Groups, { GroupsProps } from '../Groups';
import FiltersIcon from '../Filters/FiltersIcon';
import MobileModal from '../MobileModal';
import Sort from '../Sort';
import Pagination from '../Pagination';
import ZeroResults from './ZeroResults/ZeroResults';
import LiveRegion from '../LiveRegion';
import AnnouncementContext from '../LiveRegion/AnnouncementContext';
import { RequestStatus } from './reducer';
import { IncludeRenderProps, SwatchConfigs } from '../../types';
import { isPlpSearchDataRedirect } from '../../utils';
import { useCioPlpContext } from '../../hooks/useCioPlpContext';
import { PaginationProps } from '../Pagination/Pagination';
import { UseSortProps } from '../../hooks/useSort';
import { UseFilterProps } from '../../hooks/useFilter';
import useCioPlp from '../../hooks/useCioPlp';
import useResultsAnnouncement from '../../hooks/useResultsAnnouncement';
import Breadcrumbs from '../Breadcrumbs';
import { translate } from '../../utils/helpers';

export type CioPlpGridProps = {
  initialSearchResponse?: SearchResponse;
  initialBrowseResponse?: GetBrowseResultsResponse;
  spinner?: React.ReactNode;
  /**
   * Used to set `windowSize` of `pages` array. Can also override `resultsPerPage` set at the Provider-level.
   * Set `useAnchors: true` to render pagination as `<a href>` links for SEO crawlability.
   * Note: `useAnchors` will be removed in v2 and anchor-based rendering will become the default.
   */
  paginationConfigs?: Omit<PaginationProps, 'totalNumResults'>;
  /**
   * No configurations available yet.
   */
  sortConfigs?: Omit<UseSortProps, 'sortOptions'>;
  /**
   * Configuration options for the Filters component.
   * - `sliderStep`: Global slider step for all range facets.
   * - `facetSliderSteps`: Per-facet slider step configuration.
   * - `defaultCollapsed`: When true, all filter groups render collapsed by default.
   * - `perFacetConfigs`: Per-facet configuration overrides (e.g. `{ color: { isCollapsed: true } }`).
   */
  filterConfigs?: Omit<UseFilterProps, 'facets'>;
  /**
   * Configuration options for the Groups component.
   * - `initialNumOptions`: Number of group options to show initially (default: 5).
   *   Remaining options are hidden under "Show All" button.
   * - `isCollapsed`: Whether the groups section starts collapsed (default: false).
   * - `title`: Custom title for the groups section (default: "Categories").
   * - `hideGroups`: Whether to hide the groups component entirely (default: false).
   */
  groupsConfigs?: Omit<GroupsProps, 'groups'>;
  /**
   * Configuration options for swatch display behavior on product cards.
   * - `maxVisibleSwatches`: Maximum number of swatches to display before showing a "View more" button.
   *   When not set, all swatches are shown.
   * - `showMoreLabel`: Custom label for the "View more" button (default: "View more >").
   *   Can be a static string or a function receiving the hidden swatch count.
   */
  swatchConfigs?: SwatchConfigs;
};

export type CioPlpGridWithRenderProps = IncludeRenderProps<
  CioPlpGridProps,
  ReturnType<typeof useCioPlp>
>;

export default function CioPlpGrid(props: CioPlpGridWithRenderProps) {
  const {
    spinner,
    initialSearchResponse,
    initialBrowseResponse,
    filterConfigs,
    sortConfigs,
    paginationConfigs,
    groupsConfigs,
    swatchConfigs,
    children,
  } = props;
  const [isFilterOpen, setIsFilterOpen] = useState(false);

  const plpData = useCioPlp({
    initialSearchResponse,
    initialBrowseResponse,
  });

  const {
    isSearchPage,
    isBrowsePage,
    searchQuery,
    browseFilterValue,
    data,
    status,
    filters,
    sort,
    plpContainerCnstrcDataAttributes,
  } = plpData;

  const {
    callbacks: { onRedirect = (redirectUrl) => window.location.replace(redirectUrl) },
    translations,
    componentOverrides,
  } = useCioPlpContext();

  const announcement = useResultsAnnouncement({ status, data, translations });

  if (isPlpSearchDataRedirect(data)) {
    const redirectUrl = data.redirect.data.url;

    if (onRedirect) {
      onRedirect(redirectUrl);
    }

    return null;
  }

  if (!isSearchPage && !isBrowsePage) {
    // Render Zero results page in the case where no query is provided
    // TODO: Allow customers to override default page
    // The live region stays mounted here too, so a later navigation into results can
    // still be announced.
    return (
      <>
        <LiveRegion message={announcement} />
        <ZeroResults />
      </>
    );
  }

  let renderHeader;

  if (isSearchPage) {
    renderHeader = (
      <span className='cio-products-header-title'>
        <b>{data?.response?.totalNumResults}</b> {translate('results', translations)}
        {searchQuery && (
          <>
            &nbsp;{translate('for', translations)} <b>&quot;{searchQuery}&quot;</b>
          </>
        )}
      </span>
    );
  } else if (isBrowsePage && data?.request.browse_filter_name === 'group_id') {
    renderHeader = (
      <Breadcrumbs groups={data?.response.groups || []} filterValue={browseFilterValue || ''} />
    );
  }

  return (
    <AnnouncementContext.Provider value={announcement}>
      {/* Mounted above the status branches so the region exists in the DOM from first
          render. Assistive tech only announces changes to an already-present region. */}
      <LiveRegion message={announcement} />
      {typeof children === 'function' ? (
        children(plpData)
      ) : (
        <>
          {status === RequestStatus.FETCHING &&
            (spinner || (
              <div className='cio-plp-loading'>
                {/* Hidden from assistive tech: LiveRegion already announces loading, and the
                    spinner's own role='status' would be a second, untranslated announcement */}
                <Spinner
                  aria-hidden='true'
                  size='lg'
                  data-testid='cio-spinner'
                  componentOverrides={componentOverrides?.spinner}
                />
              </div>
            ))}
          {/* Previous results stay mounted while fetching so keyboard focus isn't lost */}
          {data && (
            <>
              {data.response?.results?.length ? (
                <div
                  className='cio-plp-grid'
                  aria-busy={status === RequestStatus.FETCHING || undefined}>
                  <div className='cio-filters-container cio-large-screen-only'>
                    {isSearchPage && <Groups groups={data.response.groups} {...groupsConfigs} />}
                    <Filters facets={filters.facets} {...filterConfigs} />
                  </div>
                  <div className='cio-products-container' {...plpContainerCnstrcDataAttributes}>
                    <div className='cio-products-header-container'>
                      <div className='cio-mobile-products-header-wrapper cio-mobile-only'>
                        {renderHeader}
                      </div>
                      <div className='cio-products-header-wrapper'>
                        <button
                          type='button'
                          className='cio-filters-modal-button cio-mobile-only'
                          onClick={() => setIsFilterOpen(!isFilterOpen)}>
                          {FiltersIcon}
                          {translate('Filters', translations)}
                        </button>
                        <span className='cio-large-screen-only'>{renderHeader}</span>
                        <Sort sortOptions={sort.sortOptions} isOpen={false} {...sortConfigs} />
                      </div>
                    </div>

                    <div className='cio-product-tiles-container'>
                      <MobileModal
                        isOpen={isFilterOpen}
                        setIsOpen={setIsFilterOpen}
                        label={translate('Filters', translations)}>
                        {isSearchPage && (
                          <Groups groups={data.response.groups} {...groupsConfigs} />
                        )}
                        <Filters facets={filters.facets} {...filterConfigs} />
                      </MobileModal>

                      {data.response?.results?.map((item) => (
                        <div className='cio-product-tile' key={item.itemId}>
                          <ProductCard
                            key={item.itemId}
                            item={item}
                            swatchConfigs={swatchConfigs}
                          />
                        </div>
                      ))}
                    </div>

                    <div className='cio-pagination-container'>
                      <Pagination
                        totalNumResults={data.response.totalNumResults}
                        resultsPerPage={data.response.numResultsPerPage}
                        {...paginationConfigs}
                      />
                    </div>
                  </div>
                </div>
              ) : (
                <div {...plpContainerCnstrcDataAttributes}>
                  <ZeroResults />
                </div>
              )}
            </>
          )}
        </>
      )}
    </AnnouncementContext.Provider>
  );
}
