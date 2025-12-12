export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "13.0.5"
  }
  public: {
    Tables: {
      admins: {
        Row: {
          created_at: string
          email: string
          id: string
          password_hash: string
        }
        Insert: {
          created_at?: string
          email: string
          id?: string
          password_hash: string
        }
        Update: {
          created_at?: string
          email?: string
          id?: string
          password_hash?: string
        }
        Relationships: []
      }
      club_leaders: {
        Row: {
          club_id: string | null
          club_name: string
          created_at: string
          email: string
          id: string
          mobile_number: string
          name: string
          password_hash: string | null
          status: string
        }
        Insert: {
          club_id?: string | null
          club_name: string
          created_at?: string
          email: string
          id?: string
          mobile_number: string
          name: string
          password_hash?: string | null
          status?: string
        }
        Update: {
          club_id?: string | null
          club_name?: string
          created_at?: string
          email?: string
          id?: string
          mobile_number?: string
          name?: string
          password_hash?: string | null
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: "club_leaders_club_id_fkey"
            columns: ["club_id"]
            isOneToOne: false
            referencedRelation: "clubs"
            referencedColumns: ["id"]
          },
        ]
      }
      club_members: {
        Row: {
          club_id: string | null
          club_name: string
          created_at: string
          email: string
          id: string
          name: string
          password_hash: string | null
          status: string
          usn: string | null
          year: string
        }
        Insert: {
          club_id?: string | null
          club_name: string
          created_at?: string
          email: string
          id?: string
          name: string
          password_hash?: string | null
          status?: string
          usn?: string | null
          year: string
        }
        Update: {
          club_id?: string | null
          club_name?: string
          created_at?: string
          email?: string
          id?: string
          name?: string
          password_hash?: string | null
          status?: string
          usn?: string | null
          year?: string
        }
        Relationships: [
          {
            foreignKeyName: "club_members_club_id_fkey"
            columns: ["club_id"]
            isOneToOne: false
            referencedRelation: "clubs"
            referencedColumns: ["id"]
          },
        ]
      }
      club_updates: {
        Row: {
          club_id: string | null
          club_name: string
          content: string
          created_at: string
          id: string
          status: string
          submitted_by_id: string
          submitted_by_type: string
          update_type: string
        }
        Insert: {
          club_id?: string | null
          club_name: string
          content: string
          created_at?: string
          id?: string
          status?: string
          submitted_by_id: string
          submitted_by_type: string
          update_type: string
        }
        Update: {
          club_id?: string | null
          club_name?: string
          content?: string
          created_at?: string
          id?: string
          status?: string
          submitted_by_id?: string
          submitted_by_type?: string
          update_type?: string
        }
        Relationships: [
          {
            foreignKeyName: "club_updates_club_id_fkey"
            columns: ["club_id"]
            isOneToOne: false
            referencedRelation: "clubs"
            referencedColumns: ["id"]
          },
        ]
      }
      clubs: {
        Row: {
          achievements: string | null
          activities: string | null
          benefits: string | null
          created_at: string
          id: string
          lead_name: string | null
          name: string
          official_links: string | null
          overview: string | null
          phone_number: string | null
          updated_at: string
          what_you_learn: string | null
          who_should_join: string | null
        }
        Insert: {
          achievements?: string | null
          activities?: string | null
          benefits?: string | null
          created_at?: string
          id?: string
          lead_name?: string | null
          name: string
          official_links?: string | null
          overview?: string | null
          phone_number?: string | null
          updated_at?: string
          what_you_learn?: string | null
          who_should_join?: string | null
        }
        Update: {
          achievements?: string | null
          activities?: string | null
          benefits?: string | null
          created_at?: string
          id?: string
          lead_name?: string | null
          name?: string
          official_links?: string | null
          overview?: string | null
          phone_number?: string | null
          updated_at?: string
          what_you_learn?: string | null
          who_should_join?: string | null
        }
        Relationships: []
      }
      feedback: {
        Row: {
          comment: string | null
          created_at: string
          id: string
          rating: number
          user_name: string
        }
        Insert: {
          comment?: string | null
          created_at?: string
          id?: string
          rating: number
          user_name: string
        }
        Update: {
          comment?: string | null
          created_at?: string
          id?: string
          rating?: number
          user_name?: string
        }
        Relationships: []
      }
      upcoming_events: {
        Row: {
          club_id: string | null
          club_name: string
          created_at: string
          created_by: string | null
          description: string | null
          event_date: string | null
          id: string
          title: string
        }
        Insert: {
          club_id?: string | null
          club_name: string
          created_at?: string
          created_by?: string | null
          description?: string | null
          event_date?: string | null
          id?: string
          title: string
        }
        Update: {
          club_id?: string | null
          club_name?: string
          created_at?: string
          created_by?: string | null
          description?: string | null
          event_date?: string | null
          id?: string
          title?: string
        }
        Relationships: [
          {
            foreignKeyName: "upcoming_events_club_id_fkey"
            columns: ["club_id"]
            isOneToOne: false
            referencedRelation: "clubs"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "upcoming_events_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "club_leaders"
            referencedColumns: ["id"]
          },
        ]
      }
      users: {
        Row: {
          created_at: string
          id: string
          last_active: string
          name: string
        }
        Insert: {
          created_at?: string
          id?: string
          last_active?: string
          name: string
        }
        Update: {
          created_at?: string
          id?: string
          last_active?: string
          name?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      [_ in never]: never
    }
    Enums: {
      [_ in never]: never
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {},
  },
} as const
