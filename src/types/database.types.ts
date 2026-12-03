/**
 * Public browser database contract.
 *
 * This deliberately excludes service-role, ETL, staging, ledger, lease,
 * recovery, admission, and administrative database objects. It is a reviewed
 * projection of the generated contract, not a replacement database schema.
 */
export type Database = {
  public: {
    Tables: {
      hospital_regular_hours: {
        Row: {
          closes_at: string;
          day_of_week: number;
          hospital_id: string;
          opens_at: string;
          spans_next_day: boolean;
        };
        Insert: never;
        Update: never;
        Relationships: [];
      };
      hospital_special_hours: {
        Row: {
          closes_at: string | null;
          hospital_id: string;
          is_closed: boolean;
          opens_at: string | null;
          service_date: string;
          spans_next_day: boolean;
        };
        Insert: never;
        Update: never;
        Relationships: [];
      };
      hospitals: {
        Row: {
          address: string;
          id: string;
          is_moonlight: boolean | null;
          latitude: number | null;
          longitude: number | null;
          name: string;
          pediatric_capability: Database["public"]["Enums"]["pediatric_capability"];
          phone: string | null;
          source_name: string;
          source_updated_at: string | null;
          source_url: string;
        };
        Insert: never;
        Update: never;
        Relationships: [];
      };
    };
    Views: { [_ in never]: never };
    Functions: {
      hospital_operating_status_at: {
        Args: { p_at?: string; p_hospital_id: string };
        Returns: Database["public"]["Enums"]["hospital_operating_status"];
      };
      search_hospitals: {
        Args: {
          p_at?: string;
          p_cursor_distance_meters?: number;
          p_cursor_id?: string;
          p_latitude: number;
          p_longitude: number;
          p_moonlight?: boolean;
          p_pediatric?: boolean;
          p_radius_meters: number;
          p_result_limit?: number;
        };
        // This is the exact generated RPC signature. Browser repositories apply
        // stricter runtime schemas and a nullable result projection before UI use.
        Returns: {
          address: string;
          distance_meters: number;
          id: string;
          is_moonlight: boolean;
          latitude: number;
          longitude: number;
          moonlight_source: string;
          moonlight_verified_at: string;
          name: string;
          operating_status: Database["public"]["Enums"]["hospital_operating_status"];
          pediatric_capability: Database["public"]["Enums"]["pediatric_capability"];
          pediatric_source: string;
          pediatric_verified_at: string;
          phone: string;
          source_id: string;
          source_name: string;
          source_updated_at: string;
          source_url: string;
        }[];
      };
    };
    Enums: {
      hospital_operating_status: "OPEN" | "CLOSED" | "UNKNOWN";
      pediatric_capability: "CONFIRMED" | "NOT_CONFIRMED" | "UNKNOWN";
    };
    CompositeTypes: { [_ in never]: never };
  };
};
