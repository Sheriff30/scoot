export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[];

export type Database = {
  scoot: {
    Tables: {
      applications: {
        Row: {
          id: string;
          job: string;
          name: string;
          email: string;
          message: string;
          at: string;
        };
        Insert: {
          id?: string;
          job: string;
          name: string;
          email: string;
          message: string;
          at?: string;
        };
        Update: {
          id?: string;
          job?: string;
          name?: string;
          email?: string;
          message?: string;
          at?: string;
        };
        Relationships: [];
      };
      cities: {
        Row: {
          slug: string;
          name_en: string;
          name_ar: string;
          country_en: string;
          country_ar: string;
          map_x: number;
          map_y: number;
          position: number;
        };
        Insert: {
          slug: string;
          name_en: string;
          name_ar: string;
          country_en: string;
          country_ar: string;
          map_x: number;
          map_y: number;
          position: number;
        };
        Update: {
          slug?: string;
          name_en?: string;
          name_ar?: string;
          country_en?: string;
          country_ar?: string;
          map_x?: number;
          map_y?: number;
          position?: number;
        };
        Relationships: [];
      };
      city_votes: {
        Row: {
          city: string;
          email: string;
          at: string;
        };
        Insert: {
          city: string;
          email: string;
          at?: string;
        };
        Update: {
          city?: string;
          email?: string;
          at?: string;
        };
        Relationships: [];
      };
      rides: {
        Row: {
          id: string;
          user_id: string;
          scooter: string;
          city: string;
          from_x: number;
          from_y: number;
          to_x: number | null;
          to_y: number | null;
          metres: number | null;
          minutes: number | null;
          cents: number | null;
          started_at: string;
          ended_at: string | null;
        };
        Insert: {
          id?: string;
          user_id: string;
          scooter: string;
          city: string;
          from_x: number;
          from_y: number;
          to_x?: number | null;
          to_y?: number | null;
          metres?: number | null;
          minutes?: number | null;
          cents?: number | null;
          started_at?: string;
          ended_at?: string | null;
        };
        Update: {
          id?: string;
          user_id?: string;
          scooter?: string;
          city?: string;
          from_x?: number;
          from_y?: number;
          to_x?: number | null;
          to_y?: number | null;
          metres?: number | null;
          minutes?: number | null;
          cents?: number | null;
          started_at?: string;
          ended_at?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: 'rides_city_fkey';
            columns: ['city'];
            isOneToOne: false;
            referencedRelation: 'cities';
            referencedColumns: ['slug'];
          },
          {
            foreignKeyName: 'rides_scooter_fkey';
            columns: ['scooter'];
            isOneToOne: false;
            referencedRelation: 'scooters';
            referencedColumns: ['code'];
          },
        ];
      };
      scooters: {
        Row: {
          code: string;
          city: string;
          x: number;
          y: number;
          battery: number;
          rider: string | null;
        };
        Insert: {
          code: string;
          city: string;
          x: number;
          y: number;
          battery: number;
          rider?: string | null;
        };
        Update: {
          code?: string;
          city?: string;
          x?: number;
          y?: number;
          battery?: number;
          rider?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: 'scooters_city_fkey';
            columns: ['city'];
            isOneToOne: false;
            referencedRelation: 'cities';
            referencedColumns: ['slug'];
          },
        ];
      };
    };
    Views: {
      [_ in never]: never;
    };
    Functions: {
      apply: {
        Args: { p_job: string; p_name: string; p_email: string; p_message: string };
        Returns: undefined;
      };
      free: {
        Args: never;
        Returns: {
          code: string;
          city: string;
          x: number;
          y: number;
          battery: number;
        }[];
      };
      park: {
        Args: { p_x: number; p_y: number };
        Returns: string;
      };
      unlock: {
        Args: { p_code: string };
        Returns: string;
      };
      vote: {
        Args: { p_city: string; p_email: string };
        Returns: number;
      };
    };
    Enums: Record<never, never>;
    CompositeTypes: Record<never, never>;
  };
};
