import { useCallback, useState } from 'react';
import {
  PRINT_EDITION_BY_ID,
} from '../data/printEditions';
import {
  parsePrintEraEnvelope,
  STORAGE_KEYS,
} from '../storage/schemas';
import {
  readValidatedStorage,
  writeValidatedStorage,
} from '../storage/storageClient';
import type { PrintEraEdition, PrintEraId } from '../types/domain';

const DEFAULT_PRINT_ERA: PrintEraId = 'mid-century';

export interface UsePrintEraResult {
  printEra: PrintEraId;
  edition: PrintEraEdition;
  setPrintEra: (era: PrintEraId) => void;
}

export function usePrintEra(): UsePrintEraResult {
  const [printEra, setPrintEraState] = useState<PrintEraId>(() => {
    const result = readValidatedStorage(
      STORAGE_KEYS.printEra,
      parsePrintEraEnvelope,
      DEFAULT_PRINT_ERA,
    );
    return result.value;
  });

  const setPrintEra = useCallback((era: PrintEraId) => {
    setPrintEraState(era);
    writeValidatedStorage(STORAGE_KEYS.printEra, era);
  }, []);

  return {
    printEra,
    edition: PRINT_EDITION_BY_ID[printEra],
    setPrintEra,
  };
}
