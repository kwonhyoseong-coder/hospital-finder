export type HospitalDetail = {
  id: string;
  name: string;
  roadAddress: string;
  phone: string | null;
  latitude: number | null;
  longitude: number | null;
  pediatricCapability: "CONFIRMED" | "NOT_CONFIRMED" | "UNKNOWN";
  isMoonlight: boolean | null;
  openStatus: "OPEN" | "CLOSED" | "UNKNOWN";
  regularHours: {
    dayOfWeek: 0 | 1 | 2 | 3 | 4 | 5 | 6;
    opensAt: string;
    closesAt: string;
    spansNextDay: boolean;
  }[];
  specialHours: {
    serviceDate: string;
    isClosed: boolean;
    opensAt: string | null;
    closesAt: string | null;
    spansNextDay: boolean;
  }[];
  source: { name: string; url: string; updatedAt: string | null };
};
export type HospitalDetailRepositoryInput = {
  hospitalId: string;
  at: string;
  specialFrom: string;
  specialTo: string;
};
export type HospitalDetailRepositoryResult =
  | { kind: "NOT_FOUND" }
  | {
      kind: "FOUND";
      hospital: unknown;
      regularHours: unknown;
      specialHours: unknown;
      status: unknown;
    };
export type HospitalDetailRepository = (
  input: HospitalDetailRepositoryInput,
) => Promise<HospitalDetailRepositoryResult>;
