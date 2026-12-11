import { NUMPY_ENRICHMENTS_PART_1, type LabEnrichment } from "./numpy-enrichments-part1";
import { NUMPY_ENRICHMENTS_PART_2 } from "./numpy-enrichments-part2";

export const NUMPY_LAB_ENRICHMENTS: Record<string, LabEnrichment> = {
  ...NUMPY_ENRICHMENTS_PART_1,
  ...NUMPY_ENRICHMENTS_PART_2,
};
