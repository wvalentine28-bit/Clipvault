import type { AcellusApi } from '@shared/api-contract';

declare global {
  interface Window {
    api: AcellusApi;
  }
}

export {};
