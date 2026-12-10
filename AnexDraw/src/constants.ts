/**
 * Equivalent to com.mxgraph.online.Constants
 */
export const Constants = {
  /** Maximum size (in bytes) for request payloads. Default is 52428800 (50MB). */
  MAX_REQUEST_SIZE: 52428800,
  /** Maximum area for exports (10000px by 10000px). */
  MAX_AREA: 10000 * 10000,
  /** The domain where legacy images are stored. */
  IMAGE_DOMAIN: 'http://img.diagramly.com/',
} as const;
