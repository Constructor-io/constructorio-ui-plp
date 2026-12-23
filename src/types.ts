import React from 'react';
import type { ReactNode } from 'react';
import ConstructorIOClient from '@constructor-io/constructorio-client-javascript';
import {
  ConstructorClientOptions,
  Group as ApiGroup,
  Facet as ApiFacet,
  Result,
  SearchResponse,
  GetBrowseResultsResponse,
  VariationsMap,
  VariationsMapResponse,
  FilterExpression,
  FmtOptions,
  Nullable,
  SearchRequestType,
  SearchResponseType,
  Redirect,
  SearchParameters,
  BrowseRequestType,
  FacetOption as ApiFacetOption,
  RangeMax,
  RangeMin,
} from '@constructor-io/constructorio-client-javascript/lib/types';
import type {
  ComponentOverrideProps,
  FilterOptionData,
  FilterOptionOverride,
  SpinnerOverrides,
} from '@constructor-io/constructorio-ui-components';

/**
 * Re-exported from `@constructor-io/constructorio-ui-components` so consumers can type a
 * single-option override without depending on the components library directly.
 * - `FilterOptionData` is the shape each facet option is mapped to before it is rendered
 * - `FilterOptionOverride` is what the `filterOption` override slot accepts
 */
export type { FilterOptionData, FilterOptionOverride };

export {
  Nullable,
  ConstructorIOClient,
  SearchResponseType,
  SearchParameters,
  Redirect,
  ApiFacet,
  ApiFacetOption,
  ApiGroup,
  VariationsMapResponse,
};

export interface ApiHierarchicalFacetOption extends ApiFacetOption {
  options: Array<ApiHierarchicalFacetOption>;
  data: Record<string, any> & { parent_value: string | null };
}

export type CioClientOptions = Omit<ConstructorClientOptions, 'apiKey' | 'sendTrackingEvents'>;

export interface ItemFieldGetters {
  getPrice: (item: Item | Variation) => number;
  getSalePrice: (item: Item | Variation) => number | undefined;
  getRolloverImage: (item: Item | Variation) => string | undefined;
  getSwatchPreview: (variation: Variation) => string;
  getSwatches: (
    item: Item,
    retrievePrice: ItemFieldGetters['getPrice'],
    retrieveSwatchPreview: ItemFieldGetters['getSwatchPreview'],
    retrieveSalePrice: ItemFieldGetters['getSalePrice'],
    retrieveRolloverImage: ItemFieldGetters['getRolloverImage'],
  ) => SwatchItem[] | undefined;
  getIsHiddenGroupField: (group: PlpItemGroup) => boolean | undefined;
  getIsHiddenFilterField: (facet: PlpFacet) => boolean | undefined;
  getIsHiddenFilterOptionField: (option: PlpFacetOption) => boolean | undefined;
  getIsCollapsedFacetField: (facet: PlpFacet) => boolean | undefined;
  getItemUrl: (item: Item) => string | undefined;
}

export interface Formatters {
  formatPrice: (price?: number) => string;
}

/**
 * Translations type for internationalizing UI strings.
 * All keys are optional - any non-provided translation will fallback to English default.
 */
export type Translations = {
  // Result display
  results?: string;
  for?: string;

  // Filters
  Filters?: string;

  // Sort
  'Sort by:'?: string;
  By?: string;
  Sort?: string;

  // Groups/Categories
  Categories?: string;
  'Show All'?: string;
  'Show Less'?: string;

  // Range Filter
  from?: string;
  to?: string;

  // Product Card
  'Add to Cart'?: string;

  // Screen reader announcements (live region). `{count}` is replaced with the number of results
  'Loading results'?: string;
  'No results found'?: string;
  '1 result found'?: string;
  '{count} results found'?: string;

  // Zero Results
  "Sorry, we didn't find:"?: string;
  'Sorry, we were unable to find what you were looking for.'?: string;
  'Check for typos'?: string;
  'Use fewer keywords'?: string;
  'Broaden your search terms'?: string;
};

export interface Callbacks {
  onAddToCart?: (event: React.MouseEvent, item: Item, selectedVariation?: Variation) => void;
  onProductCardClick?: (event: React.MouseEvent, item: Item) => void;
  onProductCardMouseEnter?: (event: React.MouseEvent, item: Item) => void;
  onProductCardMouseLeave?: (event: React.MouseEvent, item: Item) => void;
  onSwatchClick?: (event: React.MouseEvent, swatch: SwatchItem) => void;
  onShowMoreSwatches?: (
    event: React.MouseEvent,
    selectedSwatch: SwatchItem | undefined,
    hiddenSwatches: SwatchItem[],
    setUrl: UrlHelpers['setUrl'],
  ) => void;
  onRedirect?: (url: string) => void;
}

interface ProductCardBaseProps {
  /**
   * Constructor's Transformed API Item Object.
   */
  item: Item;
  /**
   * Configuration options for swatch display behavior on product cards.
   * - `maxVisibleSwatches`: Maximum number of swatches to display before showing a "View more" button.
   *   When not set, all swatches are shown.
   * - `showMoreLabel`: Custom label for the "View more" button (default: "View more >").
   *   Can be a static string or a function receiving the hidden swatch count.
   */
  swatchConfigs?: SwatchConfigs;
}

/**
 * Props that will be passed to the renderProps function
 */
export interface ProductCardRenderProps extends ProductCardProps {
  /**
   * Function to format the price. Defaults to "$0.00".
   * Set globally at the CioPlp provider level.
   */
  formatPrice: (price: number) => string;
  /**
   * Object containing information about the current product, variation
   */
  productInfo: ProductInfoObject;
  /**
   * Callback to run on add-to-cart event.
   * Set globally at the CioPlp provider level.
   */
  onAddToCart: (
    event: React.MouseEvent,
    item: Item,
    revenue: number,
    selectedVariation: string,
  ) => void;
  /**
   * Callback to run on Product Card Click.
   * Set globally at the CioPlp provider level.
   */
  onClick: (event: React.MouseEvent, item: Item) => void;
  /**
   * Callback to run on Product Card Mouse Enter.
   * Set globally at the CioPlp provider level.
   */
  onMouseEnter: (event: React.MouseEvent, item: Item) => void;
  /**
   * Callback to run on Product Card Mouse Leave.
   * Set globally at the CioPlp provider level.
   */
  onMouseLeave: (event: React.MouseEvent, item: Item) => void;
  /**
   * Boolean to show/hide the rollover image.
   */
  isRolloverImageShown: boolean;
  /**
   * Data Attributes to surface on parent div of product card.
   */
  productCardCnstrcDataAttributes: CnstrcDataAttrs;
}

export type ProductCardProps = IncludeRenderProps<ProductCardBaseProps, ProductCardRenderProps>;

export interface RenderOverrides {
  productCard?: {
    renderHtml?: (props: ProductCardRenderProps) => HTMLElement | ReactNode;
  };
}

export type PlpSearchData = PlpSearchDataResults | PlpSearchDataRedirect;

export interface PlpSearchDataResults {
  resultId: string;
  request: SearchRequestType;
  rawApiResponse: SearchResponse;
  response: PlpSearchResponse;
}

export interface PlpSearchDataRedirect {
  resultId: string;
  request: SearchRequestType;
  rawApiResponse: SearchResponse;
  redirect: Redirect['redirect'];
}

export interface PlpSearchResponse {
  totalNumResults: number;
  numResultsPerPage: number;
  results: Array<Item>;
  facets: Array<PlpFacet>;
  groups: Array<PlpItemGroup>;
  sortOptions: Array<PlpSortOption>;
  refinedContent: Record<string, any>[];
}

export interface PlpSearchRedirectResponse {
  resultId: string;
  redirect: Partial<Redirect>;
}

export type DefaultQueryStringMap = {
  query: 'q';
  page: 'page';
  offset: 'offset';
  resultsPerPage: 'numResults';
  filters: 'filters';
  sortBy: 'sortBy';
  sortOrder: 'sortOrder';
  section: 'section';
};

export interface UrlHelpers {
  getUrl: () => string | undefined;
  setUrl: (newUrlWithEncodedState: string) => void;
  getStateFromUrl: (urlString: string) => RequestConfigs;
  getUrlFromState: (state: RequestConfigs, urlString: string) => string;
  defaultQueryStringMap: Readonly<DefaultQueryStringMap>;
}

export interface RequestConfigs {
  // Search
  query?: string;

  // Browse
  filterName?: string;
  filterValue?: string;

  // Others
  filters?: Record<string, PlpFilterValue>;
  sortOrder?: SortOrder;
  sortBy?: string;
  resultsPerPage?: number;
  page?: number;
  offset?: number;
  section?: string;
  fmtOptions?: FmtOptions;
  variationsMap?: VariationsMap;
  preFilterExpression?: FilterExpression;
}

export type RequestQueryParams = Omit<RequestConfigs, 'query' | 'filterName' | 'filterValue'>;

export interface PlpContextValue {
  cioClient: Nullable<ConstructorIOClient>;
  cioClientOptions: CioClientOptions;
  setCioClientOptions: React.Dispatch<CioClientOptions>;
  staticRequestConfigs: RequestConfigs;
  itemFieldGetters: ItemFieldGetters;
  formatters: Formatters;
  callbacks: Callbacks;
  urlHelpers: UrlHelpers;
  renderOverrides: RenderOverrides;
  translations?: Translations;
  componentOverrides: PlpComponentOverrides;
}

export interface PrimaryColorStyles {
  '--primary-color-h': string;
  '--primary-color-s': string;
  '--primary-color-l': string;
}

// Transformed API Responses
export type ApiItem = MakeOptional<Result, 'variations | variations_map'>;

export type Variation = Omit<
  Item,
  'variations' | 'matchedTerms' | 'isSlotted' | 'labels' | 'variationsMap' | 'itemId'
>;

export type SortOrder = 'ascending' | 'descending';

export interface Item {
  matchedTerms: Array<string>;
  isSlotted: boolean;
  labels: Record<string, unknown>;
  itemName: string;
  variations?: Variation[];
  variationsMap?: VariationsMapResponse;

  // Flattened Data Object
  itemId: string;
  description?: string;
  url?: string;
  imageUrl?: string;
  groupIds?: Array<string>;
  groups?: Array<ApiGroup>;
  facets?: Array<PlpFacet>;
  variationId?: string;

  // Remaining unmapped metadata fields
  data: Record<string, any>;

  rawResponse?: ApiItem;
}

export type PlpSortOption = {
  sortBy: string;
  sortOrder: SortOrder;
  displayName: string;
  status: string;
};

export interface SwatchItem {
  url?: string;
  itemName?: string;
  imageUrl?: string;
  price?: number;
  salePrice?: number;
  swatchPreview: string;
  variationId?: string;
  rolloverImage?: string;
}

export interface SwatchConfigs {
  /**
   * Maximum number of swatches to display before showing a "View more" button.
   * When not set, all swatches are shown.
   */
  maxVisibleSwatches?: number;
  /**
   * Custom label for the "View more" button.
   * Can be a static string or a function that receives the hidden swatch count.
   * @default "View more >"
   */
  showMoreLabel?: string | ((count: number) => string);
}

export interface PlpBrowseData {
  resultId: string;
  request: BrowseRequestType;
  rawApiResponse: GetBrowseResultsResponse;
  response: PlpBrowseResponse;
}

export interface PlpBrowseResponse extends PlpSearchResponse {}

export interface CioPlpProviderProps {
  apiKey: string;
  cioClient?: Nullable<ConstructorIOClient>;
  cioClientOptions?: Omit<ConstructorClientOptions, 'apiKey' | 'version'>;
  formatters?: Partial<Formatters>;
  callbacks?: Partial<Callbacks>;
  itemFieldGetters?: Partial<ItemFieldGetters>;
  renderOverrides?: Partial<RenderOverrides>;
  urlHelpers?: Partial<UrlHelpers>;
  initialSearchResponse?: SearchResponse;
  initialBrowseResponse?: GetBrowseResultsResponse;
  staticRequestConfigs?: Partial<RequestConfigs>;
  useShopifyDefaults?: boolean;
  translations?: Translations;
  componentOverrides?: PlpComponentOverrides;
}

export type UseSortReturn = {
  sortOptions: PlpSortOption[];
  selectedSort: PlpSortOption | null;
  changeSelectedSort: (sortOption: PlpSortOption) => void;
};

export interface ProductSwatchObject {
  swatchList: SwatchItem[] | undefined;
  selectedVariation: SwatchItem | undefined;
  selectVariation: (swatch: SwatchItem) => void;
  visibleSwatches: SwatchItem[] | undefined;
  hiddenSwatches: SwatchItem[] | undefined;
  totalSwatchCount: number;
  hasMoreSwatches: boolean;
}

export type UseProductSwatchConfigs = Pick<SwatchConfigs, 'maxVisibleSwatches'>;

export type UseProductSwatchProps = {
  item: Item;
  config?: UseProductSwatchConfigs;
};

export type UseProductSwatch = (props: UseProductSwatchProps) => ProductSwatchObject;

export interface ProductInfoObject {
  productSwatch?: ProductSwatchObject;
  itemName: string;
  itemId: string;
  itemPrice?: number;
  salePrice?: number;
  itemUrl?: string;
  itemImageUrl?: string;
  variationId?: string;
  rolloverImage?: string;
  hasSalePrice?: boolean;
}

export type UseProductInfoProps = {
  item: Item;
  swatchConfigs?: SwatchConfigs;
};

export type UseProductInfo = (props: UseProductInfoProps) => ProductInfoObject;

export interface PlpFacet {
  displayName: string;
  name: string;
  type: 'multiple' | 'range' | 'single' | 'hierarchical';
  data: any;
  hidden: boolean;
}

export interface PlpRangeFacet extends PlpFacet {
  type: 'range';
  min: number;
  max: number;
  status: any;
}

export interface PlpMultipleFacet extends PlpFacet {
  type: 'multiple';
  options: Array<PlpFacetOption>;
}

export interface PlpSingleFacet extends PlpFacet {
  type: 'single';
  options: Array<PlpFacetOption>;
}

export interface PlpHierarchicalFacet extends PlpFacet {
  type: 'hierarchical';
  options: Array<PlpHierarchicalFacetOption>;
}

export type PlpFilterValue = string | number | boolean | Array<string | boolean | number> | null;
export interface PlpFacetOption {
  status: string;
  count: number;
  displayName: string;
  value: string;
  data: Record<string, any>;
  range?: [RangeMin, RangeMax];
  options?: Array<PlpHierarchicalFacetOption>;
}

export interface PlpHierarchicalFacetOption extends PlpFacetOption {
  options: Array<PlpHierarchicalFacetOption>;
  data: Record<string, any> & { parentValue: string | null };
}

export interface PlpItemGroup {
  groupId: string;
  displayName: string;
  count: number;
  data: Record<string, any> | null;
  children: Array<PlpItemGroup>;
  parents: Pick<PlpItemGroup, 'groupId' | 'displayName'>[];
}

export type CnstrcDataAttrs = Record<`data-cnstrc-${string}` | string, string | number | boolean>;

// Type Extenders
export type PropsWithChildren<P> = P & { children?: ReactNode };
export type RenderPropsChildren<RenderProps> = ((props: RenderProps) => ReactNode) | ReactNode;

/**
 * Composes a type for a Component that accepts
 * - Props P,
 * - A children function, that takes RenderProps as its argument
 */
export type IncludeRenderProps<ComponentProps, ChildrenFunctionProps> = ComponentProps & {
  children?: ((props: ChildrenFunctionProps) => ReactNode) | React.ReactNode;
};

/**
 * Composes a type includes the original untransformed type, in the transformed one
 * - Transformed Type T,
 * - OriginalType from which T was derived
 */
export type IncludeRawResponse<TransformedType, OriginalType> = TransformedType & {
  rawResponse?: OriginalType;
};

export interface FacetConfig {
  isVisualFacet?: boolean;
  /** Whether the whole filter group renders collapsed. */
  isCollapsed?: boolean;
  checkboxPosition?: 'left' | 'right' | 'none';
  /**
   * Whether options that have nested options get a toggle that collapses their nested list.
   * Collapses branches *within* this facet's option list — unrelated to `isCollapsed`, which
   * collapses the filter group as a whole. Takes precedence over the global
   * `hierarchyCollapsible`. Defaults to `true`.
   *
   * When `false`, this facet's branches are always expanded, so `defaultHierarchyCollapsed` has no
   * effect: a branch with no toggle that started collapsed could never be opened.
   */
  hierarchyCollapsible?: boolean;
  /**
   * Whether this facet's nested option lists start collapsed rather than expanded. Initial state
   * only — the option list owns expansion from then on. Takes precedence over the global
   * `defaultHierarchyCollapsed`. Defaults to `true`.
   *
   * A branch holding a selected option still auto-expands, so an applied filter is never hidden.
   */
  defaultHierarchyCollapsed?: boolean;
}

/**
 * Given a Type T and a set of keys K (pipe-delimited string), make those keys optional.
 */
export type MakeOptional<Type, Keys extends string & keyof Partial<Type>> = Omit<Type, Keys> &
  Partial<Pick<Type, Keys>>;

/**
 * Render props passed to every FilterGroup override function.
 * Provides the full state needed to rebuild any part of a filter group.
 */
export interface FilterGroupRenderProps {
  /** The facet data for this filter group */
  facet: PlpFacet;
  /** Whether this filter group is currently collapsed */
  isCollapsed: boolean;
  /** Toggle the collapsed state */
  toggleIsCollapsed: () => void;
  /** Callback to apply a filter value for this facet */
  onFilterSelect: (value: PlpFilterValue) => void;
}

/**
 * Component override slots available on `FilterGroup`.
 *
 * Top-level `reactNode` replaces the entire `<li>` filter group element.
 * Each nested key maps to a sub-component that can be replaced via `ComponentOverrideProps<FilterGroupRenderProps>`:
 * - **header** — replaces the header button (facet name + collapse arrow)
 * - **optionsList** — replaces the `FilterOptionsList` (checkboxes + "Show All" toggle)
 * - **rangeSlider** — replaces the `FilterRangeSlider` (min/max inputs + slider track)
 *
 * `optionsList` additionally carries a `filterOption` slot, which replaces individual options
 * instead of the list around them.
 */
export type FilterGroupOverrides = ComponentOverrideProps<FilterGroupRenderProps> & {
  header?: ComponentOverrideProps<FilterGroupRenderProps>;
  optionsList?: ComponentOverrideProps<FilterGroupRenderProps> & {
    /**
     * Overrides individual options rather than the list. Either an object applied to every option
     * at every depth, or — to target one option — a function called per option that returns the
     * override for that option only, and `undefined` to leave it at its default:
     *
     * ```tsx
     * filterOption: (option) =>
     *   option.optionValue === 'Blue' ? { reactNode: () => <li>Blue!</li> } : undefined
     * ```
     *
     * The function receives the option as a `FilterOptionData` (`optionValue`,
     * `displayValue`, `displayCountValue`, `isChecked`, nested `options`), not as a
     * `PlpFacetOption`. A `reactNode` render function receives `props.children` — the option's
     * nested list — so re-emit `{props.children}` when overriding an option that has children.
     */
    filterOption?: FilterOptionOverride;
  };
  rangeSlider?: ComponentOverrideProps<FilterGroupRenderProps>;
};

export interface Breadcrumb {
  path: string;
  groupId: string;
  breadcrumb: string;
}

/**
 * Render props passed to every Groups override function.
 * Provides the full state needed to rebuild any part of the groups component.
 */
export interface GroupsRenderProps {
  /** The top-level groups data array */
  groups: PlpItemGroup[];
  /** Navigable breadcrumb trail for the current group path */
  breadcrumbs: Breadcrumb[];
  /** Display name of the current group (last breadcrumb) */
  currentPage: string | undefined;
  /** Whether the groups panel is currently collapsed */
  isCollapsed: boolean;
  /** Toggle the collapsed state */
  toggleIsCollapsed: () => void;
  /** Options after hide-filter and show-all truncation — this is what the default list renders */
  optionsToRender: PlpItemGroup[];
  /** Whether the "Show All" toggle is currently expanded */
  isShowAll: boolean;
  /** Setter for the show-all toggle */
  setIsShowAll: React.Dispatch<React.SetStateAction<boolean>>;
  /** Currently selected group id, used for checked state in the list */
  selectedGroupId: string | null | undefined;
  /** Callback to select a group option by groupId */
  onOptionSelect: (groupId: string | null) => void;
  /** Callback to navigate via breadcrumb */
  goToGroupFilter: (breadcrumb: Breadcrumb) => void;
}
/**
 * Component override slots available on `Groups`.
 *
 * Top-level `reactNode` replaces the entire groups container.
 * Each nested key maps to a sub-component that can be replaced via `ComponentOverrideProps<GroupsRenderProps>`:
 * - **header** — replaces the header button (title + collapse arrow)
 * - **breadcrumbs** — replaces the breadcrumbs navigation
 * - **optionsList** — replaces the options list (group items + "Show All" toggle)
 */
export type GroupsOverrides = ComponentOverrideProps<GroupsRenderProps> & {
  header?: ComponentOverrideProps<GroupsRenderProps>;
  breadcrumbs?: ComponentOverrideProps<GroupsRenderProps>;
  optionsList?: ComponentOverrideProps<GroupsRenderProps>;
};

export interface PlpComponentOverrides {
  filterGroup?: FilterGroupOverrides;
  groups?: GroupsOverrides;
  /**
   * Overrides for the loading `Spinner` rendered by `CioPlpGrid` while a request is in
   * flight. The legacy `CioPlpGrid` `spinner` prop takes precedence when passed.
   */
  spinner?: SpinnerOverrides;
}
