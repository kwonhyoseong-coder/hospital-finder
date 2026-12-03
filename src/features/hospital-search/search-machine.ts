import type {
  HospitalSearchItem,
  HospitalSearchResult,
} from "@/features/hospital-search/types";
import type { LocationErrorKind } from "@/features/hospital-search/location";

export type SearchFilters = {
  pediatric: boolean;
  moonlight: boolean;
};

export type MemoryLocation = {
  latitude: number;
  longitude: number;
};

type PageInfo = HospitalSearchResult["pageInfo"];

export type SearchState =
  | { tag: "IDLE"; filters: SearchFilters }
  | { tag: "LOCATING"; filters: SearchFilters; operationToken: number }
  | {
      tag: "LOADING";
      filters: SearchFilters;
      location: MemoryLocation;
      requestToken: number;
    }
  | {
      tag: "SUCCESS";
      filters: SearchFilters;
      location: MemoryLocation;
      items: HospitalSearchItem[];
      pageInfo: PageInfo;
    }
  | {
      tag: "EMPTY";
      filters: SearchFilters;
      location: MemoryLocation;
      pageInfo: PageInfo;
    }
  | {
      tag: "ERROR";
      context: "location";
      filters: SearchFilters;
      errorKind: LocationErrorKind;
    }
  | {
      tag: "ERROR";
      context: "initial-api";
      filters: SearchFilters;
      location: MemoryLocation;
    }
  | {
      tag: "ERROR";
      context: "load-more";
      filters: SearchFilters;
      location: MemoryLocation;
      items: HospitalSearchItem[];
      pageInfo: PageInfo;
    }
  | {
      tag: "LOADING_MORE";
      filters: SearchFilters;
      location: MemoryLocation;
      items: HospitalSearchItem[];
      pageInfo: PageInfo;
      requestToken: number;
    };

export type SearchAction =
  | {
      type: "RESTORE";
      state: Extract<SearchState, { tag: "SUCCESS" | "EMPTY" }>;
    }
  | { type: "START_LOCATING"; operationToken: number }
  | {
      type: "LOCATION_FAILED";
      operationToken: number;
      errorKind: LocationErrorKind;
    }
  | {
      type: "START_INITIAL";
      location: MemoryLocation;
      filters: SearchFilters;
      requestToken: number;
    }
  | {
      type: "INITIAL_SUCCEEDED";
      requestToken: number;
      result: HospitalSearchResult;
    }
  | { type: "INITIAL_FAILED"; requestToken: number }
  | { type: "FILTER_CHANGED"; filters: SearchFilters; requestToken?: number }
  | { type: "RETRY_INITIAL"; requestToken: number }
  | { type: "START_LOADING_MORE"; requestToken: number }
  | {
      type: "LOAD_MORE_SUCCEEDED";
      requestToken: number;
      result: HospitalSearchResult;
    }
  | { type: "LOAD_MORE_FAILED"; requestToken: number };

export const INITIAL_SEARCH_FILTERS: SearchFilters = {
  pediatric: false,
  moonlight: false,
};

export const initialSearchState: SearchState = {
  tag: "IDLE",
  filters: INITIAL_SEARCH_FILTERS,
};

function uniqueItems(
  items: readonly HospitalSearchItem[],
): HospitalSearchItem[] {
  const seen = new Set<string>();
  return items.filter((item) => {
    if (seen.has(item.id)) {
      return false;
    }
    seen.add(item.id);
    return true;
  });
}

export function getMemoryLocation(
  state: SearchState,
): MemoryLocation | undefined {
  return "location" in state ? state.location : undefined;
}

function firstPageState(
  state: SearchState,
  action: Extract<SearchAction, { type: "INITIAL_SUCCEEDED" }>,
): SearchState {
  if (state.tag !== "LOADING" || state.requestToken !== action.requestToken) {
    return state;
  }

  const items = uniqueItems(action.result.items);
  if (items.length === 0) {
    return {
      tag: "EMPTY",
      filters: state.filters,
      location: state.location,
      pageInfo: action.result.pageInfo,
    };
  }

  return {
    tag: "SUCCESS",
    filters: state.filters,
    location: state.location,
    items,
    pageInfo: action.result.pageInfo,
  };
}

export function searchReducer(
  state: SearchState,
  action: SearchAction,
): SearchState {
  switch (action.type) {
    case "RESTORE":
      return action.state;
    case "START_LOCATING":
      return {
        tag: "LOCATING",
        filters: state.filters,
        operationToken: action.operationToken,
      };
    case "LOCATION_FAILED":
      if (
        state.tag !== "LOCATING" ||
        state.operationToken !== action.operationToken
      ) {
        return state;
      }
      return {
        tag: "ERROR",
        context: "location",
        filters: state.filters,
        errorKind: action.errorKind,
      };
    case "START_INITIAL":
      return {
        tag: "LOADING",
        filters: action.filters,
        location: action.location,
        requestToken: action.requestToken,
      };
    case "INITIAL_SUCCEEDED":
      return firstPageState(state, action);
    case "INITIAL_FAILED":
      if (
        state.tag !== "LOADING" ||
        state.requestToken !== action.requestToken
      ) {
        return state;
      }
      return {
        tag: "ERROR",
        context: "initial-api",
        filters: state.filters,
        location: state.location,
      };
    case "FILTER_CHANGED": {
      const location = getMemoryLocation(state);
      if (location !== undefined && action.requestToken !== undefined) {
        return {
          tag: "LOADING",
          filters: action.filters,
          location,
          requestToken: action.requestToken,
        };
      }
      return { ...state, filters: action.filters };
    }
    case "RETRY_INITIAL": {
      const location = getMemoryLocation(state);
      if (location === undefined) {
        return state;
      }
      return {
        tag: "LOADING",
        filters: state.filters,
        location,
        requestToken: action.requestToken,
      };
    }
    case "START_LOADING_MORE":
      if (
        !(
          state.tag === "SUCCESS" ||
          (state.tag === "ERROR" && state.context === "load-more")
        ) ||
        !state.pageInfo.hasNext ||
        state.pageInfo.nextCursor === null
      ) {
        return state;
      }
      return {
        tag: "LOADING_MORE",
        filters: state.filters,
        location: state.location,
        items: state.items,
        pageInfo: state.pageInfo,
        requestToken: action.requestToken,
      };
    case "LOAD_MORE_SUCCEEDED":
      if (
        state.tag !== "LOADING_MORE" ||
        state.requestToken !== action.requestToken
      ) {
        return state;
      }
      return {
        tag: "SUCCESS",
        filters: state.filters,
        location: state.location,
        items: uniqueItems([...state.items, ...action.result.items]),
        pageInfo: action.result.pageInfo,
      };
    case "LOAD_MORE_FAILED":
      if (
        state.tag !== "LOADING_MORE" ||
        state.requestToken !== action.requestToken
      ) {
        return state;
      }
      return {
        tag: "ERROR",
        context: "load-more",
        filters: state.filters,
        location: state.location,
        items: state.items,
        pageInfo: state.pageInfo,
      };
  }
}
