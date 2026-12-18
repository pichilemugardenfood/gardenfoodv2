/**
 * GENERADO con `pnpm datos:tipos` (supabase gen types, esquema public). No
 * editar a mano: se cambia la base con una migración y se regenera.
 */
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
    PostgrestVersion: "17.1"
  }
  public: {
    Tables: {
      aprende_leccion_especie: {
        Row: {
          especie_id: string
          leccion_id: string
        }
        ComputedFields: never
        Insert: {
          especie_id: string
          leccion_id: string
        }
        Update: {
          especie_id?: string
          leccion_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "aprende_leccion_especie_especie_id_fkey"
            columns: ["especie_id"]
            isOneToOne: false
            referencedRelation: "dim_especies"
            referencedColumns: ["especie_id"]
          },
          {
            foreignKeyName: "aprende_leccion_especie_leccion_id_fkey"
            columns: ["leccion_id"]
            isOneToOne: false
            referencedRelation: "aprende_lecciones"
            referencedColumns: ["leccion_id"]
          },
        ]
      }
      aprende_lecciones: {
        Row: {
          fuente: string
          ilustracion: string
          leccion_id: string
          mision: string
          modulo_id: string
          orden: number
          titulo: string
        }
        ComputedFields: never
        Insert: {
          fuente: string
          ilustracion: string
          leccion_id: string
          mision: string
          modulo_id: string
          orden: number
          titulo: string
        }
        Update: {
          fuente?: string
          ilustracion?: string
          leccion_id?: string
          mision?: string
          modulo_id?: string
          orden?: number
          titulo?: string
        }
        Relationships: [
          {
            foreignKeyName: "aprende_lecciones_modulo_id_fkey"
            columns: ["modulo_id"]
            isOneToOne: false
            referencedRelation: "aprende_modulos"
            referencedColumns: ["modulo_id"]
          },
        ]
      }
      aprende_modulos: {
        Row: {
          modulo_id: string
          nivel_id: string
          orden: number
          libre: boolean
          semana: number | null
          tipo: string
          titulo: string
        }
        ComputedFields: never
        Insert: {
          modulo_id: string
          nivel_id: string
          orden: number
          libre?: boolean
          semana?: number | null
          tipo: string
          titulo: string
        }
        Update: {
          modulo_id?: string
          nivel_id?: string
          orden?: number
          libre?: boolean
          semana?: number | null
          tipo?: string
          titulo?: string
        }
        Relationships: [
          {
            foreignKeyName: "aprende_modulos_nivel_id_fkey"
            columns: ["nivel_id"]
            isOneToOne: false
            referencedRelation: "aprende_niveles"
            referencedColumns: ["nivel_id"]
          },
        ]
      }
      aprende_niveles: {
        Row: {
          bajada: string
          nivel_id: string
          nombre: string
          orden: number
        }
        ComputedFields: never
        Insert: {
          bajada: string
          nivel_id: string
          nombre: string
          orden: number
        }
        Update: {
          bajada?: string
          nivel_id?: string
          nombre?: string
          orden?: number
        }
        Relationships: []
      }
      aprende_preguntas: {
        Row: {
          correcta: number
          leccion_id: string
          n: number
          opciones: string[]
          por_que: string
          pregunta: string
          tarjeta_n: number
        }
        ComputedFields: never
        Insert: {
          correcta: number
          leccion_id: string
          n: number
          opciones: string[]
          por_que: string
          pregunta: string
          tarjeta_n: number
        }
        Update: {
          correcta?: number
          leccion_id?: string
          n?: number
          opciones?: string[]
          por_que?: string
          pregunta?: string
          tarjeta_n?: number
        }
        Relationships: [
          {
            foreignKeyName: "aprende_preguntas_leccion_id_tarjeta_n_fkey"
            columns: ["leccion_id", "tarjeta_n"]
            isOneToOne: false
            referencedRelation: "aprende_tarjetas"
            referencedColumns: ["leccion_id", "n"]
          },
        ]
      }
      aprende_tarjetas: {
        Row: {
          ilustracion: string
          leccion_id: string
          n: number
          parrafos: string[]
        }
        ComputedFields: never
        Insert: {
          ilustracion: string
          leccion_id: string
          n: number
          parrafos: string[]
        }
        Update: {
          ilustracion?: string
          leccion_id?: string
          n?: number
          parrafos?: string[]
        }
        Relationships: [
          {
            foreignKeyName: "aprende_tarjetas_leccion_id_fkey"
            columns: ["leccion_id"]
            isOneToOne: false
            referencedRelation: "aprende_lecciones"
            referencedColumns: ["leccion_id"]
          },
        ]
      }
      cat_fert_casero: {
        Row: {
          calcio_pct: number | null
          como_pedirlo_y_cuidar: string | null
          etiqueta: string | null
          g_por_cucharada: number | null
          k_pct: number | null
          magnesio_pct: number | null
          n_pct: number | null
          p_pct: number | null
          producto: string
          se_reparte: string | null
        }
        ComputedFields: never
        Insert: {
          calcio_pct?: number | null
          como_pedirlo_y_cuidar?: string | null
          etiqueta?: string | null
          g_por_cucharada?: number | null
          k_pct?: number | null
          magnesio_pct?: number | null
          n_pct?: number | null
          p_pct?: number | null
          producto: string
          se_reparte?: string | null
        }
        Update: {
          calcio_pct?: number | null
          como_pedirlo_y_cuidar?: string | null
          etiqueta?: string | null
          g_por_cucharada?: number | null
          k_pct?: number | null
          magnesio_pct?: number | null
          n_pct?: number | null
          p_pct?: number | null
          producto?: string
          se_reparte?: string | null
        }
        Relationships: []
      }
      dim_comunas: {
        Row: {
          comuna: string | null
          comuna_id: string
          criterio_asignacion: string | null
          cut: number | null
          lat: number
          lng: number
          nota_cut: string | null
          origen_zona_agro: string | null
          origen_zona_riego: string | null
          region: string | null
          zona_agro_id: number
          zona_riego_id: string | null
        }
        ComputedFields: never
        Insert: {
          comuna?: string | null
          comuna_id: string
          criterio_asignacion?: string | null
          cut?: number | null
          lat: number
          lng: number
          nota_cut?: string | null
          origen_zona_agro?: string | null
          origen_zona_riego?: string | null
          region?: string | null
          zona_agro_id: number
          zona_riego_id?: string | null
        }
        Update: {
          comuna?: string | null
          comuna_id?: string
          criterio_asignacion?: string | null
          cut?: number | null
          lat?: number
          lng?: number
          nota_cut?: string | null
          origen_zona_agro?: string | null
          origen_zona_riego?: string | null
          region?: string | null
          zona_agro_id?: number
          zona_riego_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "dim_comunas_region_fkey"
            columns: ["region"]
            isOneToOne: false
            referencedRelation: "dim_regiones"
            referencedColumns: ["region"]
          },
          {
            foreignKeyName: "dim_comunas_zona_agro_id_fkey"
            columns: ["zona_agro_id"]
            isOneToOne: false
            referencedRelation: "dim_zonas_agro"
            referencedColumns: ["zona_agro_id"]
          },
          {
            foreignKeyName: "dim_comunas_zona_riego_id_fkey"
            columns: ["zona_riego_id"]
            isOneToOne: false
            referencedRelation: "dim_zonas_riego"
            referencedColumns: ["zona_riego_id"]
          },
        ]
      }
      dim_edad: {
        Row: {
          anos_max: number | null
          anos_min: number | null
          edad: string | null
          edad_n: number
          factor_dias: number | null
          factor_litros: number | null
        }
        ComputedFields: never
        Insert: {
          anos_max?: number | null
          anos_min?: number | null
          edad?: string | null
          edad_n: number
          factor_dias?: number | null
          factor_litros?: number | null
        }
        Update: {
          anos_max?: number | null
          anos_min?: number | null
          edad?: string | null
          edad_n?: number
          factor_dias?: number | null
          factor_litros?: number | null
        }
        Relationships: []
      }
      dim_edad_nutricion: {
        Row: {
          anos_max: number | null
          anos_min: number | null
          edad_nutricion_id: string
          factor_nutricion: number | null
          tramo: string | null
        }
        ComputedFields: never
        Insert: {
          anos_max?: number | null
          anos_min?: number | null
          edad_nutricion_id: string
          factor_nutricion?: number | null
          tramo?: string | null
        }
        Update: {
          anos_max?: number | null
          anos_min?: number | null
          edad_nutricion_id?: string
          factor_nutricion?: number | null
          tramo?: string | null
        }
        Relationships: []
      }
      dim_especies: {
        Row: {
          dificultad: string
          alias_riego: string
          copa_ref_m: number | null
          especie: string | null
          especie_id: string
          grupo: string | null
          nombre_cientifico: string | null
          nombre_en_excel_riego: string | null
          rendimiento_ref_kg_pl: number | null
          riego_mantencion_l: number | null
        }
        ComputedFields: never
        Insert: {
          dificultad?: string
          alias_riego: string
          copa_ref_m?: number | null
          especie?: string | null
          especie_id: string
          grupo?: string | null
          nombre_cientifico?: string | null
          nombre_en_excel_riego?: string | null
          rendimiento_ref_kg_pl?: number | null
          riego_mantencion_l?: number | null
        }
        Update: {
          dificultad?: string
          alias_riego?: string
          copa_ref_m?: number | null
          especie?: string | null
          especie_id?: string
          grupo?: string | null
          nombre_cientifico?: string | null
          nombre_en_excel_riego?: string | null
          rendimiento_ref_kg_pl?: number | null
          riego_mantencion_l?: number | null
        }
        Relationships: []
      }
      dim_etapas: {
        Row: {
          codigo_etapa: string
          kc_referencial: string | null
          lo_que_ve: string | null
        }
        ComputedFields: never
        Insert: {
          codigo_etapa: string
          kc_referencial?: string | null
          lo_que_ve?: string | null
        }
        Update: {
          codigo_etapa?: string
          kc_referencial?: string | null
          lo_que_ve?: string | null
        }
        Relationships: []
      }
      dim_humedad: {
        Row: {
          factor_control: number | null
          factor_riego: number | null
          humedad_n: number
          nivel: string | null
          pct_max: number | null
          pct_min: number | null
          que_significa: string | null
          se_ve_fina: string | null
          se_ve_gruesa: string | null
          se_ve_media: string | null
          se_ve_mod_gruesa: string | null
        }
        ComputedFields: never
        Insert: {
          factor_control?: number | null
          factor_riego?: number | null
          humedad_n: number
          nivel?: string | null
          pct_max?: number | null
          pct_min?: number | null
          que_significa?: string | null
          se_ve_fina?: string | null
          se_ve_gruesa?: string | null
          se_ve_media?: string | null
          se_ve_mod_gruesa?: string | null
        }
        Update: {
          factor_control?: number | null
          factor_riego?: number | null
          humedad_n?: number
          nivel?: string | null
          pct_max?: number | null
          pct_min?: number | null
          que_significa?: string | null
          se_ve_fina?: string | null
          se_ve_gruesa?: string | null
          se_ve_media?: string | null
          se_ve_mod_gruesa?: string | null
        }
        Relationships: []
      }
      dim_macrozonas: {
        Row: {
          factor_cao: number | null
          factor_k2o: number | null
          factor_mgo: number | null
          factor_n: number | null
          factor_p2o5: number | null
          macrozona: string | null
          macrozona_id: string
          orden: number
          parcialidades_min_ano: number | null
          por_que: string | null
        }
        ComputedFields: never
        Insert: {
          factor_cao?: number | null
          factor_k2o?: number | null
          factor_mgo?: number | null
          factor_n?: number | null
          factor_p2o5?: number | null
          macrozona?: string | null
          macrozona_id: string
          orden: number
          parcialidades_min_ano?: number | null
          por_que?: string | null
        }
        Update: {
          factor_cao?: number | null
          factor_k2o?: number | null
          factor_mgo?: number | null
          factor_n?: number | null
          factor_p2o5?: number | null
          macrozona?: string | null
          macrozona_id?: string
          orden?: number
          parcialidades_min_ano?: number | null
          por_que?: string | null
        }
        Relationships: []
      }
      dim_meses: {
        Row: {
          abrev: string | null
          mes: string | null
          mes_n: number
        }
        ComputedFields: never
        Insert: {
          abrev?: string | null
          mes?: string | null
          mes_n: number
        }
        Update: {
          abrev?: string | null
          mes?: string | null
          mes_n?: number
        }
        Relationships: []
      }
      dim_regiones: {
        Row: {
          macrozona_id: string
          nombre_corto: string
          orden: number
          origen_macrozona: string | null
          region: string
        }
        ComputedFields: never
        Insert: {
          macrozona_id: string
          nombre_corto: string
          orden: number
          origen_macrozona?: string | null
          region: string
        }
        Update: {
          macrozona_id?: string
          nombre_corto?: string
          orden?: number
          origen_macrozona?: string | null
          region?: string
        }
        Relationships: [
          {
            foreignKeyName: "dim_regiones_macrozona_fkey"
            columns: ["macrozona_id"]
            isOneToOne: false
            referencedRelation: "dim_macrozonas"
            referencedColumns: ["macrozona_id"]
          },
        ]
      }
      dim_suelos: {
        Row: {
          agua_max_mm_m: number | null
          agua_min_mm_m: number | null
          como_manejarlo: string | null
          como_se_siente: string | null
          factor_suelo: number | null
          nombres_usda: string | null
          suelo: string | null
          suelo_id: string
        }
        ComputedFields: never
        Insert: {
          agua_max_mm_m?: number | null
          agua_min_mm_m?: number | null
          como_manejarlo?: string | null
          como_se_siente?: string | null
          factor_suelo?: number | null
          nombres_usda?: string | null
          suelo?: string | null
          suelo_id: string
        }
        Update: {
          agua_max_mm_m?: number | null
          agua_min_mm_m?: number | null
          como_manejarlo?: string | null
          como_se_siente?: string | null
          factor_suelo?: number | null
          nombres_usda?: string | null
          suelo?: string | null
          suelo_id?: string
        }
        Relationships: []
      }
      dim_zonas_agro: {
        Row: {
          estacion_agromet: string | null
          region: string | null
          tipo_clima: string | null
          zona_agro: string | null
          zona_agro_id: number
        }
        ComputedFields: never
        Insert: {
          estacion_agromet?: string | null
          region?: string | null
          tipo_clima?: string | null
          zona_agro?: string | null
          zona_agro_id: number
        }
        Update: {
          estacion_agromet?: string | null
          region?: string | null
          tipo_clima?: string | null
          zona_agro?: string | null
          zona_agro_id?: number
        }
        Relationships: [
          {
            foreignKeyName: "dim_zonas_agro_region_fkey"
            columns: ["region"]
            isOneToOne: false
            referencedRelation: "dim_regiones"
            referencedColumns: ["region"]
          },
        ]
      }
      dim_zonas_riego: {
        Row: {
          desfase_meses: number | null
          donde_queda: string | null
          eto_verano_max: number | null
          eto_verano_min: number | null
          eto_verano_mm_dia: string | null
          factor_clima: number | null
          que_significa: string | null
          zona_riego: string | null
          zona_riego_id: string
        }
        ComputedFields: never
        Insert: {
          desfase_meses?: number | null
          donde_queda?: string | null
          eto_verano_max?: number | null
          eto_verano_min?: number | null
          eto_verano_mm_dia?: string | null
          factor_clima?: number | null
          que_significa?: string | null
          zona_riego?: string | null
          zona_riego_id: string
        }
        Update: {
          desfase_meses?: number | null
          donde_queda?: string | null
          eto_verano_max?: number | null
          eto_verano_min?: number | null
          eto_verano_mm_dia?: string | null
          factor_clima?: number | null
          que_significa?: string | null
          zona_riego?: string | null
          zona_riego_id?: string
        }
        Relationships: []
      }
      especies_bc: {
        Row: {
          categoria: string | null
          compatible_maceta: string | null
          compatible_patio: string | null
          dificultad: string | null
          distancia_plantacion: string | null
          enfermedades_principales: string | null
          epoca_plantacion: string | null
          especie_id: string
          exposicion_solar: string | null
          ficha_cosecha_cuando: string | null
          ficha_cosecha_senal: string | null
          ficha_cosecha_tecnica: string | null
          ficha_fuente: string | null
          ficha_postcosecha: string | null
          ficha_rendimiento: string | null
          grupo_plantacion: string | null
          horas_frio: string | null
          nivel_mantenimiento: string | null
          observaciones: string | null
          ph: string | null
          plagas_principales: string | null
          referencias: string | null
          requerimiento_hidrico: string | null
          t_limite_ficha: string | null
          temp_maxima: string | null
          temp_minima: string | null
          tiempo_hasta_produccion: string | null
          tipo_suelo: string | null
        }
        ComputedFields: never
        Insert: {
          categoria?: string | null
          compatible_maceta?: string | null
          compatible_patio?: string | null
          dificultad?: string | null
          distancia_plantacion?: string | null
          enfermedades_principales?: string | null
          epoca_plantacion?: string | null
          especie_id: string
          exposicion_solar?: string | null
          ficha_cosecha_cuando?: string | null
          ficha_cosecha_senal?: string | null
          ficha_cosecha_tecnica?: string | null
          ficha_fuente?: string | null
          ficha_postcosecha?: string | null
          ficha_rendimiento?: string | null
          grupo_plantacion?: string | null
          horas_frio?: string | null
          nivel_mantenimiento?: string | null
          observaciones?: string | null
          ph?: string | null
          plagas_principales?: string | null
          referencias?: string | null
          requerimiento_hidrico?: string | null
          t_limite_ficha?: string | null
          temp_maxima?: string | null
          temp_minima?: string | null
          tiempo_hasta_produccion?: string | null
          tipo_suelo?: string | null
        }
        Update: {
          categoria?: string | null
          compatible_maceta?: string | null
          compatible_patio?: string | null
          dificultad?: string | null
          distancia_plantacion?: string | null
          enfermedades_principales?: string | null
          epoca_plantacion?: string | null
          especie_id?: string
          exposicion_solar?: string | null
          ficha_cosecha_cuando?: string | null
          ficha_cosecha_senal?: string | null
          ficha_cosecha_tecnica?: string | null
          ficha_fuente?: string | null
          ficha_postcosecha?: string | null
          ficha_rendimiento?: string | null
          grupo_plantacion?: string | null
          horas_frio?: string | null
          nivel_mantenimiento?: string | null
          observaciones?: string | null
          ph?: string | null
          plagas_principales?: string | null
          referencias?: string | null
          requerimiento_hidrico?: string | null
          t_limite_ficha?: string | null
          temp_maxima?: string | null
          temp_minima?: string | null
          tiempo_hasta_produccion?: string | null
          tipo_suelo?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "especies_bc_especie_id_fkey"
            columns: ["especie_id"]
            isOneToOne: true
            referencedRelation: "dim_especies"
            referencedColumns: ["especie_id"]
          },
        ]
      }
      especies_ficha_bd20: {
        Row: {
          clima_ideal: string | null
          especie_id: string
          polinizacion: string | null
          primera_cosecha: string | null
          tamano_adulto: string | null
          variedades: string | null
          vida_productiva: string | null
        }
        ComputedFields: never
        Insert: {
          clima_ideal?: string | null
          especie_id: string
          polinizacion?: string | null
          primera_cosecha?: string | null
          tamano_adulto?: string | null
          variedades?: string | null
          vida_productiva?: string | null
        }
        Update: {
          clima_ideal?: string | null
          especie_id?: string
          polinizacion?: string | null
          primera_cosecha?: string | null
          tamano_adulto?: string | null
          variedades?: string | null
          vida_productiva?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "especies_ficha_bd20_especie_id_fkey"
            columns: ["especie_id"]
            isOneToOne: true
            referencedRelation: "dim_especies"
            referencedColumns: ["especie_id"]
          },
        ]
      }
      fact_aptitud_comuna: {
        Row: {
          aptitud: string
          comuna_id: string
          especie_id: string
          razon: string
        }
        ComputedFields: never
        Insert: {
          aptitud: string
          comuna_id: string
          especie_id: string
          razon: string
        }
        Update: {
          aptitud?: string
          comuna_id?: string
          especie_id?: string
          razon?: string
        }
        Relationships: [
          {
            foreignKeyName: "fact_aptitud_comuna_comuna_id_fkey"
            columns: ["comuna_id"]
            isOneToOne: false
            referencedRelation: "dim_comunas"
            referencedColumns: ["comuna_id"]
          },
          {
            foreignKeyName: "fact_aptitud_comuna_especie_id_fkey"
            columns: ["especie_id"]
            isOneToOne: false
            referencedRelation: "dim_especies"
            referencedColumns: ["especie_id"]
          },
        ]
      }
      fact_clima_comuna: {
        Row: {
          altitud_m: number
          comuna_id: string
          dias_sobre_30: number
          grados_dia_sep_abr: number
          heladas_dias_ano: number
          heladas_sep_oct: number
          horas_frio_may_ago: number
          influencia_mar: number
          nota_precision: string | null
          tmax_enero: number
          tmin_julio: number
          tmin_peor_10_anos: number
          tmin_tipica_ano: number
          unidades_frio_utah: number
        }
        ComputedFields: never
        Insert: {
          altitud_m: number
          comuna_id: string
          dias_sobre_30: number
          grados_dia_sep_abr: number
          heladas_dias_ano: number
          heladas_sep_oct: number
          horas_frio_may_ago: number
          influencia_mar: number
          nota_precision?: string | null
          tmax_enero: number
          tmin_julio: number
          tmin_peor_10_anos: number
          tmin_tipica_ano: number
          unidades_frio_utah: number
        }
        Update: {
          altitud_m?: number
          comuna_id?: string
          dias_sobre_30?: number
          grados_dia_sep_abr?: number
          heladas_dias_ano?: number
          heladas_sep_oct?: number
          horas_frio_may_ago?: number
          influencia_mar?: number
          nota_precision?: string | null
          tmax_enero?: number
          tmin_julio?: number
          tmin_peor_10_anos?: number
          tmin_tipica_ano?: number
          unidades_frio_utah?: number
        }
        Relationships: [
          {
            foreignKeyName: "fact_clima_comuna_comuna_id_fkey"
            columns: ["comuna_id"]
            isOneToOne: true
            referencedRelation: "dim_comunas"
            referencedColumns: ["comuna_id"]
          },
        ]
      }
      fact_clima_zona: {
        Row: {
          fuente: string | null
          heladas_dias_max: number | null
          heladas_dias_min: number | null
          horas_frio_max: number | null
          horas_frio_min: number | null
          horas_sol_anual: string | null
          lluvia_invierno_mm: string | null
          lluvia_verano_mm: string | null
          nota_vacios: string | null
          nubosidad_pct: string | null
          precipitacion_anual_mm: number | null
          probabilidad_helada_pct: string | null
          riesgo_sequia: string | null
          t_max_enero_c: number | null
          t_media_anual_c: string | null
          t_media_mensual_c: string | null
          t_min_absoluta_c: number | null
          t_min_absoluta_nota: string | null
          t_min_julio_c: number | null
          zona_agro_id: number
        }
        ComputedFields: never
        Insert: {
          fuente?: string | null
          heladas_dias_max?: number | null
          heladas_dias_min?: number | null
          horas_frio_max?: number | null
          horas_frio_min?: number | null
          horas_sol_anual?: string | null
          lluvia_invierno_mm?: string | null
          lluvia_verano_mm?: string | null
          nota_vacios?: string | null
          nubosidad_pct?: string | null
          precipitacion_anual_mm?: number | null
          probabilidad_helada_pct?: string | null
          riesgo_sequia?: string | null
          t_max_enero_c?: number | null
          t_media_anual_c?: string | null
          t_media_mensual_c?: string | null
          t_min_absoluta_c?: number | null
          t_min_absoluta_nota?: string | null
          t_min_julio_c?: number | null
          zona_agro_id: number
        }
        Update: {
          fuente?: string | null
          heladas_dias_max?: number | null
          heladas_dias_min?: number | null
          horas_frio_max?: number | null
          horas_frio_min?: number | null
          horas_sol_anual?: string | null
          lluvia_invierno_mm?: string | null
          lluvia_verano_mm?: string | null
          nota_vacios?: string | null
          nubosidad_pct?: string | null
          precipitacion_anual_mm?: number | null
          probabilidad_helada_pct?: string | null
          riesgo_sequia?: string | null
          t_max_enero_c?: number | null
          t_media_anual_c?: string | null
          t_media_mensual_c?: string | null
          t_min_absoluta_c?: number | null
          t_min_absoluta_nota?: string | null
          t_min_julio_c?: number | null
          zona_agro_id?: number
        }
        Relationships: [
          {
            foreignKeyName: "fact_clima_zona_zona_agro_id_fkey"
            columns: ["zona_agro_id"]
            isOneToOne: true
            referencedRelation: "dim_zonas_agro"
            referencedColumns: ["zona_agro_id"]
          },
        ]
      }
      fact_consejos: {
        Row: {
          consejo: string | null
          en_ficha: boolean
          especie_id: string
          fuente: string | null
          n: number
        }
        ComputedFields: never
        Insert: {
          consejo?: string | null
          en_ficha?: boolean
          especie_id: string
          fuente?: string | null
          n: number
        }
        Update: {
          consejo?: string | null
          en_ficha?: boolean
          especie_id?: string
          fuente?: string | null
          n?: number
        }
        Relationships: [
          {
            foreignKeyName: "fact_consejos_especie_id_fkey"
            columns: ["especie_id"]
            isOneToOne: false
            referencedRelation: "dim_especies"
            referencedColumns: ["especie_id"]
          },
        ]
      }
      fact_fenologia: {
        Row: {
          brotacion: string | null
          caida_hojas: string | null
          clave: string
          cosecha: string | null
          cosecha_fin: string | null
          cosecha_inicio: string | null
          cuaja: string | null
          especie_id: string | null
          floracion: string | null
          macrozona_id: string | null
          meses_despierta: string | null
          meses_engorda: string | null
          meses_recupera: string | null
          nota: string | null
          nota_fertilizacion: string | null
          veces_ano_goteo: number | null
          veces_ano_suelo: number | null
          viable: string | null
        }
        ComputedFields: never
        Insert: {
          brotacion?: string | null
          caida_hojas?: string | null
          clave: string
          cosecha?: string | null
          cosecha_fin?: string | null
          cosecha_inicio?: string | null
          cuaja?: string | null
          especie_id?: string | null
          floracion?: string | null
          macrozona_id?: string | null
          meses_despierta?: string | null
          meses_engorda?: string | null
          meses_recupera?: string | null
          nota?: string | null
          nota_fertilizacion?: string | null
          veces_ano_goteo?: number | null
          veces_ano_suelo?: number | null
          viable?: string | null
        }
        Update: {
          brotacion?: string | null
          caida_hojas?: string | null
          clave?: string
          cosecha?: string | null
          cosecha_fin?: string | null
          cosecha_inicio?: string | null
          cuaja?: string | null
          especie_id?: string | null
          floracion?: string | null
          macrozona_id?: string | null
          meses_despierta?: string | null
          meses_engorda?: string | null
          meses_recupera?: string | null
          nota?: string | null
          nota_fertilizacion?: string | null
          veces_ano_goteo?: number | null
          veces_ano_suelo?: number | null
          viable?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "fact_fenologia_especie_id_fkey"
            columns: ["especie_id"]
            isOneToOne: false
            referencedRelation: "dim_especies"
            referencedColumns: ["especie_id"]
          },
          {
            foreignKeyName: "fact_fenologia_macrozona_id_fkey"
            columns: ["macrozona_id"]
            isOneToOne: false
            referencedRelation: "dim_macrozonas"
            referencedColumns: ["macrozona_id"]
          },
        ]
      }
      fact_fert_programa: {
        Row: {
          ca_g_cada_vez: number | null
          ca_g_periodo: number | null
          ca_producto: string | null
          ca_veces: number | null
          cada_dias: number
          clave: string
          especie_id: string | null
          k_g_cada_vez: number | null
          k_g_periodo: number | null
          k_producto: string | null
          k_veces: number | null
          macrozona_id: string | null
          meses: string | null
          mg_g_cada_vez: number | null
          mg_g_periodo: number | null
          mg_producto: string | null
          mg_veces: number | null
          n_g_cada_vez: number | null
          n_g_periodo: number | null
          n_producto: string | null
          n_veces: number | null
          p_g_cada_vez: number | null
          p_g_periodo: number | null
          p_producto: string | null
          p_veces: number | null
          periodo: string | null
          periodo_n: number | null
          sistema: string | null
          veces: number | null
        }
        ComputedFields: never
        Insert: {
          ca_g_cada_vez?: number | null
          ca_g_periodo?: number | null
          ca_producto?: string | null
          ca_veces?: number | null
          cada_dias: number
          clave: string
          especie_id?: string | null
          k_g_cada_vez?: number | null
          k_g_periodo?: number | null
          k_producto?: string | null
          k_veces?: number | null
          macrozona_id?: string | null
          meses?: string | null
          mg_g_cada_vez?: number | null
          mg_g_periodo?: number | null
          mg_producto?: string | null
          mg_veces?: number | null
          n_g_cada_vez?: number | null
          n_g_periodo?: number | null
          n_producto?: string | null
          n_veces?: number | null
          p_g_cada_vez?: number | null
          p_g_periodo?: number | null
          p_producto?: string | null
          p_veces?: number | null
          periodo?: string | null
          periodo_n?: number | null
          sistema?: string | null
          veces?: number | null
        }
        Update: {
          ca_g_cada_vez?: number | null
          ca_g_periodo?: number | null
          ca_producto?: string | null
          ca_veces?: number | null
          cada_dias?: number
          clave?: string
          especie_id?: string | null
          k_g_cada_vez?: number | null
          k_g_periodo?: number | null
          k_producto?: string | null
          k_veces?: number | null
          macrozona_id?: string | null
          meses?: string | null
          mg_g_cada_vez?: number | null
          mg_g_periodo?: number | null
          mg_producto?: string | null
          mg_veces?: number | null
          n_g_cada_vez?: number | null
          n_g_periodo?: number | null
          n_producto?: string | null
          n_veces?: number | null
          p_g_cada_vez?: number | null
          p_g_periodo?: number | null
          p_producto?: string | null
          p_veces?: number | null
          periodo?: string | null
          periodo_n?: number | null
          sistema?: string | null
          veces?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "fact_fert_programa_especie_id_fkey"
            columns: ["especie_id"]
            isOneToOne: false
            referencedRelation: "dim_especies"
            referencedColumns: ["especie_id"]
          },
          {
            foreignKeyName: "fact_fert_programa_macrozona_id_fkey"
            columns: ["macrozona_id"]
            isOneToOne: false
            referencedRelation: "dim_macrozonas"
            referencedColumns: ["macrozona_id"]
          },
        ]
      }
      fact_ficha_fertilizacion: {
        Row: {
          donde: string | null
          dosis: string | null
          especie_id: string
          etapa: string | null
          mes: string | null
          n: number
          por_que_fisiologico: string | null
          producto: string | null
        }
        ComputedFields: never
        Insert: {
          donde?: string | null
          dosis?: string | null
          especie_id: string
          etapa?: string | null
          mes?: string | null
          n: number
          por_que_fisiologico?: string | null
          producto?: string | null
        }
        Update: {
          donde?: string | null
          dosis?: string | null
          especie_id?: string
          etapa?: string | null
          mes?: string | null
          n?: number
          por_que_fisiologico?: string | null
          producto?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "fact_ficha_fertilizacion_especie_id_fkey"
            columns: ["especie_id"]
            isOneToOne: false
            referencedRelation: "dim_especies"
            referencedColumns: ["especie_id"]
          },
        ]
      }
      fact_ficha_riego: {
        Row: {
          especie_id: string
          etapa: string | null
          frecuencia: string | null
          meses: string | null
          n: number
          por_que_fisiologico: string | null
          senal_visual: string | null
          volumen: string | null
        }
        ComputedFields: never
        Insert: {
          especie_id: string
          etapa?: string | null
          frecuencia?: string | null
          meses?: string | null
          n: number
          por_que_fisiologico?: string | null
          senal_visual?: string | null
          volumen?: string | null
        }
        Update: {
          especie_id?: string
          etapa?: string | null
          frecuencia?: string | null
          meses?: string | null
          n?: number
          por_que_fisiologico?: string | null
          senal_visual?: string | null
          volumen?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "fact_ficha_riego_especie_id_fkey"
            columns: ["especie_id"]
            isOneToOne: false
            referencedRelation: "dim_especies"
            referencedColumns: ["especie_id"]
          },
        ]
      }
      fact_poda: {
        Row: {
          cuando: string | null
          en_ficha: boolean
          error_frecuente: string | null
          especie_id: string
          fuente: string | null
          herramienta: string | null
          n: number
          por_que: string | null
          que_cortar: string | null
          tipo_poda: string | null
        }
        ComputedFields: never
        Insert: {
          cuando?: string | null
          en_ficha?: boolean
          error_frecuente?: string | null
          especie_id: string
          fuente?: string | null
          herramienta?: string | null
          n: number
          por_que?: string | null
          que_cortar?: string | null
          tipo_poda?: string | null
        }
        Update: {
          cuando?: string | null
          en_ficha?: boolean
          error_frecuente?: string | null
          especie_id?: string
          fuente?: string | null
          herramienta?: string | null
          n?: number
          por_que?: string | null
          que_cortar?: string | null
          tipo_poda?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "fact_poda_especie_id_fkey"
            columns: ["especie_id"]
            isOneToOne: false
            referencedRelation: "dim_especies"
            referencedColumns: ["especie_id"]
          },
        ]
      }
      fact_riego_etapa: {
        Row: {
          clave: string
          codigo_etapa: string | null
          coincide_exacto: string | null
          consejo: string | null
          dias_max: number | null
          dias_min: number | null
          especie_id: string | null
          etapa: string | null
          litros_max: number | null
          litros_min: number | null
          meses_originales: string | null
          que_vera: string | null
          reposo: boolean | null
        }
        ComputedFields: never
        Insert: {
          clave: string
          codigo_etapa?: string | null
          coincide_exacto?: string | null
          consejo?: string | null
          dias_max?: number | null
          dias_min?: number | null
          especie_id?: string | null
          etapa?: string | null
          litros_max?: number | null
          litros_min?: number | null
          meses_originales?: string | null
          que_vera?: string | null
          reposo?: boolean | null
        }
        Update: {
          clave?: string
          codigo_etapa?: string | null
          coincide_exacto?: string | null
          consejo?: string | null
          dias_max?: number | null
          dias_min?: number | null
          especie_id?: string | null
          etapa?: string | null
          litros_max?: number | null
          litros_min?: number | null
          meses_originales?: string | null
          que_vera?: string | null
          reposo?: boolean | null
        }
        Relationships: [
          {
            foreignKeyName: "fact_riego_etapa_codigo_etapa_fkey"
            columns: ["codigo_etapa"]
            isOneToOne: false
            referencedRelation: "dim_etapas"
            referencedColumns: ["codigo_etapa"]
          },
          {
            foreignKeyName: "fact_riego_etapa_especie_id_fkey"
            columns: ["especie_id"]
            isOneToOne: false
            referencedRelation: "dim_especies"
            referencedColumns: ["especie_id"]
          },
        ]
      }
      fact_riego_mes: {
        Row: {
          clave: string
          consejo: string | null
          dias_max: number | null
          dias_min: number | null
          especie_id: string | null
          etapa: string | null
          frecuencia_original: string | null
          litros_max: number | null
          litros_min: number | null
          mes_n: number | null
          que_vera: string | null
          reposo: boolean | null
          volumen_original: string | null
        }
        ComputedFields: never
        Insert: {
          clave: string
          consejo?: string | null
          dias_max?: number | null
          dias_min?: number | null
          especie_id?: string | null
          etapa?: string | null
          frecuencia_original?: string | null
          litros_max?: number | null
          litros_min?: number | null
          mes_n?: number | null
          que_vera?: string | null
          reposo?: boolean | null
          volumen_original?: string | null
        }
        Update: {
          clave?: string
          consejo?: string | null
          dias_max?: number | null
          dias_min?: number | null
          especie_id?: string | null
          etapa?: string | null
          frecuencia_original?: string | null
          litros_max?: number | null
          litros_min?: number | null
          mes_n?: number | null
          que_vera?: string | null
          reposo?: boolean | null
          volumen_original?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "fact_riego_mes_especie_id_fkey"
            columns: ["especie_id"]
            isOneToOne: false
            referencedRelation: "dim_especies"
            referencedColumns: ["especie_id"]
          },
          {
            foreignKeyName: "fact_riego_mes_mes_n_fkey"
            columns: ["mes_n"]
            isOneToOne: false
            referencedRelation: "dim_meses"
            referencedColumns: ["mes_n"]
          },
        ]
      }
      fact_sanidad: {
        Row: {
          control_organico: string | null
          control_quimico: string | null
          en_ficha: boolean
          epoca: string | null
          especie_id: string
          fuente: string | null
          n: number
          prevencion: string | null
          problema: string | null
          sintomas: string | null
        }
        ComputedFields: never
        Insert: {
          control_organico?: string | null
          control_quimico?: string | null
          en_ficha?: boolean
          epoca?: string | null
          especie_id: string
          fuente?: string | null
          n: number
          prevencion?: string | null
          problema?: string | null
          sintomas?: string | null
        }
        Update: {
          control_organico?: string | null
          control_quimico?: string | null
          en_ficha?: boolean
          epoca?: string | null
          especie_id?: string
          fuente?: string | null
          n?: number
          prevencion?: string | null
          problema?: string | null
          sintomas?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "fact_sanidad_especie_id_fkey"
            columns: ["especie_id"]
            isOneToOne: false
            referencedRelation: "dim_especies"
            referencedColumns: ["especie_id"]
          },
        ]
      }
      fact_tareas_mes: {
        Row: {
          alerta_tarea: string | null
          clave: string
          especie_id: string | null
          etapa: string | null
          mes_n: number | null
          nutricion: string | null
          riego: string | null
          sanidad: string | null
        }
        ComputedFields: never
        Insert: {
          alerta_tarea?: string | null
          clave: string
          especie_id?: string | null
          etapa?: string | null
          mes_n?: number | null
          nutricion?: string | null
          riego?: string | null
          sanidad?: string | null
        }
        Update: {
          alerta_tarea?: string | null
          clave?: string
          especie_id?: string | null
          etapa?: string | null
          mes_n?: number | null
          nutricion?: string | null
          riego?: string | null
          sanidad?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "fact_tareas_mes_especie_id_fkey"
            columns: ["especie_id"]
            isOneToOne: false
            referencedRelation: "dim_especies"
            referencedColumns: ["especie_id"]
          },
          {
            foreignKeyName: "fact_tareas_mes_mes_n_fkey"
            columns: ["mes_n"]
            isOneToOne: false
            referencedRelation: "dim_meses"
            referencedColumns: ["mes_n"]
          },
        ]
      }
      fact_viabilidad_zona: {
        Row: {
          clave: string
          especie_id: string
          razon: string | null
          viabilidad: string
          zona_agro_id: number
        }
        ComputedFields: never
        Insert: {
          clave: string
          especie_id: string
          razon?: string | null
          viabilidad: string
          zona_agro_id: number
        }
        Update: {
          clave?: string
          especie_id?: string
          razon?: string | null
          viabilidad?: string
          zona_agro_id?: number
        }
        Relationships: [
          {
            foreignKeyName: "fact_viabilidad_zona_especie_id_fkey"
            columns: ["especie_id"]
            isOneToOne: false
            referencedRelation: "dim_especies"
            referencedColumns: ["especie_id"]
          },
          {
            foreignKeyName: "fact_viabilidad_zona_zona_agro_id_fkey"
            columns: ["zona_agro_id"]
            isOneToOne: false
            referencedRelation: "dim_zonas_agro"
            referencedColumns: ["zona_agro_id"]
          },
        ]
      }
      gf_alertas: {
        Row: {
          avisada_at: string | null
          creada_at: string
          detalle: string
          id: number
          tipo: string
        }
        ComputedFields: never
        Insert: {
          avisada_at?: string | null
          creada_at?: string
          detalle: string
          id?: never
          tipo: string
        }
        Update: {
          avisada_at?: string | null
          creada_at?: string
          detalle?: string
          id?: never
          tipo?: string
        }
        Relationships: []
      }
      gf_analytics_events: {
        Row: {
          ad_partner_id: string | null
          ad_unit_id: string | null
          client_timestamp: string
          comuna: string | null
          created_at: string | null
          device_id: string
          device_metadata: Json | null
          dwell_time_ms: number | null
          especie_id: string | null
          event_category: Database["public"]["Enums"]["telem_event_category"]
          event_name: Database["public"]["Enums"]["telem_event_name"]
          gps_accuracy_meters: number | null
          gps_lat: number | null
          gps_lng: number | null
          id: string
          payload: Json | null
          region: string | null
          scroll_depth_percent: number | null
          session_id: string
          user_id: string | null
          zona_agroclimatica: string | null
        }
        ComputedFields: never
        Insert: {
          ad_partner_id?: string | null
          ad_unit_id?: string | null
          client_timestamp: string
          comuna?: string | null
          created_at?: string | null
          device_id: string
          device_metadata?: Json | null
          dwell_time_ms?: number | null
          especie_id?: string | null
          event_category: Database["public"]["Enums"]["telem_event_category"]
          event_name: Database["public"]["Enums"]["telem_event_name"]
          gps_accuracy_meters?: number | null
          gps_lat?: number | null
          gps_lng?: number | null
          id?: string
          payload?: Json | null
          region?: string | null
          scroll_depth_percent?: number | null
          session_id: string
          user_id?: string | null
          zona_agroclimatica?: string | null
        }
        Update: {
          ad_partner_id?: string | null
          ad_unit_id?: string | null
          client_timestamp?: string
          comuna?: string | null
          created_at?: string | null
          device_id?: string
          device_metadata?: Json | null
          dwell_time_ms?: number | null
          especie_id?: string | null
          event_category?: Database["public"]["Enums"]["telem_event_category"]
          event_name?: Database["public"]["Enums"]["telem_event_name"]
          gps_accuracy_meters?: number | null
          gps_lat?: number | null
          gps_lng?: number | null
          id?: string
          payload?: Json | null
          region?: string | null
          scroll_depth_percent?: number | null
          session_id?: string
          user_id?: string | null
          zona_agroclimatica?: string | null
        }
        Relationships: []
      }
      gf_aplicaciones: {
        Row: {
          arbol_id: string | null
          creado_en: string
          especie: string
          gramos: number | null
          id: string
          momento: string
          producto: string
          territorio_huerto_id: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          arbol_id?: string | null
          creado_en?: string
          especie: string
          gramos?: number | null
          id?: string
          momento: string
          producto: string
          territorio_huerto_id?: string | null
          user_id: string
        }
        Update: {
          arbol_id?: string | null
          creado_en?: string
          especie?: string
          gramos?: number | null
          id?: string
          momento?: string
          producto?: string
          territorio_huerto_id?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "gf_aplicaciones_arbol_id_fkey"
            columns: ["arbol_id"]
            isOneToOne: false
            referencedRelation: "gf_arboles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "gf_aplicaciones_especie_fkey"
            columns: ["especie"]
            isOneToOne: false
            referencedRelation: "dim_especies"
            referencedColumns: ["alias_riego"]
          },
          {
            foreignKeyName: "gf_aplicaciones_territorio_huerto_id_fkey"
            columns: ["territorio_huerto_id"]
            isOneToOne: false
            referencedRelation: "gf_huertos"
            referencedColumns: ["id"]
          },
        ]
      }
      gf_aprende_progreso: {
        Row: {
          aciertos: number
          completada_at: string
          leccion_id: string
          semillas: number | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          aciertos: number
          completada_at?: string
          leccion_id: string
          user_id: string
        }
        Update: {
          aciertos?: number
          completada_at?: string
          leccion_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "gf_aprende_progreso_leccion_id_fkey"
            columns: ["leccion_id"]
            isOneToOne: false
            referencedRelation: "aprende_lecciones"
            referencedColumns: ["leccion_id"]
          },
        ]
      }
      gf_arboles: {
        Row: {
          cantidad: number
          caudal_l_h: number | null
          copa_m: number | null
          created_at: string
          edad_n: number | null
          especie: string
          fecha_plantacion: string | null
          huerto_id: string | null
          id: string
          metodo_riego: string | null
          observaciones: string | null
          pos_x: number | null
          pos_y: number | null
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          cantidad?: number
          caudal_l_h?: number | null
          copa_m?: number | null
          created_at?: string
          edad_n?: number | null
          especie: string
          fecha_plantacion?: string | null
          huerto_id?: string | null
          id?: string
          metodo_riego?: string | null
          observaciones?: string | null
          pos_x?: number | null
          pos_y?: number | null
          updated_at?: string
          user_id: string
        }
        Update: {
          cantidad?: number
          caudal_l_h?: number | null
          copa_m?: number | null
          created_at?: string
          edad_n?: number | null
          especie?: string
          fecha_plantacion?: string | null
          huerto_id?: string | null
          id?: string
          metodo_riego?: string | null
          observaciones?: string | null
          pos_x?: number | null
          pos_y?: number | null
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "gf_arboles_edad_n_fkey"
            columns: ["edad_n"]
            isOneToOne: false
            referencedRelation: "dim_edad"
            referencedColumns: ["edad_n"]
          },
          {
            foreignKeyName: "gf_arboles_especie_fkey"
            columns: ["especie"]
            isOneToOne: false
            referencedRelation: "dim_especies"
            referencedColumns: ["alias_riego"]
          },
          {
            foreignKeyName: "gf_arboles_huerto_id_fkey"
            columns: ["huerto_id"]
            isOneToOne: false
            referencedRelation: "gf_huertos"
            referencedColumns: ["id"]
          },
        ]
      }
      gf_consentimientos_historial: {
        Row: {
          consent_device_linking: boolean
          consent_personalized_ads: boolean
          consent_precise_geo: boolean
          consent_string: string | null
          consent_third_party_sharing: boolean
          consent_timestamp: string
          device_id: string
          expires_at: string
          id: string
          ip_address: string | null
          legitimate_interest_opposed: boolean
          user_agent: string | null
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          consent_device_linking: boolean
          consent_personalized_ads: boolean
          consent_precise_geo: boolean
          consent_string?: string | null
          consent_third_party_sharing: boolean
          consent_timestamp: string
          device_id: string
          expires_at: string
          id?: string
          ip_address?: string | null
          legitimate_interest_opposed: boolean
          user_agent?: string | null
          user_id?: string | null
        }
        Update: {
          consent_device_linking?: boolean
          consent_personalized_ads?: boolean
          consent_precise_geo?: boolean
          consent_string?: string | null
          consent_third_party_sharing?: boolean
          consent_timestamp?: string
          device_id?: string
          expires_at?: string
          id?: string
          ip_address?: string | null
          legitimate_interest_opposed?: boolean
          user_agent?: string | null
          user_id?: string | null
        }
        Relationships: []
      }
      gf_cron_config: {
        Row: {
          app_base_url: string
          cron_secret: string
          id: boolean
          refresh_endpoint: string
          refresh_token: string
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          app_base_url?: string
          cron_secret?: string
          id?: boolean
          refresh_endpoint: string
          refresh_token: string
          updated_at?: string | null
        }
        Update: {
          app_base_url?: string
          cron_secret?: string
          id?: boolean
          refresh_endpoint?: string
          refresh_token?: string
          updated_at?: string | null
        }
        Relationships: []
      }
      gf_campanas: {
        Row: {
          activa: boolean
          especies_gratis: number
          aviso: string | null
          campana_id: string
          clave: string
          created_at: string
          cupos_fundador: number
          descuento_meses: number | null
          descuento_pct: number
          desde: string | null
          hasta: string | null
          nombre: string
          updated_at: string
          yema_completo: boolean
        }
        ComputedFields: never
        Insert: {
          activa?: boolean
          especies_gratis: number
          aviso?: string | null
          campana_id?: string
          clave: string
          created_at?: string
          cupos_fundador?: number
          descuento_meses?: number | null
          descuento_pct: number
          desde?: string | null
          hasta?: string | null
          nombre: string
          updated_at?: string
          yema_completo?: boolean
        }
        Update: {
          activa?: boolean
          especies_gratis?: number
          aviso?: string | null
          campana_id?: string
          clave?: string
          created_at?: string
          cupos_fundador?: number
          descuento_meses?: number | null
          descuento_pct?: number
          desde?: string | null
          hasta?: string | null
          nombre?: string
          updated_at?: string
          yema_completo?: boolean
        }
        Relationships: []
      }
      gf_especies_elegidas: {
        Row: {
          created_at: string
          especie: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          especie: string
          user_id: string
        }
        Update: {
          created_at?: string
          especie?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "gf_especies_elegidas_especie_fkey"
            columns: ["especie"]
            isOneToOne: false
            referencedRelation: "dim_especies"
            referencedColumns: ["alias_riego"]
          },
        ]
      }
      gf_huertos: {
        Row: {
          comuna: string | null
          created_at: string
          id: string
          nombre: string
          superficie_m2: number
          terreno_geojson: Json | null
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          comuna?: string | null
          created_at?: string
          id?: string
          nombre?: string
          superficie_m2?: number
          terreno_geojson?: Json | null
          updated_at?: string
          user_id: string
        }
        Update: {
          comuna?: string | null
          created_at?: string
          id?: string
          nombre?: string
          superficie_m2?: number
          terreno_geojson?: Json | null
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "gf_huertos_comuna_fkey"
            columns: ["comuna"]
            isOneToOne: false
            referencedRelation: "dim_comunas"
            referencedColumns: ["comuna"]
          },
        ]
      }
      gf_lista_fundador: {
        Row: {
          acepta_aviso: boolean
          campana_id: string
          created_at: string
          descuento_meses: number | null
          descuento_pct: number
          origen: string
          plan_interes: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          acepta_aviso: boolean
          campana_id?: string
          created_at?: string
          descuento_meses?: number | null
          descuento_pct?: number
          origen?: string
          plan_interes: string
          user_id: string
        }
        Update: {
          acepta_aviso?: boolean
          campana_id?: string
          created_at?: string
          descuento_meses?: number | null
          descuento_pct?: number
          origen?: string
          plan_interes?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "gf_lista_fundador_campana_id_fkey"
            columns: ["campana_id"]
            isOneToOne: false
            referencedRelation: "gf_campanas"
            referencedColumns: ["campana_id"]
          },
          {
            foreignKeyName: "gf_lista_fundador_plan_interes_fkey"
            columns: ["plan_interes"]
            isOneToOne: false
            referencedRelation: "gf_planes"
            referencedColumns: ["clave"]
          },
        ]
      }
      gf_planes: {
        Row: {
          analitica: boolean
          anuncios: boolean
          clima: boolean
          clave: string
          de_pago: boolean
          dias_calendario: number | null
          especies: string
          incluye: string[]
          limite_especies: number | null
          limite_huertos: number | null
          logros_libres: number | null
          nombre: string
          orden: number
          para_quien: string
          precio_anual: number
          precio_mensual: number
          proximamente: string[]
          publico: boolean
          yema_completo: boolean
        }
        ComputedFields: never
        Insert: {
          analitica: boolean
          anuncios: boolean
          clima?: boolean
          clave: string
          de_pago: boolean
          dias_calendario?: number | null
          especies?: string
          incluye?: string[]
          limite_especies?: number | null
          limite_huertos?: number | null
          logros_libres?: number | null
          nombre: string
          orden: number
          para_quien: string
          precio_anual: number
          precio_mensual: number
          proximamente?: string[]
          publico?: boolean
          yema_completo: boolean
        }
        Update: {
          analitica?: boolean
          anuncios?: boolean
          clima?: boolean
          clave?: string
          de_pago?: boolean
          dias_calendario?: number | null
          especies?: string
          incluye?: string[]
          limite_especies?: number | null
          limite_huertos?: number | null
          logros_libres?: number | null
          nombre?: string
          orden?: number
          para_quien?: string
          precio_anual?: number
          precio_mensual?: number
          proximamente?: string[]
          publico?: boolean
          yema_completo?: boolean
        }
        Relationships: []
      }
      gf_registro: {
        Row: {
          created_at: string
          especie: string
          fecha: string
          id: string
          nota: string | null
          produccion_kg: number | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          especie: string
          fecha?: string
          id?: string
          nota?: string | null
          produccion_kg?: number | null
          user_id: string
        }
        Update: {
          created_at?: string
          especie?: string
          fecha?: string
          id?: string
          nota?: string | null
          produccion_kg?: number | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "gf_registro_especie_fkey"
            columns: ["especie"]
            isOneToOne: false
            referencedRelation: "dim_especies"
            referencedColumns: ["alias_riego"]
          },
        ]
      }
      gf_solicitudes_datos: {
        Row: {
          cerrada_at: string | null
          correo: string
          detalle: string
          estado: string
          id: string
          levantado_at: string | null
          prorrogada_at: string | null
          recibida_at: string
          respuesta: string | null
          tipo: string
          user_id: string | null
          vence_at: string
        }
        ComputedFields: never
        Insert: {
          cerrada_at?: string | null
          correo: string
          detalle?: string
          estado?: string
          id?: string
          levantado_at?: string | null
          prorrogada_at?: string | null
          recibida_at?: string
          respuesta?: string | null
          tipo: string
          user_id?: string | null
          vence_at: string
        }
        Update: {
          cerrada_at?: string | null
          correo?: string
          detalle?: string
          estado?: string
          id?: string
          levantado_at?: string | null
          prorrogada_at?: string | null
          recibida_at?: string
          respuesta?: string | null
          tipo?: string
          user_id?: string | null
          vence_at?: string
        }
        Relationships: []
      }
      gf_sponsorships: {
        Row: {
          active: boolean | null
          ad_partner_id: string
          ad_unit_id: string
          amount: number
          created_at: string | null
          cta_label: string | null
          cta_url: string | null
          description: string | null
          id: string
          image_url: string | null
          paid_at: string | null
          payment_status: Database["public"]["Enums"]["sponsorship_payment_status"]
          provider_payment_id: string | null
          provider_token: string | null
          screen: Database["public"]["Enums"]["sponsorship_screen"]
          sort_order: number | null
          targeting: Json | null
          title: string
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          active?: boolean | null
          ad_partner_id: string
          ad_unit_id: string
          amount?: number
          created_at?: string | null
          cta_label?: string | null
          cta_url?: string | null
          description?: string | null
          id?: string
          image_url?: string | null
          paid_at?: string | null
          payment_status?: Database["public"]["Enums"]["sponsorship_payment_status"]
          provider_payment_id?: string | null
          provider_token?: string | null
          screen: Database["public"]["Enums"]["sponsorship_screen"]
          sort_order?: number | null
          targeting?: Json | null
          title: string
          updated_at?: string | null
        }
        Update: {
          active?: boolean | null
          ad_partner_id?: string
          ad_unit_id?: string
          amount?: number
          created_at?: string | null
          cta_label?: string | null
          cta_url?: string | null
          description?: string | null
          id?: string
          image_url?: string | null
          paid_at?: string | null
          payment_status?: Database["public"]["Enums"]["sponsorship_payment_status"]
          provider_payment_id?: string | null
          provider_token?: string | null
          screen?: Database["public"]["Enums"]["sponsorship_screen"]
          sort_order?: number | null
          targeting?: Json | null
          title?: string
          updated_at?: string | null
        }
        Relationships: []
      }
      gf_subscription_plans: {
        Row: {
          active: boolean
          created_at: string | null
          id: string
          interval: string
          provider: string
          provider_plan_id: string
          tier: string
        }
        ComputedFields: never
        Insert: {
          active?: boolean
          created_at?: string | null
          id?: string
          interval: string
          provider?: string
          provider_plan_id: string
          tier: string
        }
        Update: {
          active?: boolean
          created_at?: string | null
          id?: string
          interval?: string
          provider?: string
          provider_plan_id?: string
          tier?: string
        }
        Relationships: []
      }
      gf_subscriptions: {
        Row: {
          cancel_at: string | null
          checkout_amount_clp: number | null
          created_at: string | null
          current_period_end: string | null
          current_period_start: string | null
          descuento_hasta: string | null
          descuento_pct: number | null
          id: string
          interval: string
          paid_via: string | null
          plan: string
          precio_lista_clp: number | null
          provider_customer_id: string | null
          provider_subscription_id: string | null
          status: string
          terminos_aceptados_at: string | null
          terminos_aceptados_version: string | null
          trial_end: string | null
          updated_at: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          cancel_at?: string | null
          checkout_amount_clp?: number | null
          created_at?: string | null
          current_period_end?: string | null
          current_period_start?: string | null
          descuento_hasta?: string | null
          descuento_pct?: number | null
          id?: string
          interval?: string
          paid_via?: string | null
          plan: string
          precio_lista_clp?: number | null
          provider_customer_id?: string | null
          provider_subscription_id?: string | null
          status?: string
          terminos_aceptados_at?: string | null
          terminos_aceptados_version?: string | null
          trial_end?: string | null
          updated_at?: string | null
          user_id: string
        }
        Update: {
          cancel_at?: string | null
          checkout_amount_clp?: number | null
          created_at?: string | null
          current_period_end?: string | null
          current_period_start?: string | null
          descuento_hasta?: string | null
          descuento_pct?: number | null
          id?: string
          interval?: string
          paid_via?: string | null
          plan?: string
          precio_lista_clp?: number | null
          provider_customer_id?: string | null
          provider_subscription_id?: string | null
          status?: string
          terminos_aceptados_at?: string | null
          terminos_aceptados_version?: string | null
          trial_end?: string | null
          updated_at?: string | null
          user_id?: string
        }
        Relationships: []
      }
      gf_sugerencias_vistas: {
        Row: {
          especie: string
          huerto_id: string | null
          mes: string
          origen_id: string
          texto: string
          tipo: string
          user_id: string
          vista_at: string
        }
        ComputedFields: never
        Insert: {
          especie: string
          huerto_id?: string | null
          mes: string
          origen_id: string
          texto: string
          tipo: string
          user_id: string
          vista_at?: string
        }
        Update: {
          especie?: string
          huerto_id?: string | null
          mes?: string
          origen_id?: string
          texto?: string
          tipo?: string
          user_id?: string
          vista_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "gf_sugerencias_vistas_especie_fkey"
            columns: ["especie"]
            isOneToOne: false
            referencedRelation: "dim_especies"
            referencedColumns: ["alias_riego"]
          },
          {
            foreignKeyName: "gf_sugerencias_vistas_huerto_id_fkey"
            columns: ["huerto_id"]
            isOneToOne: false
            referencedRelation: "gf_huertos"
            referencedColumns: ["id"]
          },
        ]
      }
      gf_tareas: {
        Row: {
          created_at: string
          especie: string | null
          estado: string
          fecha: string
          id: string
          origen_id: string | null
          texto: string
          tipo: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          especie?: string | null
          estado?: string
          fecha: string
          id?: string
          origen_id?: string | null
          texto: string
          tipo: string
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          especie?: string | null
          estado?: string
          fecha?: string
          id?: string
          origen_id?: string | null
          texto?: string
          tipo?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "gf_tareas_especie_fkey"
            columns: ["especie"]
            isOneToOne: false
            referencedRelation: "dim_especies"
            referencedColumns: ["alias_riego"]
          },
        ]
      }
      gf_user_audiences: {
        Row: {
          commercial_segments: string[] | null
          id: string
          last_active_phenology_stage: string | null
          primary_interest_crop: string | null
          purchasing_power_tier: string | null
          total_ad_clicks: number | null
          total_ad_impressions: number | null
          updated_at: string | null
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          commercial_segments?: string[] | null
          id?: string
          last_active_phenology_stage?: string | null
          primary_interest_crop?: string | null
          purchasing_power_tier?: string | null
          total_ad_clicks?: number | null
          total_ad_impressions?: number | null
          updated_at?: string | null
          user_id?: string | null
        }
        Update: {
          commercial_segments?: string[] | null
          id?: string
          last_active_phenology_stage?: string | null
          primary_interest_crop?: string | null
          purchasing_power_tier?: string | null
          total_ad_clicks?: number | null
          total_ad_impressions?: number | null
          updated_at?: string | null
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "gf_user_audiences_perfiles_fk"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "perfiles"
            referencedColumns: ["id"]
          },
        ]
      }
      gf_user_consents: {
        Row: {
          consent_device_linking: boolean | null
          consent_personalized_ads: boolean | null
          consent_precise_geo: boolean | null
          consent_string: string | null
          consent_third_party_sharing: boolean | null
          consent_timestamp: string
          created_at: string | null
          device_id: string
          expires_at: string
          id: string
          ip_address: string | null
          legitimate_interest_opposed: boolean | null
          updated_at: string | null
          user_agent: string | null
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          consent_device_linking?: boolean | null
          consent_personalized_ads?: boolean | null
          consent_precise_geo?: boolean | null
          consent_string?: string | null
          consent_third_party_sharing?: boolean | null
          consent_timestamp?: string
          created_at?: string | null
          device_id: string
          expires_at?: string
          id?: string
          ip_address?: string | null
          legitimate_interest_opposed?: boolean | null
          updated_at?: string | null
          user_agent?: string | null
          user_id?: string | null
        }
        Update: {
          consent_device_linking?: boolean | null
          consent_personalized_ads?: boolean | null
          consent_precise_geo?: boolean | null
          consent_string?: string | null
          consent_third_party_sharing?: boolean | null
          consent_timestamp?: string
          created_at?: string | null
          device_id?: string
          expires_at?: string
          id?: string
          ip_address?: string | null
          legitimate_interest_opposed?: boolean | null
          updated_at?: string | null
          user_agent?: string | null
          user_id?: string | null
        }
        Relationships: []
      }
      perfiles: {
        Row: {
          asistente_completado_at: string | null
          bienvenida_oculta_at: string | null
          comuna: string
          created_at: string | null
          email: string
          huerto_modo: string | null
          id: string
          nombre: string | null
          payment_provider: string | null
          plan: string | null
          subscription_id: string | null
          subscription_status: string | null
          suelo_at: string | null
          suelo_origen: string | null
          superficie_m2: number | null
          tipo_suelo: string | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          asistente_completado_at?: string | null
          bienvenida_oculta_at?: string | null
          comuna: string
          created_at?: string | null
          email: string
          huerto_modo?: string | null
          id: string
          nombre?: string | null
          payment_provider?: string | null
          plan?: string | null
          subscription_id?: string | null
          subscription_status?: string | null
          suelo_at?: string | null
          suelo_origen?: string | null
          superficie_m2?: number | null
          tipo_suelo?: string | null
          updated_at?: string | null
        }
        Update: {
          asistente_completado_at?: string | null
          bienvenida_oculta_at?: string | null
          comuna?: string
          created_at?: string | null
          email?: string
          huerto_modo?: string | null
          id?: string
          nombre?: string | null
          payment_provider?: string | null
          plan?: string | null
          subscription_id?: string | null
          subscription_status?: string | null
          suelo_at?: string | null
          suelo_origen?: string | null
          superficie_m2?: number | null
          tipo_suelo?: string | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "perfiles_comuna_fkey"
            columns: ["comuna"]
            isOneToOne: false
            referencedRelation: "dim_comunas"
            referencedColumns: ["comuna"]
          },
        ]
      }
    }
    Views: {
      v_aprende_lecciones: {
        Row: {
          especies: string[] | null
          ilustracion: string | null
          leccion_id: string | null
          modulo: string | null
          modulo_id: string | null
          nivel: string | null
          nivel_bajada: string | null
          nivel_id: string | null
          orden_leccion: number | null
          orden_modulo: number | null
          orden_nivel: number | null
          preguntas: number | null
          semana: number | null
          tarjetas: number | null
          tipo: string | null
          titulo: string | null
          libre: boolean | null
        }
        Relationships: []
      }
      v_campana_vigente: {
        Row: {
          activa: boolean | null
          especies_gratis: number | null
          aviso: string | null
          campana_id: string | null
          clave: string | null
          created_at: string | null
          cupos_fundador: number | null
          descuento_meses: number | null
          descuento_pct: number | null
          desde: string | null
          hasta: string | null
          nombre: string | null
          updated_at: string | null
          yema_completo: boolean | null
        }
        Relationships: []
      }
      v_aptitud_comuna: {
        Row: {
          aptitud: string | null
          comuna: string | null
          especie: string | null
          razon: string | null
        }
        Relationships: []
      }
      v_aptitud_comuna_resumen: {
        Row: {
          comuna: string | null
          especies: string[] | null
          veredictos: string | null
        }
        Relationships: []
      }
      v_bitacora_actividades: {
        Row: {
          actualizada_at: string | null
          especie: string | null
          fecha: string | null
          mes: string | null
          origen_id: string | null
          resultado: string | null
          sugerida: boolean | null
          texto: string | null
          tipo: string | null
          user_id: string | null
        }
        Relationships: []
      }
      v_clima_comuna: {
        Row: {
          altitud_m: number | null
          comuna: string | null
          dias_sobre_30: number | null
          grados_dia_sep_abr: number | null
          heladas_dias_ano: number | null
          heladas_sep_oct: number | null
          horas_frio_may_ago: number | null
          influencia_mar: number | null
          nota_precision: string | null
          tmax_enero: number | null
          tmin_julio: number | null
          tmin_peor_10_anos: number | null
          tmin_tipica_ano: number | null
          unidades_frio_utah: number | null
        }
        Relationships: []
      }
    }
    Functions: {
      gf_anotar_alerta: {
        Args: { p_detalle: string; p_tipo: string; p_umbral: number; p_ventana: string }
        Returns: { alerta_id: number; total: number }[]
      }
      gf_borrar_rastro: { Args: { p_user: string }; Returns: undefined }
      gf_purgar_privacidad: { Args: never; Returns: number }
      admin_insights_metrics: {
        Args: Record<PropertyKey, never>
        Returns: Json
      }
      admin_media_kit: { Args: Record<PropertyKey, never>; Returns: Json }
      admin_overview_metrics: {
        Args: Record<PropertyKey, never>
        Returns: Json
      }
      gf_cupos_fundador: {
        Args: Record<PropertyKey, never>
        Returns: {
          total: number
          ocupados: number
          quedan: number
        }[]
      }
      gf_mi_acceso: {
        Args: Record<PropertyKey, never>
        Returns: {
          plan: string
          limite_especies: number | null
          limite_huertos: number | null
          especies: string
          dias_calendario: number | null
          logros_libres: number | null
          analitica: boolean
          anuncios: boolean
          yema_completo: boolean
          clima: boolean
          campana_id: string | null
        }[]
      }
      gf_reparar_mojibake: { Args: { t: string }; Returns: string }
      is_admin: { Args: Record<PropertyKey, never>; Returns: boolean }
      purga_eventos_telemetria: {
        Args: { p_lote?: number; p_meses?: number }
        Returns: number
      }
      reemplazar_arboles_del_plano: {
        Args: { p_anteriores: Json; p_huerto_id: string; p_nuevos: Json }
        Returns: undefined
      }
    }
    Enums: {
      sponsorship_payment_status: "unpaid" | "pending" | "paid" | "failed"
      sponsorship_screen: "explorar" | "huerto" | "ficha" | "calendario"
      telem_event_category:
        | "PRODUCT_USAGE"
        | "AD_INTERACTION"
        | "CMP_CONSENT"
        | "COMMERCE_INTENT"
      telem_event_name:
        | "VIEW_FICHA"
        | "PAGE_VIEW"
        | "CALCULATOR_SUBMIT"
        | "AD_IMPRESSION"
        | "AD_CLICK"
        | "SEARCH_INP"
        | "CMP_CONSENT_GRANTED"
        | "CMP_CONSENT_UPDATED"
        | "INPUT_QUOTE"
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
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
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
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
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
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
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
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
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
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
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
      sponsorship_payment_status: ["unpaid", "pending", "paid", "failed"],
      sponsorship_screen: ["explorar", "huerto", "ficha", "calendario"],
      telem_event_category: [
        "PRODUCT_USAGE",
        "AD_INTERACTION",
        "CMP_CONSENT",
        "COMMERCE_INTENT",
      ],
      telem_event_name: [
        "VIEW_FICHA",
        "PAGE_VIEW",
        "CALCULATOR_SUBMIT",
        "AD_IMPRESSION",
        "AD_CLICK",
        "SEARCH_INP",
        "CMP_CONSENT_GRANTED",
        "CMP_CONSENT_UPDATED",
        "INPUT_QUOTE",
      ],
    },
  },
} as const
