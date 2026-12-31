import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { armarIndice, armarLeccion, semillasPor, type FilaIndice, type FilaLeccion, type FilaPregunta, type FilaTarjeta, type Progreso } from "@/logica/yema";
import { ErrorApp } from "./semana";
import { useSesion } from "./sesion";
import { supabase } from "./supabase";

const DIA = 86_400_000;
const SIN_YEMA = "No pudimos traer las lecciones. Revisa tu conexión y vuelve a intentar.";
const claveDe = (userId: string | null) => ["progreso", userId ?? "ejemplo"] as const;

/** Todas las lecciones, ordenadas. Son públicas y cambian poco. */
export function useIndice() {
  return useQuery({
    queryKey: ["yema", "indice"],
    staleTime: DIA,
    retry: 1,
    queryFn: async () => {
      const { data, error } = await supabase.from("v_aprende_lecciones").select("leccion_id, titulo, ilustracion, modulo_id, modulo, tipo, semana, nivel_id, nivel, nivel_bajada, tarjetas, preguntas, especies, libre").order("orden_nivel").order("orden_modulo").order("orden_leccion");
      if (error) throw new ErrorApp(SIN_YEMA);
      return armarIndice(data as FilaIndice[]);
    },
  });
}

export function useLeccion(id: string) {
  return useQuery({
    queryKey: ["yema", "leccion", id],
    staleTime: DIA,
    retry: 1,
    queryFn: async () => {
      const [l, t, p] = await Promise.all([
        supabase.from("aprende_lecciones").select("leccion_id, titulo, mision, fuente, ilustracion").eq("leccion_id", id).single(),
        supabase.from("aprende_tarjetas").select("n, parrafos, ilustracion").eq("leccion_id", id).order("n"),
        supabase.from("aprende_preguntas").select("n, tarjeta_n, pregunta, opciones, correcta, por_que").eq("leccion_id", id).order("n"),
      ]);
      if (l.error || t.error || p.error) throw new ErrorApp(SIN_YEMA);
      return armarLeccion(l.data as FilaLeccion, t.data as FilaTarjeta[], p.data as FilaPregunta[]);
    },
  });
}

export function useProgreso() {
  const { sesion } = useSesion();
  const deEjemplo = sesion.estado === "ejemplo";
  return useQuery({
    queryKey: claveDe(sesion.userId),
    enabled: deEjemplo || sesion.estado === "cuenta",
    staleTime: deEjemplo ? Infinity : 60_000,
    networkMode: deEjemplo ? "always" : "online",
    retry: 1,
    queryFn: async (): Promise<Progreso> => {
      if (deEjemplo) return {};
      const { data, error } = await supabase.from("gf_aprende_progreso").select("leccion_id, aciertos, semillas, completada_at");
      if (error) throw new ErrorApp(SIN_YEMA);
      return Object.fromEntries(data.map((f) => [f.leccion_id, { aciertos: f.aciertos, semillas: f.semillas ?? 0, cuando: f.completada_at }]));
    },
  });
}

/** Deja la lección como terminada. Repetirla conserva el mejor resultado, igual que en la web. */
export function useTerminarLeccion() {
  const cliente = useQueryClient();
  const { sesion } = useSesion();
  const clave = claveDe(sesion.userId);
  return useMutation({
    networkMode: "always",
    mutationFn: async ({ id, aciertos }: { id: string; aciertos: number }): Promise<{ ganadas: number }> => {
      const ahora = new Date().toISOString();
      let previa = cliente.getQueryData<Progreso>(clave)?.[id];
      if (sesion.userId) {
        const falla = "No se pudo guardar tu avance. Revisa tu conexión y vuelve a intentar.";
        const { data, error } = await supabase.from("gf_aprende_progreso").select("aciertos, semillas, completada_at").eq("leccion_id", id).maybeSingle();
        if (error) throw new ErrorApp(falla);
        previa = data ? { aciertos: data.aciertos, semillas: data.semillas ?? 0, cuando: data.completada_at } : undefined;
        if (!previa || previa.aciertos < aciertos) {
          const alta = await supabase.from("gf_aprende_progreso").upsert({ user_id: sesion.userId, leccion_id: id, aciertos, ...(previa ? {} : { completada_at: ahora }) }, { onConflict: "user_id,leccion_id" });
          if (alta.error) throw new ErrorApp(falla);
        }
      }
      if (previa && previa.aciertos >= aciertos) return { ganadas: 0 };
      cliente.setQueryData<Progreso>(clave, (p) => ({ ...p, [id]: { aciertos, semillas: semillasPor(aciertos), cuando: previa?.cuando ?? ahora } }));
      return { ganadas: semillasPor(aciertos) - (previa?.semillas ?? 0) };
    },
  });
}
