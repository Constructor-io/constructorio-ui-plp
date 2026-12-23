import React, { useEffect, useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import CioPlp from '../../../components/CioPlp';
import CioPlpGrid from '../../../components/CioPlpGrid';
import { DEMO_API_KEY } from '../../../constants';
import { PlpFacetOption } from '../../../types';
import { colorHexMap, COLOR_FACET_NAMES } from '../../utils/colorConstants';
import '../../../styles.css';

const defaultFilterConfigs = {
  isVisualFilterFn: (facet: { name: string }) => COLOR_FACET_NAMES.includes(facet.name),
  getVisualColorHex: (option: PlpFacetOption) => colorHexMap[option.value],
};

const meta = {
  title: 'Components/CioPlp',
  component: CioPlp,
  parameters: {
    layout: 'centered',
  },
  argTypes: {
    apiKey: {
      description: 'The index API key',
      table: {
        type: {
          summary: 'string',
        },
      },
    },
    cioClient: {
      description: 'The Constructor client instance',
      table: {
        type: {
          summary: 'Nullable<ConstructorIOClient>',
        },
      },
    },
    callbacks: {
      description: 'Callback functions',
      table: {
        type: {
          summary: 'Callbacks',
        },
      },
    },
    formatters: {
      description: 'Data formatter functions for things like price, description, etc',
      table: {
        type: {
          summary: 'Formatters',
        },
      },
    },
    itemFieldGetters: {
      description: 'Data getter functions for things like price, description, etc',
      table: {
        type: {
          summary: 'ItemFieldGetters',
        },
      },
    },
    urlHelpers: {
      description:
        'Url Helpers for getting, setting and parsing request configurations from the url.',
      table: {
        type: {
          summary: 'UrlHelpers',
        },
      },
    },
    enableSpaNavigation: {
      description:
        'When enabled, facet, sort and pagination changes update the URL with history.pushState instead of a full page reload, and the PLP fetches new results on URL changes (including browser Back / Forward). Combine with useShopifyDefaults and/or a custom urlHelpers.setUrl as described in the "SPA Navigation" usage guide.',
      table: {
        type: {
          summary: 'boolean',
        },
        defaultValue: {
          summary: 'false',
        },
      },
    },
    useShopifyDefaults: {
      description:
        'When enabled, applies Shopify default configurations for callbacks and URL helpers. This includes onAddToCart (adds to Shopify cart), onProductCardClick (navigates to product page), and setUrl (handles Shopify collection URLs). For the bundled version, also provides a default selector: #cio-plp-ui-container.',
      table: {
        type: {
          summary: 'boolean',
        },
        defaultValue: {
          summary: 'false',
        },
      },
    },
    componentOverrides: {
      description:
        'Component override functions to replace default sub-components. Supports overriding FilterGroup (header, optionsList, rangeSlider), Groups (header, breadcrumbs, optionsList) and the loading Spinner. See the Filters and Groups component stories for interactive examples.',
      table: {
        type: {
          summary: 'Partial<PlpComponentOverrides>',
        },
      },
    },
  },
} satisfies Meta<typeof CioPlp>;

export default meta;
type Story = StoryObj<typeof meta>;

function PrimaryStory({ args, defaultUrl }: any) {
  const [currentUrl, setCurrentUrl] = useState(defaultUrl);
  // This is used for reactivity, updating this key will force CioPlpGrid to re-render
  const [gridKey, setGridKey] = useState(1);

  useEffect(() => {
    setGridKey(gridKey + 1);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentUrl]);

  return (
    <CioPlp
      urlHelpers={{
        setUrl: (url) => {
          setCurrentUrl(url);
        },
        getUrl: () => currentUrl,
      }}
      {...args}>
      <CioPlpGrid
        key={gridKey}
        groupsConfigs={args.groupsConfigs}
        filterConfigs={args.filterConfigs}
        paginationConfigs={args.paginationConfigs}
      />
    </CioPlp>
  );
}

export const SearchPlp: Story = {
  render: (args) => <PrimaryStory args={args} defaultUrl={`${window.location.href}&q=shirt`} />,
  args: {
    apiKey: DEMO_API_KEY,
    filterConfigs: defaultFilterConfigs,
    paginationConfigs: {
      useAnchors: true,
    },
  },
};

export const BrowsePlp: Story = {
  render: (args) => (
    <PrimaryStory
      args={args}
      defaultUrl={`${window.location.href.replace('/iframe.html', '/group_id/1035')}`}
    />
  ),
  args: {
    apiKey: DEMO_API_KEY,
    filterConfigs: defaultFilterConfigs,
    paginationConfigs: {
      useAnchors: true,
    },
  },
};

export const GroupConfigsIsHiddenGroupFn: Story = {
  render: (args) => <PrimaryStory args={args} defaultUrl={`${window.location.href}&q=shirt`} />,
  args: {
    apiKey: DEMO_API_KEY,
    groupsConfigs: {
      isHiddenGroupFn: (group) => ['2541', '1027', '63'].includes(group.groupId),
    },
  },
};
