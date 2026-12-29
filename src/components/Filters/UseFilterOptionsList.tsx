import { useCallback, useEffect, useMemo, useState } from 'react';
import type { FilterOptionData } from '@constructor-io/constructorio-ui-components';
import {
  PlpFacetOption,
  PlpHierarchicalFacet,
  PlpMultipleFacet,
  PlpSingleFacet,
} from '../../types';
import useOptionsList from '../../hooks/useOptionsList';
import { useCioPlpContext } from '../../hooks/useCioPlpContext';
import useOptionalId from '../../hooks/useOptionalId';
import { resolveVisualOption } from '../../utils';

interface UseFilterOptionsListPropsBase {
  modifyRequestMultipleFilter: (selectedOptions: Array<string> | null) => void;
  initialNumOptions: number;
  isCollapsed: boolean;
  /**
   * Function that takes in a PlpFacetOption and returns `true` if the option should be hidden from the final render
   * @returns boolean
   */
  isHiddenFilterOptionFn?: (option: PlpFacetOption) => boolean;
  isVisual?: boolean;
  getVisualImageUrl?: (option: PlpFacetOption) => string | undefined;
  getVisualColorHex?: (option: PlpFacetOption) => string | undefined;
  checkboxPosition?: 'left' | 'right' | 'none';
}
/** Every facet type that renders as a list of options. */
type PlpOptionFacet = PlpMultipleFacet | PlpSingleFacet | PlpHierarchicalFacet;

interface UseFilterOptionsListPropsLegacy extends UseFilterOptionsListPropsBase {
  /** @deprecated Use `facet` instead */
  multipleFacet: PlpOptionFacet;
}

interface UseFilterOptionsListPropsNew extends UseFilterOptionsListPropsBase {
  facet: PlpOptionFacet;
}

export type UseFilterOptionsListProps =
  | UseFilterOptionsListPropsLegacy
  | UseFilterOptionsListPropsNew;

export default function useFilterOptionsList(props: UseFilterOptionsListProps) {
  const {
    initialNumOptions,
    modifyRequestMultipleFilter,
    isCollapsed,
    isHiddenFilterOptionFn,
    isVisual,
    getVisualImageUrl,
    getVisualColorHex,
    checkboxPosition,
  } = props;
  const facet = 'facet' in props ? props.facet : props.multipleFacet;

  const { getIsHiddenFilterOptionField } = useCioPlpContext().itemFieldGetters;
  const isHiddenOptionFn = useCallback(
    (option: PlpFacetOption) =>
      (typeof isHiddenFilterOptionFn === 'function' && isHiddenFilterOptionFn(option)) ||
      (typeof getIsHiddenFilterOptionField === 'function' &&
        getIsHiddenFilterOptionField(option)) ||
      false,
    [isHiddenFilterOptionFn, getIsHiddenFilterOptionField],
  );

  const {
    isShowAll,
    setIsShowAll,
    optionsToRender: facetOptions,
    setOptionsToRender: setFacetOptions,
    totalFilteredOptions,
  } = useOptionsList({
    options: facet.options,
    initialNumOptions,
    isHiddenOptionFn,
    nestedOptionsKey: 'options', // Enable recursive filtering for hierarchical facet options
  });

  const [selectedOptionMap, setSelectedOptionMap] = useState<Record<string, boolean>>({});
  const listId = useOptionalId();

  /**
   * Each option filters independently: a click toggles exactly the clicked value, never the options
   * nested above or below it, so the request always carries just what is ticked. `single` facets
   * hold one value at a time, so there the click replaces whatever was applied.
   *
   * The map stays keyed by option *value* rather than by DOM id, because the value is what the
   * request carries (`filters[facetName] = [...values]`).
   */
  const onOptionSelect = (optionValue: string) => {
    const newMap: Record<string, boolean> = facet.type === 'single' ? {} : { ...selectedOptionMap };
    newMap[optionValue] = !selectedOptionMap[optionValue];

    const selectedOptions = Object.keys(newMap).filter((key) => newMap[key]);
    setSelectedOptionMap(newMap);
    modifyRequestMultipleFilter(selectedOptions.length ? selectedOptions : null);
  };

  useEffect(() => {
    const newSelectedOptionsMap: Record<string, boolean> = {};

    // Recurse into nested options so selections on hierarchical options aren't dropped
    const collectStatuses = (options: Array<PlpFacetOption>) => {
      options.forEach((option) => {
        newSelectedOptionsMap[option.value] = option.status === 'selected';

        if (option.options?.length) collectStatuses(option.options);
      });
    };
    // Statuses are read from the unfiltered facet so a filter the API reports as applied is never
    // silently dropped, even on an option this page hides.
    collectStatuses(facet.options);

    // Mirror the API as-is, so the checkboxes always match the filters the results were computed with
    setSelectedOptionMap(newSelectedOptionsMap);
  }, [facet]);

  /**
   * `facetOptions` as `FilterOptionData`. Ids are built on React's `useId`, so they are unique per
   * rendered list. Without `useId` (React < 18) options get no id: a label wraps its checkbox.
   */
  const filterOptions: Array<FilterOptionData> = useMemo(() => {
    const toFilterOptionData = (option: PlpFacetOption): FilterOptionData => {
      const visual = isVisual
        ? resolveVisualOption(option, getVisualImageUrl, getVisualColorHex)
        : null;

      return {
        // Values are unique within a facet. Encoded, so one can't add whitespace to the id
        ...(listId && { id: `${listId}/${encodeURIComponent(option.value)}` }),
        optionValue: option.value,
        displayValue: option.displayName,
        displayCountValue: option.count?.toString(),
        isChecked: selectedOptionMap[option.value] || false,
        ...(visual && { visual }),
        ...(option.options?.length && { options: option.options.map(toFilterOptionData) }),
      };
    };

    return facetOptions.map(toFilterOptionData);
  }, [facetOptions, selectedOptionMap, isVisual, getVisualImageUrl, getVisualColorHex, listId]);

  return {
    // props
    facet,
    initialNumOptions,
    modifyRequestMultipleFilter,
    isCollapsed,
    isVisual,
    getVisualImageUrl,
    getVisualColorHex,
    checkboxPosition,

    // useFilterOptionsList
    isShowAll,
    setIsShowAll,
    /** Facet options, as returned by the API and sliced by "Show All" */
    facetOptions,
    setFacetOptions,
    /** `facetOptions` mapped to the components library's `FilterOptionData` shape */
    filterOptions,
    totalFilteredOptions,
    selectedOptionMap,
    setSelectedOptionMap,
    onOptionSelect,
  };
}
