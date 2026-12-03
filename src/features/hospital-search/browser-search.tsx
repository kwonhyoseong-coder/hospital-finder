"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useReducer,
  useRef,
} from "react";

import {
  GEOLOCATION_OPTIONS,
  LOCATION_ERROR_MESSAGES,
  mapGeolocationError,
  toMemoryLocation,
} from "@/features/hospital-search/location";
import {
  isBrowserSearchAbort,
  searchHospitalsFromBrowser,
  type BrowserSearchApi,
} from "@/features/hospital-search/search-api-client";
import { HospitalCard } from "@/features/hospital-search/hospital-card";
import {
  getMemoryLocation,
  initialSearchState,
  searchReducer,
  type MemoryLocation,
  type SearchFilters,
  type SearchState,
} from "@/features/hospital-search/search-machine";
import { SearchControls } from "@/features/hospital-search/search-controls";
import {
  captureSearchReturn,
  clearSearchReturn,
  consumeSearchReturn,
  markSearchReturnEligible,
} from "@/features/hospital-search/search-return-snapshot";

type BrowserSearchDependencies = {
  searchApi?: BrowserSearchApi;
  getGeolocation?: () => Geolocation | undefined;
  mapAdapterFactory?: unknown;
};

type InitialTransition = "location" | "filter" | "retry";

const primaryButtonClass =
  "inline-flex min-h-12 w-full items-center justify-center rounded-2xl bg-emerald-700 px-5 py-3 text-base font-bold text-white shadow-lg shadow-emerald-900/15 transition hover:bg-emerald-800 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-emerald-300 disabled:cursor-not-allowed disabled:bg-emerald-300 disabled:shadow-none sm:w-auto";

const secondaryButtonClass =
  "inline-flex min-h-11 items-center justify-center rounded-xl border border-emerald-700 px-4 py-2 text-sm font-bold text-emerald-800 transition hover:bg-emerald-50 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-emerald-200 disabled:cursor-not-allowed disabled:border-slate-300 disabled:bg-slate-100 disabled:text-slate-500";

function defaultGetGeolocation(): Geolocation | undefined {
  return typeof navigator === "undefined" ? undefined : navigator.geolocation;
}

function visibleItems(state: SearchState) {
  if (
    state.tag === "SUCCESS" ||
    state.tag === "LOADING_MORE" ||
    (state.tag === "ERROR" && state.context === "load-more")
  ) {
    return state.items;
  }
  return [];
}

export function BrowserSearch({
  dependencies,
}: {
  dependencies?: BrowserSearchDependencies;
}) {
  const [state, dispatch] = useReducer(searchReducer, initialSearchState);
  const stateRef = useRef(state);
  const mountedRef = useRef(true);
  const operationTokenRef = useRef(0);
  const activeRequestRef = useRef<AbortController | null>(null);
  const loadMoreInFlightRef = useRef(false);
  const searchApi = dependencies?.searchApi ?? searchHospitalsFromBrowser;
  const getGeolocation = dependencies?.getGeolocation ?? defaultGetGeolocation;

  useLayoutEffect(() => {
    stateRef.current = state;
  }, [state]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      const restored = consumeSearchReturn();
      if (restored) {
        dispatch({ type: "RESTORE", state: restored.state });
      }
    }, 0);
    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => {
    mountedRef.current = true;

    return () => {
      mountedRef.current = false;
      operationTokenRef.current += 1;
      activeRequestRef.current?.abort();
    };
  }, []);

  const runInitialSearch = useCallback(
    (
      location: MemoryLocation,
      filters: SearchFilters,
      transition: InitialTransition,
    ) => {
      activeRequestRef.current?.abort();
      loadMoreInFlightRef.current = false;
      const requestToken = ++operationTokenRef.current;
      const controller = new AbortController();
      activeRequestRef.current = controller;

      if (transition === "filter") {
        dispatch({ type: "FILTER_CHANGED", filters, requestToken });
      } else if (transition === "retry") {
        dispatch({ type: "RETRY_INITIAL", requestToken });
      } else {
        dispatch({
          type: "START_INITIAL",
          location,
          filters,
          requestToken,
        });
      }

      void (async () => {
        try {
          const result = await searchApi({
            location,
            filters,
            signal: controller.signal,
          });
          if (
            mountedRef.current &&
            operationTokenRef.current === requestToken &&
            !controller.signal.aborted
          ) {
            dispatch({ type: "INITIAL_SUCCEEDED", requestToken, result });
          }
        } catch (error: unknown) {
          if (
            mountedRef.current &&
            operationTokenRef.current === requestToken &&
            !controller.signal.aborted &&
            !isBrowserSearchAbort(error)
          ) {
            dispatch({ type: "INITIAL_FAILED", requestToken });
          }
        }
      })();
    },
    [searchApi],
  );

  const requestLocation = useCallback(() => {
    clearSearchReturn();
    activeRequestRef.current?.abort();
    loadMoreInFlightRef.current = false;
    const operationToken = ++operationTokenRef.current;
    dispatch({ type: "START_LOCATING", operationToken });

    const geolocation = getGeolocation();
    if (geolocation === undefined) {
      dispatch({
        type: "LOCATION_FAILED",
        operationToken,
        errorKind: "UNSUPPORTED",
      });
      return;
    }

    geolocation.getCurrentPosition(
      (position) => {
        if (
          !mountedRef.current ||
          operationTokenRef.current !== operationToken
        ) {
          return;
        }

        const location = toMemoryLocation(position);
        if (
          !Number.isFinite(location.latitude) ||
          !Number.isFinite(location.longitude) ||
          location.latitude < -90 ||
          location.latitude > 90 ||
          location.longitude < -180 ||
          location.longitude > 180
        ) {
          dispatch({
            type: "LOCATION_FAILED",
            operationToken,
            errorKind: "UNKNOWN",
          });
          return;
        }

        runInitialSearch(location, stateRef.current.filters, "location");
      },
      (error) => {
        if (
          mountedRef.current &&
          operationTokenRef.current === operationToken
        ) {
          dispatch({
            type: "LOCATION_FAILED",
            operationToken,
            errorKind: mapGeolocationError(error),
          });
        }
      },
      GEOLOCATION_OPTIONS,
    );
  }, [getGeolocation, runInitialSearch]);

  const handleFilterChange = useCallback(
    (filters: SearchFilters) => {
      const location = getMemoryLocation(stateRef.current);
      if (location === undefined) {
        dispatch({ type: "FILTER_CHANGED", filters });
        return;
      }
      runInitialSearch(location, filters, "filter");
    },
    [runInitialSearch],
  );

  const retryInitial = useCallback(() => {
    const current = stateRef.current;
    const location = getMemoryLocation(current);
    if (location !== undefined) {
      runInitialSearch(location, current.filters, "retry");
    }
  }, [runInitialSearch]);

  const clearFilters = useCallback(() => {
    const current = stateRef.current;
    const location = getMemoryLocation(current);
    const filters = { pediatric: false, moonlight: false };
    if (location !== undefined) {
      runInitialSearch(location, filters, "filter");
    }
  }, [runInitialSearch]);

  const loadMore = useCallback(() => {
    if (loadMoreInFlightRef.current) {
      return;
    }

    const current = stateRef.current;
    if (
      !(
        current.tag === "SUCCESS" ||
        (current.tag === "ERROR" && current.context === "load-more")
      ) ||
      !current.pageInfo.hasNext ||
      current.pageInfo.nextCursor === null
    ) {
      return;
    }

    loadMoreInFlightRef.current = true;
    const requestToken = ++operationTokenRef.current;
    const controller = new AbortController();
    activeRequestRef.current = controller;
    const cursor = current.pageInfo.nextCursor;
    const location = current.location;
    const filters = current.filters;
    dispatch({ type: "START_LOADING_MORE", requestToken });

    void (async () => {
      try {
        const result = await searchApi({
          location,
          filters,
          cursor,
          signal: controller.signal,
        });
        if (
          mountedRef.current &&
          operationTokenRef.current === requestToken &&
          !controller.signal.aborted
        ) {
          dispatch({ type: "LOAD_MORE_SUCCEEDED", requestToken, result });
        }
      } catch (error: unknown) {
        if (
          mountedRef.current &&
          operationTokenRef.current === requestToken &&
          !controller.signal.aborted &&
          !isBrowserSearchAbort(error)
        ) {
          dispatch({ type: "LOAD_MORE_FAILED", requestToken });
        }
      } finally {
        if (operationTokenRef.current === requestToken) {
          loadMoreInFlightRef.current = false;
        }
      }
    })();
  }, [searchApi]);

  const items = visibleItems(state);
  const resultsBusy = state.tag === "LOADING" || state.tag === "LOADING_MORE";
  const workspaceLocation =
    state.tag === "LOADING" ||
    state.tag === "SUCCESS" ||
    state.tag === "EMPTY" ||
    state.tag === "LOADING_MORE" ||
    (state.tag === "ERROR" && state.context === "load-more")
      ? state.location
      : null;
  let listFooter: ReactNode = null;

  if (state.tag === "EMPTY") {
    listFooter = (
      <div className="rounded-3xl border border-emerald-900/10 bg-white p-5 sm:p-6">
        <p className="font-bold text-emerald-950">
          주변에서 조건에 맞는 병원을 찾지 못했습니다.
        </p>
        <p className="mt-2 text-sm leading-6 text-emerald-950/65">
          진료시간은 변경될 수 있으니 방문 전 병원에 확인하세요.
        </p>
        <button
          type="button"
          onClick={
            state.filters.pediatric || state.filters.moonlight
              ? clearFilters
              : retryInitial
          }
          className={`${secondaryButtonClass} mt-4`}
        >
          {state.filters.pediatric || state.filters.moonlight
            ? "필터 해제"
            : "다시 검색"}
        </button>
      </div>
    );
  } else if (state.tag === "ERROR" && state.context === "load-more") {
    listFooter = (
      <div className="mt-4 rounded-2xl border border-rose-200 bg-rose-50 p-4">
        <p role="alert" className="text-sm font-bold text-rose-900">
          추가 병원 정보를 불러오지 못했습니다.
        </p>
        <button
          type="button"
          onClick={loadMore}
          className={`${secondaryButtonClass} mt-3`}
        >
          더 보기 다시 시도
        </button>
      </div>
    );
  } else if (state.tag === "SUCCESS" && state.pageInfo.hasNext) {
    listFooter = (
      <button
        type="button"
        onClick={loadMore}
        className={`${primaryButtonClass} mt-4`}
      >
        더 보기
      </button>
    );
  } else if (state.tag === "LOADING_MORE") {
    listFooter = (
      <button
        type="button"
        disabled
        aria-live="polite"
        className={`${primaryButtonClass} mt-4`}
      >
        불러오는 중…
      </button>
    );
  }

  return (
    <section aria-label="병원 검색" className="space-y-5">
      <SearchControls filters={state.filters} onChange={handleFilterChange} />

      {state.tag === "IDLE" ? (
        <div className="rounded-3xl border border-emerald-900/10 bg-white/75 p-5 sm:p-6">
          <p className="text-sm leading-6 text-emerald-950/70">
            버튼을 누르면 그때 위치 권한을 요청하고 반경 5km의 병원을 찾아요.
          </p>
          <button
            type="button"
            onClick={requestLocation}
            className={`${primaryButtonClass} mt-5`}
          >
            현재 위치로 병원 찾기
          </button>
        </div>
      ) : null}

      {state.tag === "LOCATING" ? (
        <p
          role="status"
          aria-live="polite"
          className="rounded-2xl bg-emerald-100 px-4 py-4 text-sm font-bold text-emerald-900"
        >
          현재 위치를 확인하고 있어요.
        </p>
      ) : null}

      {state.tag === "LOADING" ? (
        <p
          role="status"
          aria-live="polite"
          className="rounded-2xl bg-emerald-100 px-4 py-4 text-sm font-bold text-emerald-900"
        >
          주변 병원을 찾고 있어요.
        </p>
      ) : null}

      {state.tag === "ERROR" && state.context === "location" ? (
        <div className="rounded-3xl border border-rose-200 bg-rose-50 p-5">
          <p role="alert" className="font-bold text-rose-900">
            {LOCATION_ERROR_MESSAGES[state.errorKind]}
          </p>
          <p id="region-search-help" className="mt-2 text-sm text-rose-900/70">
            지역명 검색은 아직 준비 중입니다. 위치 권한을 다시 확인하거나 홈으로
            돌아갈 수 있어요.
          </p>
          <div className="mt-5 flex flex-wrap gap-3">
            <button
              type="button"
              onClick={requestLocation}
              className={secondaryButtonClass}
            >
              다시 시도
            </button>
            <button
              type="button"
              disabled
              aria-describedby="region-search-help"
              className={secondaryButtonClass}
            >
              지역으로 찾기 (준비 중)
            </button>
            <Link
              href="/"
              className="inline-flex min-h-11 items-center rounded-xl px-4 py-2 text-sm font-bold text-emerald-800 underline decoration-emerald-300 underline-offset-4 focus-visible:ring-4 focus-visible:ring-emerald-200 focus-visible:outline-none"
            >
              홈으로 돌아가기
            </Link>
          </div>
        </div>
      ) : null}

      {state.tag === "ERROR" && state.context === "initial-api" ? (
        <div className="rounded-3xl border border-rose-200 bg-rose-50 p-5">
          <p role="alert" className="font-bold text-rose-900">
            병원 정보를 불러오지 못했습니다. 잠시 후 다시 시도해 주세요.
          </p>
          <button
            type="button"
            onClick={retryInitial}
            className={`${secondaryButtonClass} mt-4`}
          >
            다시 검색
          </button>
        </div>
      ) : null}

      {workspaceLocation === null ? null : (
        <div aria-busy={resultsBusy} className="space-y-5">
          <ul aria-label="검색된 병원" className="space-y-4">
            {items.map((item) => (
              <HospitalCard
                key={item.id}
                item={item}
                onDetailActivate={() => {
                  captureSearchReturn(stateRef.current, null);
                  markSearchReturnEligible();
                }}
              />
            ))}
          </ul>
          {listFooter}
        </div>
      )}
    </section>
  );
}
