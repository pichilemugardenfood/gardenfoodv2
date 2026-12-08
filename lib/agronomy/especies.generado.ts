// Generado por scripts/generar_base_agro.mts desde la base. No editar a mano:
// se cambia la base y se vuelve a generar. Es solo el respaldo para cuando la
// base no responde; la app lee la base en runtime.
//
// Catálogo de especies (dim_especies, especies_bc, especies_ficha_bd20).
// especies.ts lo mezcla con el contenido editorial (especies.editorial.ts).
export type { EspecieGenerada } from "./especies-lectura";
import type { EspecieGenerada } from "./especies-lectura";

export const ESPECIES_GENERADAS: EspecieGenerada[] = [
  {"especie_id":"almendro","especie":"Almendro","grupo":"Fruto seco","dificultad":"Media","categoria":"Fruto seco","clima_ideal":"Mediterráneo: inviernos fríos, veranos calurosos y secos"},
  {"especie_id":"arandano","especie":"Arándano","grupo":"Baya","dificultad":"Media","categoria":"Baya","clima_ideal":"Templado-frío, necesita inviernos con frío"},
  {"especie_id":"avellano","especie":"Avellano","grupo":"Frutos secos","dificultad":"Media","categoria":"Fruto seco","clima_ideal":null},
  {"especie_id":"caqui","especie":"Caqui","grupo":"Otros","dificultad":"Fácil","categoria":"Otros","clima_ideal":"Templado a subtropical. Tolera hasta -15°C en reposo"},
  {"especie_id":"cerezo","especie":"Cerezo","grupo":"Carozo","dificultad":"Media","categoria":"Carozo","clima_ideal":"Templado-frío, necesita inviernos fríos y veranos no muy calurosos"},
  {"especie_id":"chirimoya","especie":"Chirimoya","grupo":"Subtropical","dificultad":"Media-Difícil","categoria":"Subtropical","clima_ideal":null},
  {"especie_id":"ciruelo","especie":"Ciruelo","grupo":"Carozo","dificultad":"Fácil","categoria":"Carozo","clima_ideal":"Templado, tolera mejor el frío que el durazno"},
  {"especie_id":"damasco","especie":"Damasco","grupo":"Carozo","dificultad":"Media","categoria":"Carozo","clima_ideal":"Templado, con inviernos fríos pero PROTEGIDO de heladas tardías (florece muy temprano)"},
  {"especie_id":"duraznero","especie":"Duraznero","grupo":"Carozo","dificultad":"Fácil","categoria":"Carozo","clima_ideal":"Templado, con frío en invierno y calor en verano. No tolera heladas tardías en flor."},
  {"especie_id":"frambuesa","especie":"Frambuesa","grupo":"Berries","dificultad":"Fácil-Media","categoria":"Baya (arbusto caducifolio)","clima_ideal":null},
  {"especie_id":"frutilla","especie":"Frutilla","grupo":"Berries","dificultad":"Fácil","categoria":"Baya (herbácea perenne)","clima_ideal":null},
  {"especie_id":"granado","especie":"Granado","grupo":"Otros","dificultad":"Fácil","categoria":"Otros","clima_ideal":"Mediterráneo: calor seco. Tolera hasta -10°C en reposo"},
  {"especie_id":"higuera","especie":"Higuera","grupo":"Otros","dificultad":"Muy fácil","categoria":"Otros","clima_ideal":"Mediterráneo. Tolera calor intenso. Aguanta hasta -10°C en reposo"},
  {"especie_id":"kiwi","especie":"Kiwi","grupo":"Enredadera frutal","dificultad":"Media","categoria":"Trepadora","clima_ideal":null},
  {"especie_id":"limonero","especie":"Limonero","grupo":"Cítrico","dificultad":"Fácil","categoria":"Cítrico","clima_ideal":"Subtropical y templado cálido. NO tolera heladas fuertes (-3°C lo dañan)"},
  {"especie_id":"lucuma","especie":"Lúcuma","grupo":"Siempreverde subtropical","dificultad":"Media","categoria":"Subtropical","clima_ideal":null},
  {"especie_id":"mandarino","especie":"Mandarino","grupo":"Cítrico","dificultad":"Fácil","categoria":"Cítrico","clima_ideal":"Subtropical-templado, más resistente al frío que naranjo"},
  {"especie_id":"manzano","especie":"Manzano","grupo":"Pomácea","dificultad":"Media","categoria":"Pomácea","clima_ideal":"Templado-frío con inviernos fríos. Aguanta heladas hasta -15°C en reposo"},
  {"especie_id":"membrillo","especie":"Membrillo","grupo":"Pomácea","dificultad":"Fácil","categoria":"Pomácea","clima_ideal":"Templado, tolera variedad climática"},
  {"especie_id":"mora","especie":"Mora","grupo":"Berries","dificultad":"Fácil","categoria":"Baya (arbusto vigoroso)","clima_ideal":null},
  {"especie_id":"naranjo","especie":"Naranjo","grupo":"Cítrico","dificultad":"Fácil","categoria":"Cítrico","clima_ideal":"Subtropical y templado cálido. Más sensible al frío que limonero"},
  {"especie_id":"nectarino","especie":"Nectarino","grupo":"Carozo","dificultad":"Fácil","categoria":"Carozo","clima_ideal":"Templado con frío invernal y verano caluroso. Igual que durazno"},
  {"especie_id":"nispero","especie":"Níspero","grupo":"Siempreverde","dificultad":"Fácil","categoria":"Otros (subtropical)","clima_ideal":null},
  {"especie_id":"nogal","especie":"Nogal","grupo":"Fruto seco","dificultad":"Fácil","categoria":"Fruto seco","clima_ideal":"Templado con inviernos fríos. Tolera heladas en reposo pero NO en brotación"},
  {"especie_id":"olivo","especie":"Olivo","grupo":"Oleáceo","dificultad":"Fácil","categoria":"Oleáceo","clima_ideal":"Mediterráneo: veranos calurosos y secos, inviernos suaves"},
  {"especie_id":"palto","especie":"Palto","grupo":"Siempreverde subtropical","dificultad":"Media-Difícil","categoria":"Subtropical (perennifolio)","clima_ideal":null},
  {"especie_id":"papayo_chileno","especie":"Papayo chileno","grupo":"Nativo subtropical","dificultad":"Media","categoria":"Subtropical","clima_ideal":null},
  {"especie_id":"peral","especie":"Peral","grupo":"Pomácea","dificultad":"Media","categoria":"Pomácea","clima_ideal":"Templado, tolera frío e inviernos largos"},
  {"especie_id":"pomelo","especie":"Pomelo","grupo":"Cítrico","dificultad":"Fácil","categoria":"Cítrico","clima_ideal":"Subtropical y templado cálido, similar al naranjo"},
  {"especie_id":"vid","especie":"Vid","grupo":"Vid","dificultad":"Media","categoria":"Vid","clima_ideal":"Mediterráneo: veranos calurosos y secos, inviernos fríos"},
];
