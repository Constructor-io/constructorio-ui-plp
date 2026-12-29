import React from 'react';

// Looked up indirectly so bundlers don't flag the export as missing on React < 18
const reactUseId: (() => string) | undefined = (React as unknown as Record<string, any>)[
  'useId'.toString()
];

/** React's `useId` where it exists (React 18+), `undefined` on older versions. */
export default function useOptionalId(): string | undefined {
  return reactUseId ? reactUseId() : undefined;
}
