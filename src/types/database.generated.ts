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
    PostgrestVersion: "14.15"
  }
  public: {
    Tables: {
      accounts: {
        Row: {
          account_kind: Database["public"]["Enums"]["account_kind"]
          available_balance_minor: number | null
          closed_at: string | null
          created_at: string
          credit_limit_minor: number | null
          currency_code: string
          current_balance_minor: number | null
          external_account_id: string | null
          id: string
          institution_id: string | null
          is_active: boolean
          mask_last4: string | null
          name: string
          official_name: string | null
          provider_connection_id: string | null
          scope: Database["public"]["Enums"]["financial_scope"]
          updated_at: string
          user_id: string
        }
        Insert: {
          account_kind: Database["public"]["Enums"]["account_kind"]
          available_balance_minor?: number | null
          closed_at?: string | null
          created_at?: string
          credit_limit_minor?: number | null
          currency_code?: string
          current_balance_minor?: number | null
          external_account_id?: string | null
          id?: string
          institution_id?: string | null
          is_active?: boolean
          mask_last4?: string | null
          name: string
          official_name?: string | null
          provider_connection_id?: string | null
          scope: Database["public"]["Enums"]["financial_scope"]
          updated_at?: string
          user_id: string
        }
        Update: {
          account_kind?: Database["public"]["Enums"]["account_kind"]
          available_balance_minor?: number | null
          closed_at?: string | null
          created_at?: string
          credit_limit_minor?: number | null
          currency_code?: string
          current_balance_minor?: number | null
          external_account_id?: string | null
          id?: string
          institution_id?: string | null
          is_active?: boolean
          mask_last4?: string | null
          name?: string
          official_name?: string | null
          provider_connection_id?: string | null
          scope?: Database["public"]["Enums"]["financial_scope"]
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "accounts_connection_owner_fk"
            columns: ["provider_connection_id", "user_id"]
            isOneToOne: false
            referencedRelation: "provider_connections"
            referencedColumns: ["id", "user_id"]
          },
          {
            foreignKeyName: "accounts_institution_owner_fk"
            columns: ["institution_id", "user_id"]
            isOneToOne: false
            referencedRelation: "institutions"
            referencedColumns: ["id", "user_id"]
          },
        ]
      }
      audit_events: {
        Row: {
          action: string
          actor_user_id: string | null
          entity_id: string | null
          entity_table: string
          id: string
          new_values: Json | null
          occurred_at: string
          old_values: Json | null
          request_id: string | null
          user_id: string
        }
        Insert: {
          action: string
          actor_user_id?: string | null
          entity_id?: string | null
          entity_table: string
          id?: string
          new_values?: Json | null
          occurred_at?: string
          old_values?: Json | null
          request_id?: string | null
          user_id: string
        }
        Update: {
          action?: string
          actor_user_id?: string | null
          entity_id?: string | null
          entity_table?: string
          id?: string
          new_values?: Json | null
          occurred_at?: string
          old_values?: Json | null
          request_id?: string | null
          user_id?: string
        }
        Relationships: []
      }
      balance_snapshots: {
        Row: {
          account_id: string
          available_balance_minor: number | null
          captured_at: string
          created_at: string
          credit_limit_minor: number | null
          currency_code: string
          current_balance_minor: number
          id: string
          source: Database["public"]["Enums"]["provider_kind"]
          user_id: string
        }
        Insert: {
          account_id: string
          available_balance_minor?: number | null
          captured_at: string
          created_at?: string
          credit_limit_minor?: number | null
          currency_code?: string
          current_balance_minor: number
          id?: string
          source: Database["public"]["Enums"]["provider_kind"]
          user_id: string
        }
        Update: {
          account_id?: string
          available_balance_minor?: number | null
          captured_at?: string
          created_at?: string
          credit_limit_minor?: number | null
          currency_code?: string
          current_balance_minor?: number
          id?: string
          source?: Database["public"]["Enums"]["provider_kind"]
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "balance_snapshots_account_owner_fk"
            columns: ["account_id", "user_id"]
            isOneToOne: false
            referencedRelation: "accounts"
            referencedColumns: ["id", "user_id"]
          },
        ]
      }
      categories: {
        Row: {
          category_type: string
          color: string | null
          created_at: string
          icon: string | null
          id: string
          is_archived: boolean
          name: string
          normalized_name: string | null
          parent_id: string | null
          updated_at: string
          user_id: string
        }
        Insert: {
          category_type: string
          color?: string | null
          created_at?: string
          icon?: string | null
          id?: string
          is_archived?: boolean
          name: string
          normalized_name?: string | null
          parent_id?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          category_type?: string
          color?: string | null
          created_at?: string
          icon?: string | null
          id?: string
          is_archived?: boolean
          name?: string
          normalized_name?: string | null
          parent_id?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "categories_parent_owner_fk"
            columns: ["parent_id", "user_id"]
            isOneToOne: false
            referencedRelation: "categories"
            referencedColumns: ["id", "user_id"]
          },
        ]
      }
      import_batches: {
        Row: {
          accepted_rows: number
          completed_at: string | null
          created_at: string
          duplicate_rows: number
          file_checksum: string | null
          id: string
          parser_version: string
          provider: Database["public"]["Enums"]["provider_kind"]
          provider_connection_id: string | null
          rejected_rows: number
          rollback_reason: string | null
          rolled_back_at: string | null
          source_filename: string | null
          started_at: string | null
          status: Database["public"]["Enums"]["import_status"]
          total_rows: number
          user_id: string
        }
        Insert: {
          accepted_rows?: number
          completed_at?: string | null
          created_at?: string
          duplicate_rows?: number
          file_checksum?: string | null
          id?: string
          parser_version: string
          provider: Database["public"]["Enums"]["provider_kind"]
          provider_connection_id?: string | null
          rejected_rows?: number
          rollback_reason?: string | null
          rolled_back_at?: string | null
          source_filename?: string | null
          started_at?: string | null
          status?: Database["public"]["Enums"]["import_status"]
          total_rows?: number
          user_id: string
        }
        Update: {
          accepted_rows?: number
          completed_at?: string | null
          created_at?: string
          duplicate_rows?: number
          file_checksum?: string | null
          id?: string
          parser_version?: string
          provider?: Database["public"]["Enums"]["provider_kind"]
          provider_connection_id?: string | null
          rejected_rows?: number
          rollback_reason?: string | null
          rolled_back_at?: string | null
          source_filename?: string | null
          started_at?: string | null
          status?: Database["public"]["Enums"]["import_status"]
          total_rows?: number
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "import_batches_connection_owner_fk"
            columns: ["provider_connection_id", "user_id"]
            isOneToOne: false
            referencedRelation: "provider_connections"
            referencedColumns: ["id", "user_id"]
          },
        ]
      }
      import_source_rows: {
        Row: {
          created_at: string
          disposition: Database["public"]["Enums"]["import_row_disposition"]
          error_code: string | null
          error_message: string | null
          id: string
          import_batch_id: string
          normalized_fingerprint: string | null
          row_number: number
          source_data: Json
          user_id: string
        }
        Insert: {
          created_at?: string
          disposition?: Database["public"]["Enums"]["import_row_disposition"]
          error_code?: string | null
          error_message?: string | null
          id?: string
          import_batch_id: string
          normalized_fingerprint?: string | null
          row_number: number
          source_data: Json
          user_id: string
        }
        Update: {
          created_at?: string
          disposition?: Database["public"]["Enums"]["import_row_disposition"]
          error_code?: string | null
          error_message?: string | null
          id?: string
          import_batch_id?: string
          normalized_fingerprint?: string | null
          row_number?: number
          source_data?: Json
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "import_source_rows_batch_owner_fk"
            columns: ["import_batch_id", "user_id"]
            isOneToOne: false
            referencedRelation: "import_batches"
            referencedColumns: ["id", "user_id"]
          },
        ]
      }
      institutions: {
        Row: {
          created_at: string
          id: string
          name: string
          normalized_name: string | null
          updated_at: string
          user_id: string
          website_url: string | null
        }
        Insert: {
          created_at?: string
          id?: string
          name: string
          normalized_name?: string | null
          updated_at?: string
          user_id: string
          website_url?: string | null
        }
        Update: {
          created_at?: string
          id?: string
          name?: string
          normalized_name?: string | null
          updated_at?: string
          user_id?: string
          website_url?: string | null
        }
        Relationships: []
      }
      profiles: {
        Row: {
          created_at: string
          display_name: string | null
          id: string
          updated_at: string
        }
        Insert: {
          created_at?: string
          display_name?: string | null
          id: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          display_name?: string | null
          id?: string
          updated_at?: string
        }
        Relationships: []
      }
      provider_connections: {
        Row: {
          created_at: string
          error_code: string | null
          error_message: string | null
          external_connection_id: string | null
          id: string
          institution_id: string | null
          last_synced_at: string | null
          provider: Database["public"]["Enums"]["provider_kind"]
          status: Database["public"]["Enums"]["connection_status"]
          sync_cursor: string | null
          updated_at: string
          user_id: string
        }
        Insert: {
          created_at?: string
          error_code?: string | null
          error_message?: string | null
          external_connection_id?: string | null
          id?: string
          institution_id?: string | null
          last_synced_at?: string | null
          provider: Database["public"]["Enums"]["provider_kind"]
          status?: Database["public"]["Enums"]["connection_status"]
          sync_cursor?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          error_code?: string | null
          error_message?: string | null
          external_connection_id?: string | null
          id?: string
          institution_id?: string | null
          last_synced_at?: string | null
          provider?: Database["public"]["Enums"]["provider_kind"]
          status?: Database["public"]["Enums"]["connection_status"]
          sync_cursor?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "provider_connections_institution_owner_fk"
            columns: ["institution_id", "user_id"]
            isOneToOne: false
            referencedRelation: "institutions"
            referencedColumns: ["id", "user_id"]
          },
        ]
      }
      transaction_overrides: {
        Row: {
          category_id: string | null
          created_at: string
          exclusion_reason: string | null
          id: string
          is_excluded: boolean
          merchant_name: string | null
          notes: string | null
          review_status: Database["public"]["Enums"]["review_status"]
          scope: Database["public"]["Enums"]["financial_scope"] | null
          transaction_id: string
          updated_at: string
          user_id: string
        }
        Insert: {
          category_id?: string | null
          created_at?: string
          exclusion_reason?: string | null
          id?: string
          is_excluded?: boolean
          merchant_name?: string | null
          notes?: string | null
          review_status?: Database["public"]["Enums"]["review_status"]
          scope?: Database["public"]["Enums"]["financial_scope"] | null
          transaction_id: string
          updated_at?: string
          user_id: string
        }
        Update: {
          category_id?: string | null
          created_at?: string
          exclusion_reason?: string | null
          id?: string
          is_excluded?: boolean
          merchant_name?: string | null
          notes?: string | null
          review_status?: Database["public"]["Enums"]["review_status"]
          scope?: Database["public"]["Enums"]["financial_scope"] | null
          transaction_id?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "transaction_overrides_category_owner_fk"
            columns: ["category_id", "user_id"]
            isOneToOne: false
            referencedRelation: "categories"
            referencedColumns: ["id", "user_id"]
          },
          {
            foreignKeyName: "transaction_overrides_transaction_owner_fk"
            columns: ["transaction_id", "user_id"]
            isOneToOne: false
            referencedRelation: "transactions"
            referencedColumns: ["id", "user_id"]
          },
        ]
      }
      transactions: {
        Row: {
          account_id: string
          amount_minor: number
          authorized_at: string | null
          created_at: string
          currency_code: string
          description: string
          external_transaction_id: string | null
          id: string
          import_batch_id: string | null
          import_source_row_id: string | null
          is_pending: boolean
          merchant_name: string | null
          posted_at: string | null
          provider: Database["public"]["Enums"]["provider_kind"]
          source_fingerprint: string
          source_payload: Json
          transaction_date: string
          user_id: string
        }
        Insert: {
          account_id: string
          amount_minor: number
          authorized_at?: string | null
          created_at?: string
          currency_code?: string
          description: string
          external_transaction_id?: string | null
          id?: string
          import_batch_id?: string | null
          import_source_row_id?: string | null
          is_pending?: boolean
          merchant_name?: string | null
          posted_at?: string | null
          provider: Database["public"]["Enums"]["provider_kind"]
          source_fingerprint: string
          source_payload?: Json
          transaction_date: string
          user_id: string
        }
        Update: {
          account_id?: string
          amount_minor?: number
          authorized_at?: string | null
          created_at?: string
          currency_code?: string
          description?: string
          external_transaction_id?: string | null
          id?: string
          import_batch_id?: string | null
          import_source_row_id?: string | null
          is_pending?: boolean
          merchant_name?: string | null
          posted_at?: string | null
          provider?: Database["public"]["Enums"]["provider_kind"]
          source_fingerprint?: string
          source_payload?: Json
          transaction_date?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "transactions_account_owner_fk"
            columns: ["account_id", "user_id"]
            isOneToOne: false
            referencedRelation: "accounts"
            referencedColumns: ["id", "user_id"]
          },
          {
            foreignKeyName: "transactions_batch_owner_fk"
            columns: ["import_batch_id", "user_id"]
            isOneToOne: false
            referencedRelation: "import_batches"
            referencedColumns: ["id", "user_id"]
          },
          {
            foreignKeyName: "transactions_source_row_owner_fk"
            columns: ["import_source_row_id", "user_id"]
            isOneToOne: false
            referencedRelation: "import_source_rows"
            referencedColumns: ["id", "user_id"]
          },
        ]
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      import_csv_transactions: {
        Args: {
          p_account_id: string
          p_file_checksum: string
          p_rows: Json
          p_source_filename: string
        }
        Returns: Json
      }
      rollback_csv_import: {
        Args: { p_batch_id: string; p_reason?: string }
        Returns: number
      }
    }
    Enums: {
      account_kind:
        | "checking"
        | "savings"
        | "credit_card"
        | "brokerage"
        | "retirement"
        | "cash"
        | "other"
      connection_status:
        | "active"
        | "error"
        | "disconnected"
        | "reauthorization_required"
      financial_scope: "personal" | "business"
      import_row_disposition: "pending" | "accepted" | "duplicate" | "rejected"
      import_status:
        | "pending"
        | "processing"
        | "completed"
        | "failed"
        | "rolled_back"
      provider_kind: "manual" | "csv" | "plaid"
      review_status: "unreviewed" | "reviewed" | "flagged"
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
    Enums: {
      account_kind: [
        "checking",
        "savings",
        "credit_card",
        "brokerage",
        "retirement",
        "cash",
        "other",
      ],
      connection_status: [
        "active",
        "error",
        "disconnected",
        "reauthorization_required",
      ],
      financial_scope: ["personal", "business"],
      import_row_disposition: ["pending", "accepted", "duplicate", "rejected"],
      import_status: [
        "pending",
        "processing",
        "completed",
        "failed",
        "rolled_back",
      ],
      provider_kind: ["manual", "csv", "plaid"],
      review_status: ["unreviewed", "reviewed", "flagged"],
    },
  },
} as const
