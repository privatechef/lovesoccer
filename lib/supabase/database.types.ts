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
    PostgrestVersion: "14.5"
  }
  graphql_public: {
    Tables: {
      [_ in never]: never
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      graphql: {
        Args: {
          extensions?: Json
          operationName?: string
          query?: string
          variables?: Json
        }
        Returns: Json
      }
    }
    Enums: {
      [_ in never]: never
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
  public: {
    Tables: {
      association_members: {
        Row: {
          association_id: string
          joined_at: string
          status: string
          user_id: string
        }
        Insert: {
          association_id: string
          joined_at?: string
          status?: string
          user_id: string
        }
        Update: {
          association_id?: string
          joined_at?: string
          status?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "association_members_association_id_fkey"
            columns: ["association_id"]
            isOneToOne: false
            referencedRelation: "associations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "association_members_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      associations: {
        Row: {
          branding: Json
          created_at: string | null
          id: string
          name: string
          slug: string
        }
        Insert: {
          branding?: Json
          created_at?: string | null
          id?: string
          name: string
          slug: string
        }
        Update: {
          branding?: Json
          created_at?: string | null
          id?: string
          name?: string
          slug?: string
        }
        Relationships: []
      }
      claims: {
        Row: {
          claimant_id: string
          contact: string | null
          created_at: string
          id: string
          resolved_at: string | null
          resolved_by: string | null
          role: string
          scope_id: string
          scope_type: string
          status: string
        }
        Insert: {
          claimant_id: string
          contact?: string | null
          created_at?: string
          id?: string
          resolved_at?: string | null
          resolved_by?: string | null
          role: string
          scope_id: string
          scope_type: string
          status?: string
        }
        Update: {
          claimant_id?: string
          contact?: string | null
          created_at?: string
          id?: string
          resolved_at?: string | null
          resolved_by?: string | null
          role?: string
          scope_id?: string
          scope_type?: string
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: "claims_claimant_id_fkey"
            columns: ["claimant_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "claims_resolved_by_fkey"
            columns: ["resolved_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      clubs: {
        Row: {
          association_id: string
          city: string | null
          crest_url: string | null
          founded: number | null
          id: string
          name: string
        }
        Insert: {
          association_id: string
          city?: string | null
          crest_url?: string | null
          founded?: number | null
          id?: string
          name: string
        }
        Update: {
          association_id?: string
          city?: string | null
          crest_url?: string | null
          founded?: number | null
          id?: string
          name?: string
        }
        Relationships: [
          {
            foreignKeyName: "clubs_association_id_fkey"
            columns: ["association_id"]
            isOneToOne: false
            referencedRelation: "associations"
            referencedColumns: ["id"]
          },
        ]
      }
      follows: {
        Row: {
          team_id: string
          user_id: string
        }
        Insert: {
          team_id: string
          user_id: string
        }
        Update: {
          team_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "follows_team_id_fkey"
            columns: ["team_id"]
            isOneToOne: false
            referencedRelation: "teams"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "follows_team_id_fkey"
            columns: ["team_id"]
            isOneToOne: false
            referencedRelation: "v_standings"
            referencedColumns: ["team_id"]
          },
          {
            foreignKeyName: "follows_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      free_agents: {
        Row: {
          active: boolean
          association_id: string
          created_at: string | null
          id: string
          league_id: string | null
          note: string | null
          user_id: string
        }
        Insert: {
          active?: boolean
          association_id: string
          created_at?: string | null
          id?: string
          league_id?: string | null
          note?: string | null
          user_id: string
        }
        Update: {
          active?: boolean
          association_id?: string
          created_at?: string | null
          id?: string
          league_id?: string | null
          note?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "free_agents_association_id_fkey"
            columns: ["association_id"]
            isOneToOne: false
            referencedRelation: "associations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "free_agents_league_id_fkey"
            columns: ["league_id"]
            isOneToOne: false
            referencedRelation: "leagues"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "free_agents_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      leagues: {
        Row: {
          age_min: number | null
          association_id: string
          id: string
          name: string
          season_id: string | null
          slug: string
        }
        Insert: {
          age_min?: number | null
          association_id: string
          id?: string
          name: string
          season_id?: string | null
          slug: string
        }
        Update: {
          age_min?: number | null
          association_id?: string
          id?: string
          name?: string
          season_id?: string | null
          slug?: string
        }
        Relationships: [
          {
            foreignKeyName: "leagues_association_id_fkey"
            columns: ["association_id"]
            isOneToOne: false
            referencedRelation: "associations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "leagues_season_id_fkey"
            columns: ["season_id"]
            isOneToOne: false
            referencedRelation: "seasons"
            referencedColumns: ["id"]
          },
        ]
      }
      match_events: {
        Row: {
          created_at: string | null
          created_by: string | null
          id: string
          match_id: string
          minute: number | null
          player_id: string | null
          player_name: string | null
          team_id: string | null
          type: string
        }
        Insert: {
          created_at?: string | null
          created_by?: string | null
          id?: string
          match_id: string
          minute?: number | null
          player_id?: string | null
          player_name?: string | null
          team_id?: string | null
          type: string
        }
        Update: {
          created_at?: string | null
          created_by?: string | null
          id?: string
          match_id?: string
          minute?: number | null
          player_id?: string | null
          player_name?: string | null
          team_id?: string | null
          type?: string
        }
        Relationships: [
          {
            foreignKeyName: "match_events_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "match_events_match_id_fkey"
            columns: ["match_id"]
            isOneToOne: false
            referencedRelation: "matches"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "match_events_player_id_fkey"
            columns: ["player_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "match_events_team_id_fkey"
            columns: ["team_id"]
            isOneToOne: false
            referencedRelation: "teams"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "match_events_team_id_fkey"
            columns: ["team_id"]
            isOneToOne: false
            referencedRelation: "v_standings"
            referencedColumns: ["team_id"]
          },
        ]
      }
      matches: {
        Row: {
          away_score: number | null
          away_team_id: string
          confirmed_by: string | null
          home_score: number | null
          home_team_id: string
          id: string
          kickoff_at: string | null
          league_id: string
          matchweek: number | null
          referee_id: string | null
          result_status: string
          status: string
          submitted_by: string | null
          venue_id: string | null
        }
        Insert: {
          away_score?: number | null
          away_team_id: string
          confirmed_by?: string | null
          home_score?: number | null
          home_team_id: string
          id?: string
          kickoff_at?: string | null
          league_id: string
          matchweek?: number | null
          referee_id?: string | null
          result_status?: string
          status?: string
          submitted_by?: string | null
          venue_id?: string | null
        }
        Update: {
          away_score?: number | null
          away_team_id?: string
          confirmed_by?: string | null
          home_score?: number | null
          home_team_id?: string
          id?: string
          kickoff_at?: string | null
          league_id?: string
          matchweek?: number | null
          referee_id?: string | null
          result_status?: string
          status?: string
          submitted_by?: string | null
          venue_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "matches_away_team_id_fkey"
            columns: ["away_team_id"]
            isOneToOne: false
            referencedRelation: "teams"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "matches_away_team_id_fkey"
            columns: ["away_team_id"]
            isOneToOne: false
            referencedRelation: "v_standings"
            referencedColumns: ["team_id"]
          },
          {
            foreignKeyName: "matches_confirmed_by_fkey"
            columns: ["confirmed_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "matches_home_team_id_fkey"
            columns: ["home_team_id"]
            isOneToOne: false
            referencedRelation: "teams"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "matches_home_team_id_fkey"
            columns: ["home_team_id"]
            isOneToOne: false
            referencedRelation: "v_standings"
            referencedColumns: ["team_id"]
          },
          {
            foreignKeyName: "matches_league_id_fkey"
            columns: ["league_id"]
            isOneToOne: false
            referencedRelation: "leagues"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "matches_referee_id_fkey"
            columns: ["referee_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "matches_submitted_by_fkey"
            columns: ["submitted_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "matches_venue_id_fkey"
            columns: ["venue_id"]
            isOneToOne: false
            referencedRelation: "venues"
            referencedColumns: ["id"]
          },
        ]
      }
      membership_requests: {
        Row: {
          association_id: string
          created_at: string
          decided_at: string | null
          decided_by: string | null
          id: string
          message: string | null
          player_id: string
          status: string
        }
        Insert: {
          association_id: string
          created_at?: string
          decided_at?: string | null
          decided_by?: string | null
          id?: string
          message?: string | null
          player_id: string
          status?: string
        }
        Update: {
          association_id?: string
          created_at?: string
          decided_at?: string | null
          decided_by?: string | null
          id?: string
          message?: string | null
          player_id?: string
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: "membership_requests_association_id_fkey"
            columns: ["association_id"]
            isOneToOne: false
            referencedRelation: "associations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "membership_requests_decided_by_fkey"
            columns: ["decided_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "membership_requests_player_id_fkey"
            columns: ["player_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      messages: {
        Row: {
          author_name: string | null
          body: string
          created_at: string | null
          id: string
          team_id: string
          user_id: string | null
        }
        Insert: {
          author_name?: string | null
          body: string
          created_at?: string | null
          id?: string
          team_id: string
          user_id?: string | null
        }
        Update: {
          author_name?: string | null
          body?: string
          created_at?: string | null
          id?: string
          team_id?: string
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "messages_team_id_fkey"
            columns: ["team_id"]
            isOneToOne: false
            referencedRelation: "teams"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "messages_team_id_fkey"
            columns: ["team_id"]
            isOneToOne: false
            referencedRelation: "v_standings"
            referencedColumns: ["team_id"]
          },
          {
            foreignKeyName: "messages_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          avatar_url: string | null
          country: string | null
          created_at: string
          default_association: string | null
          dob: string | null
          foot: string | null
          id: string
          name: string
          phone: string | null
          position: string | null
        }
        Insert: {
          avatar_url?: string | null
          country?: string | null
          created_at?: string
          default_association?: string | null
          dob?: string | null
          foot?: string | null
          id: string
          name?: string
          phone?: string | null
          position?: string | null
        }
        Update: {
          avatar_url?: string | null
          country?: string | null
          created_at?: string
          default_association?: string | null
          dob?: string | null
          foot?: string | null
          id?: string
          name?: string
          phone?: string | null
          position?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "profiles_default_association_fkey"
            columns: ["default_association"]
            isOneToOne: false
            referencedRelation: "associations"
            referencedColumns: ["id"]
          },
        ]
      }
      referee_assignments: {
        Row: {
          id: string
          match_id: string
          status: string
          user_id: string
        }
        Insert: {
          id?: string
          match_id: string
          status?: string
          user_id: string
        }
        Update: {
          id?: string
          match_id?: string
          status?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "referee_assignments_match_id_fkey"
            columns: ["match_id"]
            isOneToOne: false
            referencedRelation: "matches"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "referee_assignments_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      role_grants: {
        Row: {
          granted_by: string | null
          id: string
          rights: Json | null
          role: string
          scope_id: string
          scope_type: string
          user_id: string
        }
        Insert: {
          granted_by?: string | null
          id?: string
          rights?: Json | null
          role: string
          scope_id: string
          scope_type: string
          user_id: string
        }
        Update: {
          granted_by?: string | null
          id?: string
          rights?: Json | null
          role?: string
          scope_id?: string
          scope_type?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "role_grants_granted_by_fkey"
            columns: ["granted_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "role_grants_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      rsvps: {
        Row: {
          match_id: string
          status: string
          updated_at: string | null
          user_id: string
        }
        Insert: {
          match_id: string
          status: string
          updated_at?: string | null
          user_id: string
        }
        Update: {
          match_id?: string
          status?: string
          updated_at?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "rsvps_match_id_fkey"
            columns: ["match_id"]
            isOneToOne: false
            referencedRelation: "matches"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "rsvps_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      seasons: {
        Row: {
          association_id: string
          id: string
          is_current: boolean
          name: string
        }
        Insert: {
          association_id: string
          id?: string
          is_current?: boolean
          name: string
        }
        Update: {
          association_id?: string
          id?: string
          is_current?: boolean
          name?: string
        }
        Relationships: [
          {
            foreignKeyName: "seasons_association_id_fkey"
            columns: ["association_id"]
            isOneToOne: false
            referencedRelation: "associations"
            referencedColumns: ["id"]
          },
        ]
      }
      team_players: {
        Row: {
          display_name: string
          id: string
          team_id: string
          user_id: string | null
        }
        Insert: {
          display_name: string
          id?: string
          team_id: string
          user_id?: string | null
        }
        Update: {
          display_name?: string
          id?: string
          team_id?: string
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "team_players_team_id_fkey"
            columns: ["team_id"]
            isOneToOne: false
            referencedRelation: "teams"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "team_players_team_id_fkey"
            columns: ["team_id"]
            isOneToOne: false
            referencedRelation: "v_standings"
            referencedColumns: ["team_id"]
          },
          {
            foreignKeyName: "team_players_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      teams: {
        Row: {
          club_id: string | null
          crest_url: string | null
          id: string
          league_id: string
          name: string
        }
        Insert: {
          club_id?: string | null
          crest_url?: string | null
          id?: string
          league_id: string
          name: string
        }
        Update: {
          club_id?: string | null
          crest_url?: string | null
          id?: string
          league_id?: string
          name?: string
        }
        Relationships: [
          {
            foreignKeyName: "teams_club_id_fkey"
            columns: ["club_id"]
            isOneToOne: false
            referencedRelation: "clubs"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "teams_league_id_fkey"
            columns: ["league_id"]
            isOneToOne: false
            referencedRelation: "leagues"
            referencedColumns: ["id"]
          },
        ]
      }
      venues: {
        Row: {
          address: string | null
          association_id: string
          id: string
          lat: number | null
          lng: number | null
          name: string
          note: string | null
        }
        Insert: {
          address?: string | null
          association_id: string
          id?: string
          lat?: number | null
          lng?: number | null
          name: string
          note?: string | null
        }
        Update: {
          address?: string | null
          association_id?: string
          id?: string
          lat?: number | null
          lng?: number | null
          name?: string
          note?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "venues_association_id_fkey"
            columns: ["association_id"]
            isOneToOne: false
            referencedRelation: "associations"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      v_standings: {
        Row: {
          drawn: number | null
          ga: number | null
          gd: number | null
          gf: number | null
          league_id: string | null
          lost: number | null
          name: string | null
          played: number | null
          pts: number | null
          team_id: string | null
          won: number | null
        }
        Relationships: [
          {
            foreignKeyName: "teams_league_id_fkey"
            columns: ["league_id"]
            isOneToOne: false
            referencedRelation: "leagues"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Functions: {
      appoint_captain: {
        Args: { _team: string; _user: string }
        Returns: undefined
      }
      approve_claim: { Args: { _claim_id: string }; Returns: undefined }
      approve_membership_request: {
        Args: { _request: string }
        Returns: undefined
      }
      can_confirm_result: { Args: { _match: string }; Returns: boolean }
      can_manage_league: { Args: { _league: string }; Returns: boolean }
      can_resolve_claim: {
        Args: { _sid: string; _stype: string }
        Returns: boolean
      }
      confirm_result: { Args: { _match: string }; Returns: undefined }
      deputy_can: { Args: { _right: string }; Returns: boolean }
      dispute_result: { Args: { _match: string }; Returns: undefined }
      has_grant: {
        Args: { _role: string; _sid: string; _stype: string }
        Returns: boolean
      }
      is_match_referee: { Args: { _match: string }; Returns: boolean }
      is_member_of: { Args: { _assoc: string }; Returns: boolean }
      remove_captain: {
        Args: { _team: string; _user: string }
        Returns: undefined
      }
      scope_association: {
        Args: { _sid: string; _stype: string }
        Returns: string
      }
      submit_result: {
        Args: { _away: number; _home: number; _match: string }
        Returns: undefined
      }
      team_association: { Args: { _team: string }; Returns: string }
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
  graphql_public: {
    Enums: {},
  },
  public: {
    Enums: {},
  },
} as const
