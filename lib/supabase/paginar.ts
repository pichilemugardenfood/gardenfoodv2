const PAGINA = 1000;

type Respuesta<T> = { data: T[] | null; error: { message: string } | null };

/**
 * Lee todas las filas de una consulta. PostgREST corta en 1000 sin avisar, así
 * que leer de una vez pierde filas en silencio. La consulta debe ir ordenada
 * por algo único para que las páginas no se traslapen. Si una página falla, lanza.
 */
export async function leerTodo<T>(consulta: (desde: number, hasta: number) => PromiseLike<Respuesta<T>>): Promise<T[]> {
  const filas: T[] = [];
  for (;;) {
    const { data, error } = await consulta(filas.length, filas.length + PAGINA - 1);
    if (error) throw new Error(error.message);
    filas.push(...(data ?? []));
    if (!data || data.length < PAGINA) return filas;
  }
}
