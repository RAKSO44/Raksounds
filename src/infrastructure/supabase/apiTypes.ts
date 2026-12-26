export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[];

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: '17.1';
  };
  api: {
    Tables: {
      [_ in never]: never;
    };
    Views: {
      [_ in never]: never;
    };
    Functions: {
      SP_ExperienciaObtenerPaginado: {
        Args: { p_NumeroPagina: number; p_TamanoPagina: number };
        Returns: {
          IdActividadRealizada: number;
          IdExperiencia: number;
          IdExperienciaConcepto: number;
          Puntos: number;
        }[];
      };
      SP_RespuestaObtenerPorIdActividadRealizada: {
        Args: { p_IdActividadRealizada: number[] };
        Returns: {
          DuracionMs: number;
          IdActividadRealizada: number;
          IdEjercicioTipo: number;
          IdRespuesta: number;
          IdRespuestaResultado: number;
          NumeroIntento: number;
          Posicion: number;
          TotalRepeticion: number;
        }[];
      };
      SP_TAccesoIntento_ActualizarFechaFinPausa: {
        Args: { p_FechaFinPausa: string; p_IdUsuarioAuth: string };
        Returns: {
          IdAccesoIntento: number;
        }[];
      };
      SP_TAccesoIntento_ActualizarIncremento: {
        Args: { p_IdUsuarioAuth: string };
        Returns: {
          IdAccesoIntento: number;
          TotalFallo: number;
        }[];
      };
      SP_TAccesoIntento_ActualizarReinicio: {
        Args: {
          p_FechaFinPausa: string;
          p_IdUsuarioAuth: string;
          p_TotalFallo: number;
        };
        Returns: {
          IdAccesoIntento: number;
        }[];
      };
      SP_TAccesoIntento_Insertar: {
        Args: {
          p_FechaFinPausa: string;
          p_IdUsuarioAuth: string;
          p_TotalFallo: number;
        };
        Returns: {
          IdAccesoIntento: number;
        }[];
      };
      SP_TAccesoIntento_ObtenerPorIdUsuarioAuth: {
        Args: { p_IdUsuarioAuth: string };
        Returns: {
          FechaFinPausa: string;
          IdAccesoIntento: number;
          TotalFallo: number;
        }[];
      };
      SP_TAcordeFuncion_Obtener: {
        Args: Record<PropertyKey, never>;
        Returns: {
          Codigo: string;
          IdAcordeFuncion: number;
          Nombre: string;
        }[];
      };
      SP_TAcordeTipo_Obtener: {
        Args: Record<PropertyKey, never>;
        Returns: {
          Codigo: string;
          IdAcordeTipo: number;
          Nombre: string;
        }[];
      };
      SP_TActividad_Obtener: {
        Args: Record<PropertyKey, never>;
        Returns: {
          Codigo: string;
          IdActividad: number;
          Nombre: string;
        }[];
      };
      SP_TActividadEstado_Obtener: {
        Args: Record<PropertyKey, never>;
        Returns: {
          Codigo: string;
          IdActividadEstado: number;
          Nombre: string;
        }[];
      };
      SP_TActividadRealizada_Insertar: {
        Args: {
          p_DuracionMs: number[];
          p_EsReintento: boolean[];
          p_FechaFin: string[];
          p_FechaInicio: string[];
          p_IdActividad: number[];
          p_IdActividadEstado: number[];
          p_IdentificadorLocal: string[];
          p_IdSesion: number[];
          p_Semilla: number[];
          p_TotalEjercicio: number[];
        };
        Returns: {
          IdActividadRealizada: number;
          IdentificadorLocal: string;
        }[];
      };
      SP_TActividadRealizada_ObtenerPaginado: {
        Args: { p_NumeroPagina: number; p_TamanoPagina: number };
        Returns: {
          DuracionMs: number;
          EsReintento: boolean;
          FechaFin: string;
          FechaInicio: string;
          IdActividad: number;
          IdActividadEstado: number;
          IdActividadRealizada: number;
          IdentificadorLocal: string;
          Semilla: number;
          TotalEjercicio: number;
        }[];
      };
      SP_TActividadRealizada_ObtenerPorIdentificadorLocal: {
        Args: { p_IdentificadorLocal: string[] };
        Returns: {
          IdActividadRealizada: number;
          IdentificadorLocal: string;
        }[];
      };
      SP_TEjercicioTipo_Obtener: {
        Args: Record<PropertyKey, never>;
        Returns: {
          Codigo: string;
          IdEjercicioTipo: number;
          Nombre: string;
        }[];
      };
      SP_TEscalaPracticada_Insertar: {
        Args: {
          p_DuracionMs: number[];
          p_FechaInicio: string[];
          p_IdentificadorLocal: string[];
          p_IdEscalaTipo: number[];
          p_IdNota: number[];
          p_IdSesion: number[];
          p_TotalNotaTocada: number[];
        };
        Returns: {
          IdentificadorLocal: string;
          IdEscalaPracticada: number;
        }[];
      };
      SP_TEscalaTipo_Obtener: {
        Args: Record<PropertyKey, never>;
        Returns: {
          Codigo: string;
          IdEscalaTipo: number;
          Nombre: string;
        }[];
      };
      SP_TExperiencia_Insertar: {
        Args: {
          p_IdActividadRealizada: number[];
          p_IdExperienciaConcepto: number[];
          p_Puntos: number[];
        };
        Returns: {
          IdActividadRealizada: number;
          IdExperiencia: number;
        }[];
      };
      SP_TExperienciaConcepto_Obtener: {
        Args: Record<PropertyKey, never>;
        Returns: {
          Codigo: string;
          IdExperienciaConcepto: number;
          Nombre: string;
        }[];
      };
      SP_TInstrumento_Obtener: {
        Args: Record<PropertyKey, never>;
        Returns: {
          Codigo: string;
          IdInstrumento: number;
          Nombre: string;
          Orden: number;
        }[];
      };
      SP_TIntervalo_Obtener: {
        Args: Record<PropertyKey, never>;
        Returns: {
          Codigo: string;
          IdIntervalo: number;
          Nombre: string;
        }[];
      };
      SP_TNota_Obtener: {
        Args: Record<PropertyKey, never>;
        Returns: {
          Codigo: string;
          IdNota: number;
          Nombre: string;
        }[];
      };
      SP_TPerfil_ActualizarNombreApellidos: {
        Args: { p_Apellidos: string; p_Nombre: string };
        Returns: {
          IdPerfil: number;
        }[];
      };
      SP_TPerfil_ActualizarNombreUsuario: {
        Args: { p_IdUsuarioAuth: string; p_NombreUsuario: string };
        Returns: {
          IdPerfil: number;
        }[];
      };
      SP_TPerfil_Insertar: {
        Args: {
          p_Apellidos: string;
          p_IdUsuarioAuth: string;
          p_Nombre: string;
          p_NombreUsuario: string;
        };
        Returns: {
          IdPerfil: number;
        }[];
      };
      SP_TPerfil_Obtener: {
        Args: Record<PropertyKey, never>;
        Returns: {
          Apellidos: string;
          IdPerfil: number;
          Nombre: string;
          NombreUsuario: string;
        }[];
      };
      SP_TPerfil_ObtenerPorNombreUsuario: {
        Args: { p_NombreUsuario: string };
        Returns: {
          IdPerfil: number;
          IdUsuarioAuth: string;
        }[];
      };
      SP_TPlataforma_Obtener: {
        Args: Record<PropertyKey, never>;
        Returns: {
          Codigo: string;
          IdPlataforma: number;
          Nombre: string;
        }[];
      };
      SP_TPoliticaAceptacion_Insertar: {
        Args: { p_IdPoliticaVersion: number; p_IdUsuarioAuth: string };
        Returns: {
          IdPoliticaAceptacion: number;
        }[];
      };
      SP_TPoliticaAceptacion_Obtener: {
        Args: Record<PropertyKey, never>;
        Returns: {
          FechaCreacion: string;
          IdPoliticaAceptacion: number;
          IdPoliticaVersion: number;
        }[];
      };
      SP_TPoliticaVersion_Obtener: {
        Args: Record<PropertyKey, never>;
        Returns: {
          Enlace: string;
          IdPoliticaVersion: number;
          Version: string;
        }[];
      };
      SP_TRespuesta_Insertar: {
        Args: {
          p_DuracionMs: number[];
          p_IdActividadRealizada: number[];
          p_IdEjercicioTipo: number[];
          p_IdRespuestaResultado: number[];
          p_NumeroIntento: number[];
          p_Posicion: number[];
          p_TotalRepeticion: number[];
        };
        Returns: {
          IdActividadRealizada: number;
          IdRespuesta: number;
          NumeroIntento: number;
          Posicion: number;
        }[];
      };
      SP_TRespuestaEntonacionAcorde_Insertar: {
        Args: {
          p_DesviacionCent: number[];
          p_IdAcordeFuncion: number[];
          p_IdAcordeTipo: number[];
          p_IdRespuesta: number[];
          p_Inversion: number[];
        };
        Returns: {
          IdRespuesta: number;
          IdRespuestaEntonacionAcorde: number;
        }[];
      };
      SP_TRespuestaEntonacionIntervalo_Insertar: {
        Args: {
          p_DesviacionCent: number[];
          p_IdIntervalo: number[];
          p_IdRespuesta: number[];
        };
        Returns: {
          IdRespuesta: number;
          IdRespuestaEntonacionIntervalo: number;
        }[];
      };
      SP_TRespuestaIntervalo_Insertar: {
        Args: {
          p_IdIntervalo_Correcto: number[];
          p_IdIntervalo_Elegido: number[];
          p_IdRespuesta: number[];
        };
        Returns: {
          IdRespuesta: number;
          IdRespuestaIntervalo: number;
        }[];
      };
      SP_TRespuestaLeccion_Insertar: {
        Args: {
          p_IdRespuesta: number[];
          p_RespuestaDada: string[];
          p_RespuestaEsperada: string[];
        };
        Returns: {
          IdRespuesta: number;
          IdRespuestaLeccion: number;
        }[];
      };
      SP_TRespuestaResultado_Obtener: {
        Args: Record<PropertyKey, never>;
        Returns: {
          Codigo: string;
          IdRespuestaResultado: number;
          Nombre: string;
        }[];
      };
      SP_TSesion_ActualizarFechaFin: {
        Args: { p_FechaFin: string; p_IdSesion: number };
        Returns: {
          IdSesion: number;
        }[];
      };
      SP_TSesion_Insertar: {
        Args: {
          p_FechaFin: string[];
          p_FechaInicio: string[];
          p_IdentificadorLocal: string[];
          p_IdPlataforma: number[];
          p_VersionApp: string[];
          p_ZonaHoraria: string[];
        };
        Returns: {
          IdentificadorLocal: string;
          IdSesion: number;
        }[];
      };
      SP_TSesion_ObtenerPorIdentificadorLocal: {
        Args: { p_IdentificadorLocal: string[] };
        Returns: {
          IdentificadorLocal: string;
          IdSesion: number;
        }[];
      };
      SP_TUsuarioInstrumento_Actualizar: {
        Args: { p_IdInstrumento: number[] };
        Returns: {
          IdUsuarioInstrumento: number;
        }[];
      };
      SP_TUsuarioInstrumento_Insertar: {
        Args: { p_IdInstrumento: number[] };
        Returns: {
          IdUsuarioInstrumento: number;
        }[];
      };
      SP_TUsuarioInstrumento_Obtener: {
        Args: Record<PropertyKey, never>;
        Returns: {
          IdInstrumento: number;
          IdUsuarioInstrumento: number;
        }[];
      };
      SP_UsuarioAuth_ObtenerPorCorreo: {
        Args: { p_Correo: string };
        Returns: {
          EsConfirmado: boolean;
          IdUsuarioAuth: string;
        }[];
      };
    };
    Enums: {
      [_ in never]: never;
    };
    CompositeTypes: {
      [_ in never]: never;
    };
  };
};

type DatabaseWithoutInternals = Omit<Database, '__InternalSupabase'>;

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, 'public'>];

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema['Tables'] & DefaultSchema['Views'])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions['schema']]['Tables'] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions['schema']]['Views'])
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions['schema']]['Tables'] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions['schema']]['Views'])[TableName] extends {
      Row: infer R;
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema['Tables'] & DefaultSchema['Views'])
    ? (DefaultSchema['Tables'] & DefaultSchema['Views'])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R;
      }
      ? R
      : never
    : never;

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    keyof DefaultSchema['Tables'] | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions['schema']]['Tables']
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions['schema']]['Tables'][TableName] extends {
      Insert: infer I;
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema['Tables']
    ? DefaultSchema['Tables'][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I;
      }
      ? I
      : never
    : never;

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    keyof DefaultSchema['Tables'] | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions['schema']]['Tables']
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions['schema']]['Tables'][TableName] extends {
      Update: infer U;
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema['Tables']
    ? DefaultSchema['Tables'][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U;
      }
      ? U
      : never
    : never;

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    keyof DefaultSchema['Enums'] | { schema: keyof DatabaseWithoutInternals },
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions['schema']]['Enums']
    : never) = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions['schema']]['Enums'][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema['Enums']
    ? DefaultSchema['Enums'][DefaultSchemaEnumNameOrOptions]
    : never;

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    keyof DefaultSchema['CompositeTypes'] | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions['schema']]['CompositeTypes']
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions['schema']]['CompositeTypes'][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema['CompositeTypes']
    ? DefaultSchema['CompositeTypes'][PublicCompositeTypeNameOrOptions]
    : never;

export const Constants = {
  api: {
    Enums: {},
  },
} as const;
