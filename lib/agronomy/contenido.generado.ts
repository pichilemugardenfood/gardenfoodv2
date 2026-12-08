// Generado por scripts/generar_base_agro.mts desde la base. No editar a mano:
// se cambia la base y se vuelve a generar. Es solo el respaldo para cuando la
// base no responde; la app lee la base en runtime.
import type { DatosContenido } from "./contenido-tipos";

export const CONTENIDO_GENERADO: DatosContenido = {
  "Almendro": {
    "ficha": {
      "nc": "Prunus dulcis",
      "gr": "Fruto seco",
      "desc": {
        "Requerimiento hídrico": "Medio-Alto",
        "Suelo": "Franco-arenoso, muy buen drenaje",
        "pH del suelo": "6.5-7.5",
        "Exposición solar": "Sol pleno, evitar zonas con heladas tardías (floración muy temprana)",
        "Época de plantación": "Jun-Ago (reposo)",
        "Distancia de plantación": "5-6 m",
        "Nivel de mantenimiento": "Medio (riesgo de helada en flor)",
        "Tiempo hasta producción": "3-4 años",
        "Vida productiva": "30 – 50 años",
        "Compatibilidad en patio": "Limitado (árbol grande)",
        "Compatibilidad en maceta": "No",
        "Horas de frío necesarias": "200-700 horas bajo 7°C",
        "Temperatura mínima": "-15°C planta reposo / -2°C flor (MUY sensible)",
        "Temperatura máxima": "35°C",
        "Polinización": "La mayoría necesita polinizador. Lauranne y Guara son autofértiles.",
        "Variedades recomendadas": "Nonpareil, Carmel, Marcona, Lauranne (autofértil)",
        "Tamaño adulto": "5 – 8 metros",
        "Zonas recomendadas": "",
        "Observaciones": "Floración de julio-agosto: el frutal con mayor riesgo de helada de todo el catálogo."
      },
      "riego": [
        {
          "etapa": "Brotación-floración",
          "meses": "Ago-Sep",
          "freq": "Cada 10-15 días",
          "vol": "25-30 L",
          "senal": "Flores blancas masivas",
          "tip": "Almendro florece ANTES que todos los carozos. La flor es muy sensible al frío porque abre cuando aún hay riesgo de helada"
        },
        {
          "etapa": "Cuaja",
          "meses": "Sep-Oct",
          "freq": "Cada 7-10 días",
          "vol": "40 L",
          "senal": "Frutitos verdes",
          "tip": "La abeja es ESENCIAL: almendro depende 100% de abejas para polinización (no hay viento suficiente)"
        },
        {
          "etapa": "Crecimiento",
          "meses": "Oct-Dic",
          "freq": "Cada 7-10 días",
          "vol": "50-60 L",
          "senal": "Almendras verdes",
          "tip": "La cáscara verde protege la almendra mientras la semilla acumula aceite y proteína"
        },
        {
          "etapa": "Llenado",
          "meses": "Dic-Ene",
          "freq": "Cada 7 días",
          "vol": "50 L",
          "senal": "Llenando",
          "tip": "La almendra se llena de aceite (50-60%). El aceite es la reserva energética de la semilla para germinar"
        },
        {
          "etapa": "Maduración",
          "meses": "Feb-Mar",
          "freq": "Cada 10-15 días",
          "vol": "30 L",
          "senal": "Cáscara verde seca",
          "tip": "Reducir mucho. El almendro TOLERA sequía mejor que casi cualquier frutal: adaptado a clima mediterráneo seco"
        },
        {
          "etapa": "Postcosecha-reposo",
          "meses": "Abr-Jul",
          "freq": "Mínimo",
          "vol": "Solo si seco",
          "senal": "Sin hojas",
          "tip": "Muy tolerante a sequía"
        }
      ],
      "fert": [
        {
          "mes": "Jul",
          "fase": "Pre-brotación",
          "prod": "Compost + salitre",
          "dosis": "5 kg + 200g",
          "donde": "Bajo copa",
          "porque": "Energía para floración temprana"
        },
        {
          "mes": "Ago-Sep",
          "fase": "Floración-cuaja",
          "prod": "Foliar boro",
          "dosis": "5g/20L",
          "donde": "Pulverizar",
          "porque": "Boro CRÍTICO para tubo polínico. Sin boro: flores abiertas pero sin cuaja (flor estéril)"
        },
        {
          "mes": "Oct-Nov",
          "fase": "Crecimiento",
          "prod": "Nitrato potasio",
          "dosis": "200g",
          "donde": "Bajo copa",
          "porque": "Potasio transporta aceite a la semilla"
        },
        {
          "mes": "Ene",
          "fase": "Llenado",
          "prod": "Sulpomag",
          "dosis": "150g",
          "donde": "Bajo copa",
          "porque": "Mg para mantener hojas verdes en verano seco"
        },
        {
          "mes": "Abr",
          "fase": "Postcosecha",
          "prod": "Compost + superfosfato",
          "dosis": "5 kg + 200g",
          "donde": "Bajo copa",
          "porque": "Reservas"
        }
      ],
      "san": [
        {
          "nombre": "Monilia (M. laxa)",
          "sintoma": "Flores marchitas pegadas al árbol",
          "epoca": "Floración (ago-sep)",
          "org": "Caldo bordelés",
          "quim": "Iprodione",
          "fisiologia": "Igual que en damasco: el hongo ataca flores húmedas. Peor en años lluviosos durante floración. Sacar flores momificadas"
        },
        {
          "nombre": "Torque/Cloca",
          "sintoma": "Hojas arrugadas rojas",
          "epoca": "Brotación",
          "org": "Cobre preventivo julio",
          "quim": "Oxicloruro cobre",
          "fisiologia": "Mismo hongo que duraznero. Cobre ANTES de brotar"
        },
        {
          "nombre": "Fusicocum (cancrosis)",
          "sintoma": "Ramas secas con goma",
          "epoca": "Todo año",
          "org": "Cobre invernal",
          "quim": "Cobre + cicatrizante",
          "fisiologia": "Hongo entra por heridas de poda. Las toxinas del hongo matan los tejidos de la corteza. Sellar TODO corte de poda"
        },
        {
          "nombre": "Avispa taladro (Scolytus amygdali)",
          "sintoma": "Agujeros redondos en tronco, aserrín",
          "epoca": "Primavera",
          "org": "Cuidar vigor del árbol",
          "quim": "—",
          "fisiologia": "Solo ataca árboles DÉBILES o estresados. Un almendro sano y bien regado no es atacado. Es un indicador de que algo anda mal"
        }
      ],
      "poda": [
        {
          "tipo": "Formación (año 1-3)",
          "cuando": "Jun-Jul",
          "que": "Copa abierta 3-4 ramas principales",
          "herr": "Tijera + serrucho",
          "porque": "Igual que duraznero: centro abierto para luz y ventilación",
          "error": "Centro abierto"
        },
        {
          "tipo": "Producción",
          "cuando": "Jun-Jul",
          "que": "Secas, cruzadas, renovar madera vieja. Poco",
          "herr": "Tijera + serrucho",
          "porque": "Almendro produce en ramilletes de mayo (estructuras cortas con múltiples yemas florales). NO cortarlos. Renovar madera vieja (>5 años)",
          "error": "No podar mucho: baja producción"
        }
      ],
      "cal": [
        {
          "mes": "Enero",
          "etapa": "Maduración / Cosecha",
          "riego": "Cada 14-20 días",
          "nutr": "Sulfato de potasio",
          "san": "Trips, Polilla",
          "alerta": "Pelón seco y abierto: momento de cosechar"
        },
        {
          "mes": "Febrero",
          "etapa": "Cosecha plena / Post-cosecha",
          "riego": "Cada 20-30 días",
          "nutr": "Compost 10-15 kg",
          "san": "Revisión general",
          "alerta": "Sacudir o varear"
        },
        {
          "mes": "Marzo",
          "etapa": "Post-cosecha",
          "riego": "Mínimo",
          "nutr": "Ninguna",
          "san": "Ninguna",
          "alerta": "Inicio de brotación vegetativa"
        },
        {
          "mes": "Abril",
          "etapa": "Reposo vegetativo",
          "riego": "Mínimo",
          "nutr": "Superfosfato",
          "san": "Revisión",
          "alerta": "El almendro pierde hojas en otoño"
        },
        {
          "mes": "Mayo",
          "etapa": "Reposo pleno",
          "riego": "Mínimo",
          "nutr": "Ninguna",
          "san": "Aceite mineral",
          "alerta": "Conteo de horas de frío"
        },
        {
          "mes": "Junio",
          "etapa": "Pre-floración",
          "riego": "Cada 14 días",
          "nutr": "Urea 150-200 g",
          "san": "Inspección",
          "alerta": "Yemas florales hinchándose"
        },
        {
          "mes": "Julio",
          "etapa": "Floración (muy temprana)",
          "riego": "Cada 14-20 días",
          "nutr": "NPK 10-20-10",
          "san": "Monilia en flor",
          "alerta": "ALERTA HELADAS: el almendro florece en julio-agosto"
        },
        {
          "mes": "Agosto",
          "etapa": "Floración / Cuaje",
          "riego": "Cada 10-14 días",
          "nutr": "Nitrato de calcio",
          "san": "Monilia, Trips",
          "alerta": "Proteger flores de heladas nocturnas"
        },
        {
          "mes": "Septiembre",
          "etapa": "Crecimiento del fruto",
          "riego": "Cada 10-14 días",
          "nutr": "Nitrato de calcio",
          "san": "Anarsia, Chanchito",
          "alerta": "Frutos en desarrollo"
        },
        {
          "mes": "Octubre",
          "etapa": "Llenado",
          "riego": "Cada 10-14 días",
          "nutr": "Nitrato de potasio",
          "san": "Cribado, Trips",
          "alerta": "Llenado de la almendra"
        },
        {
          "mes": "Noviembre",
          "etapa": "Llenado / Pre-maduración",
          "riego": "Cada 10-14 días",
          "nutr": "Nitrato de potasio",
          "san": "Anarsia",
          "alerta": "Cáscara endureciéndose"
        },
        {
          "mes": "Diciembre",
          "etapa": "Maduración temprana",
          "riego": "Reducir",
          "nutr": "Ninguna",
          "san": "Trips",
          "alerta": "Variedades tempranas (Nonpareil) madurando"
        }
      ],
      "cos": {
        "Cuándo": "Feb a Abr. Cáscara verde se abre y seca",
        "Cómo saber": "Cáscara verde exterior se abre, almendra visible, seca al tacto. Pelón (cáscara verde) se despega fácil",
        "Técnica": "Sacudir ramas con vara o máquina. Recoger sobre malla en suelo. NO dejar en suelo húmedo",
        "Postcosecha": "Secar al sol 3-5 días. Con cáscara: guardar seco 12+ meses. Pelar y guardar en frasco hermético",
        "Rendimiento esperado": "10-25 kg almendra con cáscara/árbol"
      }
    },
    "fenologia": {
      "Norte": {
        "brotacion": "Jul",
        "floracion": "Jul-Ago",
        "cuaja": "Ago-Sep",
        "cos_ini": "Ene",
        "cos_fin": "Mar",
        "notas": "Floración muy temprana. Riego obligatorio."
      },
      "Valparaíso-Aconcagua": {
        "brotacion": "Jul-Ago",
        "floracion": "Ago",
        "cuaja": "Sep",
        "cos_ini": "Feb",
        "cos_fin": "Mar",
        "notas": "Interior viable. Guara: autofértil, flor tardía."
      },
      "Santiago-RM": {
        "brotacion": "Ago",
        "floracion": "Ago",
        "cuaja": "Sep",
        "cos_ini": "Feb",
        "cos_fin": "Mar",
        "notas": "Florece MUY temprano. RIESGO helada tardía. Guara o Tuono."
      },
      "Centro-Sur": {
        "brotacion": "Ago",
        "floracion": "Ago-Sep",
        "cuaja": "Sep-Oct",
        "cos_ini": "Feb",
        "cos_fin": "Abr",
        "notas": "Excelente zona. Guara: autofértil, la más plantada en Chile."
      },
      "Transición": {
        "brotacion": "Ago-Sep",
        "floracion": "Sep",
        "cuaja": "Oct",
        "cos_ini": "Mar",
        "cos_fin": "Abr",
        "notas": "RIESGO ALTO: heladas en floración (sep) frecuentes en Ñuble."
      },
      "Sur": null
    },
    "consejos": [
      "Florece en agosto: si su zona tiene heladas en ago-sep, plante Guara o Tuono (floración tardía).",
      "Guara es AUTOFÉRTIL: no necesita polinizador. Ideal para jardines con un solo árbol.",
      "Tolera SEQUÍA mejor que casi cualquier frutal: adaptado al mediterráneo seco.",
      "Almendras AMARGAS son TÓXICAS (amigdalina → cianuro): comprar SOLO en viveros certificados.",
      "La floración del almendro (agosto) es espectacular: blanca y masiva."
    ]
  },
  "Arandano": {
    "ficha": {
      "nc": "Vaccinium corymbosum",
      "gr": "Baya",
      "desc": {
        "Requerimiento hídrico": "Alto (raíz superficial, riego frecuente)",
        "Suelo": "Ácido, rico en materia orgánica (turba/compost), MUY buen drenaje",
        "pH del suelo": "4.5-5.5 (¡el más ácido del catálogo!)",
        "Exposición solar": "Sol pleno a semisombra",
        "Época de plantación": "Jun-Ago o abr-may (contenedor)",
        "Distancia de plantación": "1-1.5 m (ideal para maceta grande)",
        "Nivel de mantenimiento": "Medio (requiere sustrato ácido, mulch de corteza de pino)",
        "Tiempo hasta producción": "2-3 años",
        "Vida productiva": "20 – 30 años",
        "Compatibilidad en patio": "Sí",
        "Compatibilidad en maceta": "Sí, excelente (maceta 40-50 L con sustrato ácido)",
        "Horas de frío necesarias": "400-1000 horas bajo 7°C",
        "Temperatura mínima": "-15°C planta / -2.3°C cuaja",
        "Temperatura máxima": "32°C (requiere sombra parcial en calor extremo)",
        "Polinización": "Autofértil pero mejora notablemente con 2 variedades compatibles",
        "Variedades recomendadas": "O'Neal, Sharpblue (bajo frío); Brigitta, Duke, Bluecrop (alto frío)",
        "Tamaño adulto": "1 – 2 metros",
        "Zonas recomendadas": "",
        "Observaciones": "Acidificar suelo con azufre o sustrato de turba; nunca regar con agua muy alcalina."
      },
      "riego": [
        {
          "etapa": "Brotación",
          "meses": "Sep",
          "freq": "Cada 3-5 días",
          "vol": "5-10 L",
          "senal": "Hojas y flores",
          "tip": "Raíz MUY SUPERFICIAL (primeros 20 cm): se seca en HORAS. Riego frecuente poco volumen. INIA"
        },
        {
          "etapa": "Floración",
          "meses": "Oct",
          "freq": "Cada 3-5 días",
          "vol": "8-10 L",
          "senal": "Flores acampanadas",
          "tip": "No mojar flores. Necesita abejas: flores acampanadas dificultan autopolinización"
        },
        {
          "etapa": "Cuaja-crecimiento",
          "meses": "Nov-Dic",
          "freq": "Cada 2-3 días",
          "vol": "10-15 L",
          "senal": "Frutos verdes-rosados",
          "tip": "CRÍTICO. Raíz superficial sin pelos absorbentes: depende de micorrizas (hongos simbióticos) que necesitan humedad constante"
        },
        {
          "etapa": "Maduración",
          "meses": "Dic-Feb",
          "freq": "Cada 2-3 días",
          "vol": "10-15 L",
          "senal": "Frutos azules",
          "tip": "Mantener constante. El color azul viene de ANTOCIANINAS que se sintetizan con luz + madurez"
        },
        {
          "etapa": "Postcosecha",
          "meses": "Feb-Abr",
          "freq": "Cada 5 días",
          "vol": "8 L",
          "senal": "Hojas activas",
          "tip": "Reservas. Las yemas florales del próximo año se forman AHORA"
        },
        {
          "etapa": "Reposo",
          "meses": "May-Ago",
          "freq": "Cada 10-15 días",
          "vol": "5 L",
          "senal": "Hojas caen/rojean",
          "tip": "No dejar secar: raíz superficial muere con sequía total"
        }
      ],
      "fert": [
        {
          "mes": "Ago",
          "fase": "Pre-brotación",
          "prod": "Azufre elemental + compost ÁCIDO (aserrín pino)",
          "dosis": "100g azufre + 3kg compost",
          "donde": "Mulch bajo planta",
          "porque": "pH 4.5-5.5 es REGLA N°1. El arándano evolucionó en suelos ácidos de bosques de coníferas. Sus raíces NO funcionan en pH > 5.5"
        },
        {
          "mes": "Sep",
          "fase": "Brotación",
          "prod": "Sulfato de amonio (NO urea, NO salitre)",
          "dosis": "50g",
          "donde": "Bajo planta, regar",
          "porque": "SOLO fertilizantes ÁCIDOS. Urea y salitre SUBEN el pH. Sulfato de amonio lo BAJA. INIA: error más frecuente = usar cal o ceniza"
        },
        {
          "mes": "Oct",
          "fase": "Floración",
          "prod": "Foliar boro",
          "dosis": "2.5g/20L",
          "donde": "Pulverizar suave",
          "porque": "Mejora cuaja. Flores acampanadas necesitan abeja que entre y toque estigma + anteras"
        },
        {
          "mes": "Nov",
          "fase": "Crecimiento",
          "prod": "Sulfato amonio 2da",
          "dosis": "50g",
          "donde": "Bajo planta",
          "porque": "Moderado. Exceso N = crecimiento vegetativo en vez de fruta"
        },
        {
          "mes": "Dic",
          "fase": "Fructificación",
          "prod": "Sulpomag",
          "dosis": "50g",
          "donde": "Bajo planta",
          "porque": "K para color azul (activa enzimas de antocianinas). Mg para clorofila"
        },
        {
          "mes": "Mar",
          "fase": "Postcosecha",
          "prod": "Compost ÁCIDO (aserrín pino, corteza)",
          "dosis": "3-5 kg mulch",
          "donde": "Sobre suelo",
          "porque": "Repone acidez. La descomposición de coníferas produce ácidos orgánicos que mantienen pH bajo"
        },
        {
          "mes": "NUNCA",
          "fase": "—",
          "prod": "NUNCA usar cal, ceniza, guano gallina, estiércol",
          "dosis": "—",
          "donde": "—",
          "porque": "SUBEN pH y MATAN al arándano. La cal es VENENO para arándano. INIA: el error que más plantas mata"
        }
      ],
      "san": [
        {
          "nombre": "Botrytis",
          "sintoma": "Moho gris en frutos",
          "epoca": "Maduración húmeda",
          "org": "Ventilación (poda)",
          "quim": "Iprodione",
          "fisiologia": "Hongo prospera en ambiente húmedo sin aire. Poda de ventilación + no cosechar mojados = prevención"
        },
        {
          "nombre": "Drosophila suzukii",
          "sintoma": "Frutos blandos con larvas diminutas",
          "epoca": "Maduración",
          "org": "Trampas vinagre manzana + levadura",
          "quim": "Spinosad",
          "fisiologia": "PEOR plaga actual del arándano. Mosca de alas manchadas perfora piel fina del fruto maduro. INIA: trampas monitoreo desde noviembre"
        },
        {
          "nombre": "Clorosis férrica",
          "sintoma": "Hojas amarillas venas verdes",
          "epoca": "Cuando pH > 5.5",
          "org": "Sulfato ferroso 30g + bajar pH",
          "quim": "Quelato EDDHA",
          "fisiologia": "NO es falta de hierro: es pH MUY ALTO. El hierro está en el suelo pero en pH alto se vuelve INSOLUBLE (como si estuviera en caja fuerte que la raíz no abre)"
        },
        {
          "nombre": "Phytophthora raíz",
          "sintoma": "Planta decae rápido, raíces café",
          "epoca": "Encharcamiento",
          "org": "Drenaje OBLIGATORIO",
          "quim": "Fosetil-Al",
          "fisiologia": "NO ENCHARCAR jamás. El hongo nada en agua libre hacia las raíces. Arándano sin drenaje = muerte segura"
        }
      ],
      "poda": [
        {
          "tipo": "Formación año 1-3",
          "cuando": "Jul",
          "que": "SACAR TODAS las flores año 1-2. Seleccionar 5-6 cañas",
          "herr": "Tijera",
          "porque": "No dejarlo producir joven: se AGOTA y queda enano. Los primeros 2 años son para CRECER raíces y estructura. INIA: error frecuente",
          "error": "Producir año 1 = planta enana"
        },
        {
          "tipo": "Renovación anual",
          "cuando": "Jul",
          "que": "Sacar cañas >4 años (gruesas, grises). Dejar jóvenes (rojizas). Renovar 1/4 cada año",
          "herr": "Tijera",
          "porque": "Arándano produce MEJOR en madera de 2-3 años. Después de 4 años la caña produce frutos cada vez más chicos. Renovar mantiene calibre",
          "error": "No renovar = fruta chica"
        },
        {
          "tipo": "Verde",
          "cuando": "Nov",
          "que": "Brotes débiles, cruzados internos",
          "herr": "A mano",
          "porque": "Ventilación = menos Botrytis. El aire que circula seca la humedad donde crece el hongo",
          "error": "Densifica si no se hace"
        }
      ],
      "cal": [
        {
          "mes": "Enero",
          "etapa": "Maduración / Cosecha temprana",
          "riego": "Cada 5-7 días",
          "nutr": "Ninguna",
          "san": "Drosophila, Botrytis",
          "alerta": "Cosechar por pasadas: maduran escalonadamente"
        },
        {
          "mes": "Febrero",
          "etapa": "Cosecha plena",
          "riego": "Cada 5-7 días",
          "nutr": "Ninguna",
          "san": "Drosophila, Botrytis",
          "alerta": "2-3 pasadas de cosecha por semana"
        },
        {
          "mes": "Marzo",
          "etapa": "Cosecha tardía / Post-cosecha",
          "riego": "Cada 7-10 días",
          "nutr": "Compost de pino",
          "san": "Revisión",
          "alerta": "Aplicar mulch ácido post-cosecha"
        },
        {
          "mes": "Abril",
          "etapa": "Post-cosecha / Inicio reposo",
          "riego": "Cada 7-14 días",
          "nutr": "Ninguna",
          "san": "Análisis pH suelo",
          "alerta": "Corregir pH si es necesario"
        },
        {
          "mes": "Mayo",
          "etapa": "Reposo invernal",
          "riego": "Cada 7-14 días",
          "nutr": "Azufre si pH alto",
          "san": "Ninguna",
          "alerta": "Nunca dejar secar: raíces superficiales"
        },
        {
          "mes": "Junio",
          "etapa": "Reposo / Poda",
          "riego": "Cada 7-14 días",
          "nutr": "Ninguna",
          "san": "Inspección",
          "alerta": "Poda de renovación invernal"
        },
        {
          "mes": "Julio",
          "etapa": "Reposo / Fin poda",
          "riego": "Cada 7-14 días",
          "nutr": "Ninguna",
          "san": "Ninguna",
          "alerta": "Finalizar poda"
        },
        {
          "mes": "Agosto",
          "etapa": "Pre-brotación",
          "riego": "Cada 5-7 días",
          "nutr": "Sulfato de amonio 50-80 g",
          "san": "Ninguna",
          "alerta": "Preparar para brotación"
        },
        {
          "mes": "Septiembre",
          "etapa": "Brotación / Floración",
          "riego": "Cada 5-7 días",
          "nutr": "Fertilizante ácido",
          "san": "Trips",
          "alerta": "Flores acampanadas: verificar abejas"
        },
        {
          "mes": "Octubre",
          "etapa": "Cuaje / Engrose temprano",
          "riego": "Cada 4-5 días",
          "nutr": "Sulfato de potasio",
          "san": "Trips, Cochinilla",
          "alerta": "Alta sensibilidad a sequía: no descuidar"
        },
        {
          "mes": "Noviembre",
          "etapa": "Engrose",
          "riego": "Cada 4-5 días",
          "nutr": "Quelato de hierro si amarilleo",
          "san": "Mummyberry, Trips",
          "alerta": "Revisar color de hojas: amarillo = pH problema"
        },
        {
          "mes": "Diciembre",
          "etapa": "Maduración temprana",
          "riego": "Cada 5-7 días",
          "nutr": "Ninguna",
          "san": "Drosophila, Botrytis",
          "alerta": "Primeras bayas madurando (variedades tempranas)"
        }
      ],
      "cos": {
        "Cuándo": "Valpo: oct-dic. Santiago-Maule: nov-feb. ÑUBLE: DIC-MAR(inicio). Sur: ene-mar. INIA: cosechar 2-3x/semana",
        "Cómo saber": "Azul oscuro completo. Toque suave: si CAE SOLO está listo. Si resiste, espere 2-3 días",
        "Técnica": "Toque suave pulgar+índice: si cae, maduro. 2-3 veces por semana. Recipientes poco profundos. Sombra",
        "Postcosecha": "Mesa: 5-7 días. Refri 0°C: 2-3 semanas. CONGELAR: 6-12 meses (excelente). No lavar hasta consumir",
        "Rendimiento esperado": "3-8 kg/planta. 8-12 ton/ha"
      }
    },
    "fenologia": {
      "Norte": null,
      "Valparaíso-Aconcagua": {
        "brotacion": "Ago-Sep",
        "floracion": "Sep-Oct",
        "cuaja": "Oct",
        "cos_ini": "Oct",
        "cos_fin": "Dic",
        "notas": "O'Neal fines oct. Suelo ácido obligatorio."
      },
      "Santiago-RM": {
        "brotacion": "Sep",
        "floracion": "Oct",
        "cuaja": "Oct-Nov",
        "cos_ini": "Nov",
        "cos_fin": "Ene",
        "notas": "Nov-Ene. pH 4.5-5.5 obligatorio."
      },
      "Centro-Sur": {
        "brotacion": "Sep",
        "floracion": "Oct",
        "cuaja": "Nov",
        "cos_ini": "Nov",
        "cos_fin": "Feb",
        "notas": "Maule concentra 32.6% superficie nacional."
      },
      "Transición": {
        "brotacion": "Sep-Oct",
        "floracion": "Oct",
        "cuaja": "Nov",
        "cos_ini": "Dic",
        "cos_fin": "Mar",
        "notas": "Ñuble 4.142 ha. DIC-FEB máximo. Ojo: NO en mayo."
      },
      "Sur": {
        "brotacion": "Oct",
        "floracion": "Oct-Nov",
        "cuaja": "Nov-Dic",
        "cos_ini": "Ene",
        "cos_fin": "Mar",
        "notas": "Araucanía 11.7% sup. nacional. Ene-mar."
      }
    },
    "consejos": [
      "pH ÁCIDO 4.5-5.5 es la REGLA N°1. Un arándano en suelo neutro o alcalino no produce.",
      "NUNCA aplicar cal, ceniza ni guano de gallina: suben el pH y matan al arándano.",
      "Mulch ácido PERMANENTE: aserrín o corteza de pino. Descomponiéndose mantiene el pH bajo.",
      "En Ñuble: cosecha de diciembre a inicios de marzo. NO esperar mayo.",
      "Plantar 2+ variedades para polinización cruzada y mayor rendimiento.",
      "Drosophila suzukii: instalar trampas de vinagre de manzana desde noviembre (INIA)."
    ]
  },
  "Avellano Europeo": {
    "ficha": {
      "nc": "Corylus avellana",
      "gr": "Fruto seco",
      "desc": {
        "Requerimiento hídrico": "Medio-Alto (700 mm o riego equivalente, crítico may-jul)",
        "Suelo": "Franco, profundo, buen drenaje, NO calcáreo (sensible a asfixia radicular)",
        "pH del suelo": "6.0-7.0",
        "Exposición solar": "Sol pleno",
        "Época de plantación": "Jun-Ago (reposo)",
        "Distancia de plantación": "5-6 m (árbol/arbusto grande, requiere espacio amplio)",
        "Nivel de mantenimiento": "Medio (poda de formación, requiere polinizador cercano)",
        "Tiempo hasta producción": "4-5 años",
        "Compatibilidad en patio": "Limitado (necesita espacio grande, mejor en parcela)",
        "Compatibilidad en maceta": "No",
        "Horas de frío necesarias": "≥700 horas bajo 7°C",
        "Temperatura mínima": "-8°C (sensible a helada tardía en floración muy temprana jul-ago)",
        "Temperatura máxima": "32°C (sensible a calor seco extremo)",
        "Zonas recomendadas": "",
        "Observaciones": "Chile es el principal productor mundial fuera del hemisferio norte; polo productivo en Biobío-Araucanía."
      },
      "riego": [
        {
          "etapa": "Reposo",
          "meses": "Jun-Jul",
          "freq": "Solo si suelo seco",
          "vol": "20-25 L cada 15 días",
          "senal": "Sin hojas, floración en curso (florece en pleno invierno)",
          "tip": "Aunque no tiene hojas, la floración de invierno exige humedad de suelo constante para la fecundación"
        },
        {
          "etapa": "Brotación",
          "meses": "Ago-Sep",
          "freq": "Cada 7-10 días",
          "vol": "25-30 L",
          "senal": "Hojas nuevas expandiéndose",
          "tip": "El período mayo-julio (floración-inducción-crecimiento del grano) es el más exigente en agua de todo el ciclo"
        },
        {
          "etapa": "Crecimiento del fruto",
          "meses": "Oct-Ene",
          "freq": "Cada 7 días",
          "vol": "30-35 L",
          "senal": "Avellanas verdes en formación",
          "tip": "El llenado del grano requiere agua constante; el déficit reduce el calibre y el peso final"
        },
        {
          "etapa": "Maduración-cosecha",
          "meses": "Feb-Abr",
          "freq": "Cada 10-12 días",
          "vol": "20 L",
          "senal": "Cáscara verde se abre y seca",
          "tip": "Reducir riego gradualmente ayuda al secado natural del fruto en la planta"
        }
      ],
      "fert": [
        {
          "mes": "Ago",
          "fase": "Pre-brotación",
          "prod": "Compost + guano",
          "dosis": "5-6 kg/planta",
          "donde": "Bajo copa, en banda",
          "porque": "Aporta reservas de liberación lenta para sostener el crecimiento vegetativo de primavera"
        },
        {
          "mes": "Sep-Oct",
          "fase": "Brotación",
          "prod": "Nitrato de amonio",
          "dosis": "150 g/planta",
          "donde": "Bajo copa, regar después",
          "porque": "Sostiene el desarrollo foliar que alimentará el llenado del fruto en verano"
        },
        {
          "mes": "Nov-Dic",
          "fase": "Crecimiento del fruto",
          "prod": "Sulfato de potasio",
          "dosis": "120 g/planta",
          "donde": "Bajo copa",
          "porque": "El potasio es clave para el llenado y calidad del grano dentro de la cáscara"
        },
        {
          "mes": "Feb",
          "fase": "Postcosecha",
          "prod": "Compost + fosfato",
          "dosis": "4 kg + 150g",
          "donde": "Bajo copa",
          "porque": "Estimula raíces nuevas de cara a la floración invernal, que ocurre muy temprano"
        }
      ],
      "san": [
        {
          "nombre": "Bacteriosis (Xanthomonas arboricola)",
          "sintoma": "Manchas necróticas en hojas y frutos, muerte de brotes",
          "epoca": "Primavera húmeda",
          "org": "Cobre preventivo en brotación",
          "quim": "Oxicloruro de cobre",
          "fisiologia": "Entra por heridas y estomas con lluvia; evitar podar en época húmeda"
        },
        {
          "nombre": "Barrenador (Curculio nucum)",
          "sintoma": "Orificio en la avellana, larva interior",
          "epoca": "Verano (llenado de fruto)",
          "org": "Recolección y destrucción de frutos caídos",
          "quim": "Deltametrina",
          "fisiologia": "Hembra oviposita en fruto en desarrollo; el control cultural es clave"
        },
        {
          "nombre": "Cytospora (cancro)",
          "sintoma": "Cancros en tronco y ramas, muerte regresiva",
          "epoca": "Todo el año, más en plantas estresadas",
          "org": "Poda de partes afectadas, evitar heridas",
          "quim": "Sin control químico curativo eficaz",
          "fisiologia": "Hongo oportunista en heridas o estrés hídrico"
        }
      ],
      "poda": [
        {
          "tipo": "Formación",
          "cuando": "Jun-Jul",
          "que": "Conducir 4-6 varas principales en forma de copa abierta o mata",
          "herr": "Tijera + serrucho",
          "porque": "Forma abierta favorece la entrada de luz, necesaria para un buen llenado de fruto",
          "error": "Dejar crecer como matorral cerrado sin estructura"
        },
        {
          "tipo": "Poda de producción",
          "cuando": "Jun-Jul",
          "que": "Eliminar chupones de la base y ramas cruzadas o secas",
          "herr": "Tijera",
          "porque": "Los chupones basales consumen recursos sin aportar producción",
          "error": "Dejar acumular chupones año tras año"
        }
      ],
      "cal": [
        {
          "mes": "Enero",
          "etapa": "Crecimiento del fruto",
          "riego": "Cada 7 días · 30-35 L",
          "nutr": "Sin fertilización programada este mes",
          "san": "Vigilar: Cytospora (cancro)",
          "alerta": "Vigilar Cytospora (cancro)"
        },
        {
          "mes": "Febrero",
          "etapa": "Maduración-cosecha",
          "riego": "Cada 10-12 días · 20 L",
          "nutr": "Compost + fosfato (4 kg + 150g)",
          "san": "Vigilar: Cytospora (cancro)",
          "alerta": "Vigilar Cytospora (cancro)"
        },
        {
          "mes": "Marzo",
          "etapa": "Maduración-cosecha",
          "riego": "Cada 10-12 días · 20 L",
          "nutr": "Sin fertilización programada este mes",
          "san": "Vigilar: Cytospora (cancro)",
          "alerta": "Vigilar Cytospora (cancro)"
        },
        {
          "mes": "Abril",
          "etapa": "Maduración-cosecha",
          "riego": "Cada 10-12 días · 20 L",
          "nutr": "Sin fertilización programada este mes",
          "san": "Vigilar: Cytospora (cancro)",
          "alerta": "Vigilar Cytospora (cancro)"
        },
        {
          "mes": "Mayo",
          "etapa": "Mantenimiento",
          "riego": "Riego de mantenimiento",
          "nutr": "Sin fertilización programada este mes",
          "san": "Vigilar: Cytospora (cancro)",
          "alerta": "Vigilar Cytospora (cancro)"
        },
        {
          "mes": "Junio",
          "etapa": "Reposo",
          "riego": "Solo si suelo seco · 20-25 L cada 15 días",
          "nutr": "Sin fertilización programada este mes",
          "san": "Vigilar: Cytospora (cancro)",
          "alerta": "Vigilar Cytospora (cancro)"
        },
        {
          "mes": "Julio",
          "etapa": "Reposo",
          "riego": "Solo si suelo seco · 20-25 L cada 15 días",
          "nutr": "Sin fertilización programada este mes",
          "san": "Vigilar: Cytospora (cancro)",
          "alerta": "Vigilar Cytospora (cancro)"
        },
        {
          "mes": "Agosto",
          "etapa": "Brotación",
          "riego": "Cada 7-10 días · 25-30 L",
          "nutr": "Compost + guano (5-6 kg/planta)",
          "san": "Vigilar: Cytospora (cancro)",
          "alerta": "Vigilar Cytospora (cancro)"
        },
        {
          "mes": "Septiembre",
          "etapa": "Brotación",
          "riego": "Cada 7-10 días · 25-30 L",
          "nutr": "Nitrato de amonio (150 g/planta)",
          "san": "Vigilar: Cytospora (cancro)",
          "alerta": "Vigilar Cytospora (cancro)"
        },
        {
          "mes": "Octubre",
          "etapa": "Crecimiento del fruto",
          "riego": "Cada 7 días · 30-35 L",
          "nutr": "Nitrato de amonio (150 g/planta)",
          "san": "Vigilar: Cytospora (cancro)",
          "alerta": "Vigilar Cytospora (cancro)"
        },
        {
          "mes": "Noviembre",
          "etapa": "Crecimiento del fruto",
          "riego": "Cada 7 días · 30-35 L",
          "nutr": "Sulfato de potasio (120 g/planta)",
          "san": "Vigilar: Cytospora (cancro)",
          "alerta": "Vigilar Cytospora (cancro)"
        },
        {
          "mes": "Diciembre",
          "etapa": "Crecimiento del fruto",
          "riego": "Cada 7 días · 30-35 L",
          "nutr": "Sulfato de potasio (120 g/planta)",
          "san": "Vigilar: Cytospora (cancro)",
          "alerta": "Vigilar Cytospora (cancro)"
        }
      ],
      "cos": {
        "Cuándo": "Mar-Abr",
        "Cómo saber": "Las cáscaras (involucros) se abren solas y el fruto cae al suelo o se desprende con un leve movimiento",
        "Técnica": "Recolectar del suelo con red o rastrillo, o varear ramas altas con cuidado",
        "Postcosecha": "Secar al sol o en secador 5-7 días hasta bajar la humedad interna antes de guardar",
        "Rendimiento esperado": "3-8 kg/planta adulta"
      }
    },
    "fenologia": {
      "Norte": null,
      "Valparaíso-Aconcagua": null,
      "Santiago-RM": {
        "brotacion": "Ago-Sep",
        "floracion": "Jun-Jul",
        "cuaja": "Oct",
        "cos_ini": "Mar",
        "cos_fin": "Abr",
        "notas": "Viable en RM, mejor en sectores frescos."
      },
      "Centro-Sur": {
        "brotacion": "Ago-Sep",
        "floracion": "Jun-Jul",
        "cuaja": "Oct",
        "cos_ini": "Mar",
        "cos_fin": "Abr",
        "notas": "Buena adaptación en Maule-Biobío."
      },
      "Transición": {
        "brotacion": "Ago-Sep",
        "floracion": "Jun-Jul",
        "cuaja": "Oct-Nov",
        "cos_ini": "Mar",
        "cos_fin": "Abr",
        "notas": "Polo productivo nacional: Biobío-Araucanía."
      },
      "Sur": null
    },
    "consejos": [
      "Chile produce avellanas de alta calidad: Biobío y Araucanía concentran el 90% de la producción.",
      "NECESITA polinizador: plantar Daviana + Tonda Romana es la combinación clásica.",
      "El avellano se poliniza por viento: plantar 2+ variedades en radio de 50 metros.",
      "Cosecha fácil: los frutos caen solos. Usar malla bajo el árbol y recoger cada 2-3 días.",
      "Secar bien antes de guardar: con humedad se enmohece. Límite máximo 6% de humedad."
    ]
  },
  "Caqui": {
    "ficha": {
      "nc": "Diospyros kaki",
      "gr": "Otros",
      "desc": {
        "Requerimiento hídrico": "Medio",
        "Suelo": "Franco, buen drenaje",
        "pH del suelo": "6.0-7.5",
        "Exposición solar": "Sol pleno",
        "Época de plantación": "Jun-Ago (reposo)",
        "Distancia de plantación": "4-5 m",
        "Nivel de mantenimiento": "Bajo",
        "Tiempo hasta producción": "3-4 años",
        "Vida productiva": "40 – 70 años",
        "Compatibilidad en patio": "Sí, excelente",
        "Compatibilidad en maceta": "Limitado (maceta grande)",
        "Horas de frío necesarias": "100-500 horas bajo 7°C",
        "Temperatura mínima": "-15°C planta reposo (MUY resistente) / -1.5°C flor",
        "Temperatura máxima": "35°C",
        "Polinización": "Mayormente autofértil; polinizador aumenta producción",
        "Variedades recomendadas": "Rojo Brillante, Triumph (Hachiya), Fuyu (no astringente)",
        "Tamaño adulto": "5 – 8 metros",
        "Zonas recomendadas": "",
        "Observaciones": "Muy resistente al frío invernal; buena opción para zona sur."
      },
      "riego": [
        {
          "etapa": "Brotación",
          "meses": "Sep-Oct",
          "freq": "Cada 10-15 días",
          "vol": "25 L",
          "senal": "Hojas brotando TARDE",
          "tip": "Caqui brota MUY TARDE (octubre cuando otros ya tienen hojas). No preocuparse: es normal. Necesita calor acumulado para activar brotación"
        },
        {
          "etapa": "Crecimiento",
          "meses": "Dic-Feb",
          "freq": "Cada 5-7 días",
          "vol": "50-60 L",
          "senal": "Caquis verdes creciendo",
          "tip": "El caqui acumula TANINOS en el fruto verde (la sustancia que 'pega la boca'). Con la maduración, los taninos se polimerizan y pierden astringencia"
        },
        {
          "etapa": "Maduración",
          "meses": "Mar-May",
          "freq": "Cada 7-10 días",
          "vol": "40 L",
          "senal": "Cambian a naranja",
          "tip": "Los taninos solubles se vuelven insolubles (se 'condensan'). En Fuyu ocurre en el árbol. En Hachiya ocurre al ablandarse completamente"
        }
      ],
      "fert": [
        {
          "mes": "Sep",
          "fase": "Pre-brotación",
          "prod": "Compost + salitre",
          "dosis": "5 kg + 150g",
          "donde": "Bajo copa",
          "porque": "Arranque tardío"
        },
        {
          "mes": "Nov",
          "fase": "Floración",
          "prod": "Foliar P-K + boro",
          "dosis": "10g PK + 2g B / 20L",
          "donde": "Pulverizar",
          "porque": "La mayoría de caquis son PARTENOCÁRPICOS: producen fruto SIN necesitar fecundación (como el plátano). El boro mejora la retención del fruto"
        },
        {
          "mes": "Dic-Ene",
          "fase": "Crecimiento",
          "prod": "Nitrato potasio",
          "dosis": "200g",
          "donde": "Bajo copa",
          "porque": "Potasio para acumulación de azúcar (hasta 20% en caqui maduro)"
        },
        {
          "mes": "Feb",
          "fase": "Llenado",
          "prod": "Sulpomag",
          "dosis": "150g",
          "donde": "Bajo copa",
          "porque": "Color naranja = carotenoides. El potasio mejora la síntesis y acumulación de estos pigmentos"
        }
      ],
      "san": [
        {
          "nombre": "Mosca de la fruta",
          "sintoma": "Pinchaduras en frutos",
          "epoca": "Maduración",
          "org": "Trampas vinagre",
          "quim": "Spinosad",
          "fisiologia": "Cosechar antes de madurar totalmente: la piel del caqui es fina y la mosca la perfora fácil"
        },
        {
          "nombre": "Caída fisiológica de frutos",
          "sintoma": "Caquis caen antes de madurar",
          "epoca": "Dic-Ene",
          "org": "Riego constante + foliar potasio",
          "quim": "—",
          "fisiologia": "NO es enfermedad: es estrés hídrico o exceso de carga. El árbol sacrifica frutos que no puede alimentar. Solución: riego parejo + raleo si hay mucho"
        }
      ],
      "poda": [
        {
          "tipo": "Formación (año 1-4)",
          "cuando": "Jul",
          "que": "Eje central o copa abierta",
          "herr": "Tijera + serrucho",
          "porque": "Madera del caqui es MUY FRÁGIL: las ramas se quiebran con peso excesivo de frutos. Formar ramas a ángulo amplio (45-60°) para mayor resistencia",
          "error": "Ramas frágiles: ralear frutos"
        },
        {
          "tipo": "Raleo",
          "cuando": "Dic (si mucha carga)",
          "que": "Dejar 2-3 frutos por rama según grosor",
          "herr": "A mano",
          "porque": "Madera frágil = quiebre si sobrecarga. Cada fruto de caqui pesa 200-400g, una rama con 10 frutos soporta 2-4 kg → se quiebra",
          "error": "Ramas se quiebran con 5+ frutos grandes"
        }
      ],
      "cal": [
        {
          "mes": "Enero",
          "etapa": "Engrose / Pre-maduración",
          "riego": "Cada 7-10 días",
          "nutr": "Ninguna",
          "san": "Chanchito, Trips",
          "alerta": "Frutos aún verdes o empezando color"
        },
        {
          "mes": "Febrero",
          "etapa": "Maduración temprana (Fuyu)",
          "riego": "Cada 7-10 días",
          "nutr": "Sulfato de potasio",
          "san": "Antracnosis, Mosca",
          "alerta": "Fuyu no astringente: cosechar firme"
        },
        {
          "mes": "Marzo",
          "etapa": "Cosecha principal (Fuyu/Rojo Brillante)",
          "riego": "Cada 7-10 días",
          "nutr": "Ninguna",
          "san": "Mosca mediterránea",
          "alerta": "Rojo Brillante: cosechar antes de ablandar"
        },
        {
          "mes": "Abril",
          "etapa": "Cosecha tardía / Post-cosecha",
          "riego": "Cada 14-20 días",
          "nutr": "Compost 15-20 kg",
          "san": "Revisión",
          "alerta": "El árbol con frutos y sin hojas: muy decorativo"
        },
        {
          "mes": "Mayo",
          "etapa": "Post-cosecha / Inicio reposo",
          "riego": "Reducir",
          "nutr": "Ninguna",
          "san": "Ninguna",
          "alerta": "Inicio caída de hojas"
        },
        {
          "mes": "Junio",
          "etapa": "Reposo invernal",
          "riego": "Mínimo",
          "nutr": "Superfosfato",
          "san": "Inspección cancros",
          "alerta": "Poda de mantenimiento"
        },
        {
          "mes": "Julio",
          "etapa": "Reposo / Poda",
          "riego": "Mínimo",
          "nutr": "Ninguna",
          "san": "Ninguna",
          "alerta": "Poda en invierno"
        },
        {
          "mes": "Agosto",
          "etapa": "Pre-brotación",
          "riego": "Cada 10-14 días",
          "nutr": "Compost + Urea",
          "san": "Ninguna",
          "alerta": "Inicio de yemas"
        },
        {
          "mes": "Septiembre",
          "etapa": "Brotación",
          "riego": "Cada 10-14 días",
          "nutr": "NPK 10-20-10",
          "san": "Áfidos",
          "alerta": "Brotación con colores rojizos hermosos"
        },
        {
          "mes": "Octubre",
          "etapa": "Floración / Cuaje",
          "riego": "Cada 7-10 días",
          "nutr": "Nitrato de calcio",
          "san": "Trips, Áfidos",
          "alerta": "Cuaje: muchas flores caen (normal)"
        },
        {
          "mes": "Noviembre",
          "etapa": "Cuaje / Engrose temprano",
          "riego": "Cada 7-10 días",
          "nutr": "Nitrato de potasio",
          "san": "Chanchito, Oídio",
          "alerta": "Raleo si hay exceso"
        },
        {
          "mes": "Diciembre",
          "etapa": "Engrose",
          "riego": "Cada 7-10 días",
          "nutr": "Nitrato de potasio",
          "san": "Chanchito",
          "alerta": "Frutos creciendo lentamente"
        }
      ],
      "cos": {
        "Cuándo": "Mar a Jun según variedad y zona. Fuyu: mar-may. Hachiya: abr-jun (esperar que ablande). En zona sur: may-jul",
        "Cómo saber": "FUYU: cosechar naranja FIRME (se come como manzana, crocante). HACHIYA: cosechar naranja intenso, completamente BLANDO (se come con cuchara como gelatina). Si come Hachiya duro: la boca se 'pega' por los taninos solubles",
        "Técnica": "Tijera, cortar con el cáliz (tapita verde en la parte superior). NO arrancar. El cáliz protege de pudrición en postcosecha",
        "Postcosecha": "Fuyu: 2-3 sem mesa, 2 meses refri. Hachiya: madurar hasta gelatinoso (1-2 sem), comer inmediato. Para quitar astringencia rápido: meter en bolsa con manzanas o bananas (el etileno acelera la polimerización de taninos)",
        "Rendimiento esperado": "30-80 kg/árbol adulto"
      }
    },
    "fenologia": {
      "Norte": {
        "brotacion": "Sep",
        "floracion": "Oct-Nov",
        "cuaja": "Nov",
        "cos_ini": "Mar",
        "cos_fin": "May",
        "notas": "Viable con riego. Fuyu y Hachiya."
      },
      "Valparaíso-Aconcagua": {
        "brotacion": "Sep-Oct",
        "floracion": "Nov",
        "cuaja": "Nov-Dic",
        "cos_ini": "Abr",
        "cos_fin": "Jun",
        "notas": "Quillota: caqui registrado (CIREN). Fuyu: abr-may."
      },
      "Santiago-RM": {
        "brotacion": "Oct",
        "floracion": "Nov",
        "cuaja": "Dic",
        "cos_ini": "Abr",
        "cos_fin": "Jun",
        "notas": "Brota MUY TARDE (oct): normal. Cosecha otoño-invierno."
      },
      "Centro-Sur": {
        "brotacion": "Oct",
        "floracion": "Nov-Dic",
        "cuaja": "Dic",
        "cos_ini": "May",
        "cos_fin": "Jun",
        "notas": "Viable. Fuyu: comer duro. Hachiya: esperar blando total."
      },
      "Transición": {
        "brotacion": "Oct",
        "floracion": "Nov-Dic",
        "cuaja": "Dic",
        "cos_ini": "May",
        "cos_fin": "Jul",
        "notas": "Posible. Tolera frío en reposo (-15°C)."
      },
      "Sur": {
        "brotacion": "Oct-Nov",
        "floracion": "Dic",
        "cuaja": "Dic-Ene",
        "cos_ini": "Jun",
        "cos_fin": "Jul",
        "notas": "Marginal pero posible. Tolera frío extremo en reposo."
      }
    },
    "consejos": [
      "HAY DOS TIPOS: Fuyu (comer DURO, como manzana) y Hachiya (comer BLANDO, como gelatina). Pregunte en vivero.",
      "Truco para madurar Hachiya rápido: poner con manzanas o bananas en bolsa cerrada (gas etileno).",
      "Caqui brota MUY TARDE (octubre): si en septiembre parece muerto, es normal. No lo arranque.",
      "Muy ornamental en otoño: hojas rojas espectaculares antes de caer.",
      "Tolera -15°C en reposo: se puede plantar en zonas bastante frías.",
      "Caqui deshidratado (Hoshigaki): delicatessen japonesa, se masajea diariamente 4-6 semanas."
    ]
  },
  "Cerezo": {
    "ficha": {
      "nc": "Prunus avium",
      "gr": "Carozo",
      "desc": {
        "Requerimiento hídrico": "Alto (constante, evitar estrés hídrico en cuaja)",
        "Suelo": "Franco, profundo, muy buen drenaje",
        "pH del suelo": "6.0-7.0",
        "Exposición solar": "Sol pleno",
        "Época de plantación": "Jun-Ago (reposo)",
        "Distancia de plantación": "4-6 m",
        "Nivel de mantenimiento": "Alto (portainjerto, polinizante y cubiertas anti-lluvia recomendadas)",
        "Tiempo hasta producción": "3-4 años",
        "Vida productiva": "30 – 50 años",
        "Compatibilidad en patio": "Sí",
        "Compatibilidad en maceta": "No recomendado (raíz extensa)",
        "Horas de frío necesarias": "700-1100 horas bajo 7°C",
        "Temperatura mínima": "-18°C planta reposo / -1.5°C cuaja",
        "Temperatura máxima": "30°C (fruta se raja con calor+lluvia)",
        "Polinización": "Mayoría alógama: necesita polinizador compatible (Lapins y Sweetheart son autofértiles)",
        "Variedades recomendadas": "Bing, Lapins, Sweetheart, Santina",
        "Tamaño adulto": "6 – 10 metros (injertar en portainjerto enano para limitar)",
        "Zonas recomendadas": "",
        "Observaciones": "Requiere variedad polinizante compatible salvo autofértiles (ej. Lapins, Stella)."
      },
      "riego": [
        {
          "etapa": "Brotación",
          "meses": "Ago-Sep",
          "freq": "Cada 10 días",
          "vol": "20 L",
          "senal": "Hojas brotando",
          "tip": "Inicio gradual. No exagerar: cerezo sensible a exceso agua en raíz"
        },
        {
          "etapa": "Floración",
          "meses": "Sep",
          "freq": "Cada 7 días",
          "vol": "30 L",
          "senal": "Flores blancas",
          "tip": "NO mojar flores: la humedad favorece Monilia que pudre la flor"
        },
        {
          "etapa": "Cuaja",
          "meses": "Oct",
          "freq": "Cada 5-7 días",
          "vol": "40 L",
          "senal": "Frutitos verdes",
          "tip": "Constante, sin altibajos. El embrión de la cereza se desarrolla rápido"
        },
        {
          "etapa": "Crecimiento",
          "meses": "Oct-Nov",
          "freq": "Cada 4-5 días",
          "vol": "50 L",
          "senal": "Cerezas verdes",
          "tip": "Sin altibajos. Déficit = fruto chico"
        },
        {
          "etapa": "Pinta-maduración",
          "meses": "Nov-Dic",
          "freq": "Cada 5 días o MENOS",
          "vol": "40 L",
          "senal": "Cambian color",
          "tip": "REDUCIR: exceso agua = PARTIDURA. La pulpa absorbe agua y se hincha más rápido que la piel → la piel se rompe"
        },
        {
          "etapa": "Postcosecha",
          "meses": "Dic-Mar",
          "freq": "Cada 7-10 días",
          "vol": "40 L",
          "senal": "Hojas verdes",
          "tip": "Forma las yemas florales del PRÓXIMO año. Si se seca ahora, menos flores mañana"
        },
        {
          "etapa": "Reposo",
          "meses": "Abr-Jul",
          "freq": "Casi nada",
          "vol": "Mínimo",
          "senal": "Sin hojas",
          "tip": "Acumula horas frío: necesita 700-1100 para romper dormancia"
        }
      ],
      "fert": [
        {
          "mes": "Ago",
          "fase": "Pre-brotación",
          "prod": "Compost + salitre",
          "dosis": "5kg + 150g",
          "donde": "Bajo copa",
          "porque": "Energía inicial para brotación temprana"
        },
        {
          "mes": "Sep",
          "fase": "Brotación",
          "prod": "Sulfato amonio + foliar boro",
          "dosis": "150g + 5g B/20L",
          "donde": "Bajo copa + foliar",
          "porque": "BORO crítico para tubo polínico: sin boro, el polen no llega al óvulo → no cuaja"
        },
        {
          "mes": "Oct",
          "fase": "Cuaja",
          "prod": "Foliar P-K",
          "dosis": "10g/20L",
          "donde": "Pulverizar",
          "porque": "Fósforo para división celular del fruto joven"
        },
        {
          "mes": "Nov",
          "fase": "Crecimiento",
          "prod": "Nitrato potasio",
          "dosis": "200g",
          "donde": "Bajo copa",
          "porque": "Potasio introduce agua al fruto por ósmosis → más grande"
        },
        {
          "mes": "Nov-Dic",
          "fase": "Pre-cosecha",
          "prod": "Calcio foliar (CaCl2 0.5%)",
          "dosis": "100g/20L c/10 días",
          "donde": "Pulverizar",
          "porque": "Calcio FORTALECE paredes celulares de la piel → PREVIENE partidura. Las paredes con calcio resisten la presión osmótica"
        },
        {
          "mes": "Ene-Feb",
          "fase": "Postcosecha",
          "prod": "Compost + superfosfato",
          "dosis": "5kg + 200g",
          "donde": "Bajo copa",
          "porque": "Diferenciación floral: las yemas que se forman AHORA serán las flores de septiembre"
        }
      ],
      "san": [
        {
          "nombre": "Monilia",
          "sintoma": "Flores marchitas pegadas, frutos pudridos",
          "epoca": "Floración y cosecha",
          "org": "Caldo bordelés floración",
          "quim": "Iprodione",
          "fisiologia": "El hongo ataca flores HÚMEDAS. Esporas germinan con rocío matinal. Sacar momificados"
        },
        {
          "nombre": "Cancrosis bacteriana",
          "sintoma": "Heridas con goma, ramas mueren",
          "epoca": "Todo año, peor otoño",
          "org": "Cobre otoñal",
          "quim": "Oxicloruro cobre",
          "fisiologia": "Bacteria vive en corteza, entra por HERIDAS. La goma es defensa del árbol. INIA Quilamapu: podar en SECO, sellar TODO corte"
        },
        {
          "nombre": "Drosophila suzukii",
          "sintoma": "Frutos blandos con larvas",
          "epoca": "Nov-Ene",
          "org": "Trampas vinagre manzana",
          "quim": "Spinosad",
          "fisiologia": "PEOR plaga actual. Mosca perfora piel fina de cereza madura. Mallas anti-insecto + cosechar a tiempo"
        },
        {
          "nombre": "Partidura lluvia",
          "sintoma": "Cerezas se rajan",
          "epoca": "Nov-Dic",
          "org": "Calcio foliar desde cuaja",
          "quim": "Techo plástico",
          "fisiologia": "La lluvia sobre la cereza: agua entra por microgrietas de la piel → pulpa se hincha → piel no estira → CRACK. Techos son la solución definitiva"
        },
        {
          "nombre": "Pájaros",
          "sintoma": "Picotean cerezas",
          "epoca": "Maduración",
          "org": "Mallas antipájaros",
          "quim": "—",
          "fisiologia": "Sin mallas pierde 50-80%. Espantapájaros NO funcionan: se acostumbran en 2 días"
        }
      ],
      "poda": [
        {
          "tipo": "Formación año 1-4",
          "cuando": "Jun-Ago SECO",
          "que": "Eje central o copa abierta. Ramas a 45°",
          "herr": "Tijera + serrucho",
          "porque": "Cerezo no perdona errores de formación. NO podar húmedo → cancrosis (la bacteria entra por cortes mojados)",
          "error": "Podar húmedo = cancrosis"
        },
        {
          "tipo": "Producción",
          "cuando": "Dic-Ene VERDE post-cosecha",
          "que": "POCO: secas, cruzadas, verticales. Cerezo produce en madera vieja",
          "herr": "Tijera + serrucho",
          "porque": "INIA Quilamapu: poda VERDE post-cosecha es MEJOR que invernal. Heridas cicatrizan más rápido en verano (células activas) vs invierno (dormancia)",
          "error": "Podar mucho = caída producción años"
        },
        {
          "tipo": "Sanitaria",
          "cuando": "Cuando aparezca",
          "que": "Cortar 30 cm bajo síntoma. Quemar",
          "herr": "Desinfectada alcohol 70%",
          "porque": "SELLAR cortes con pasta. Sin sellar = autopista de entrada para cancrosis bacteriana",
          "error": "Sin sellar = cancrosis"
        }
      ],
      "cal": [
        {
          "mes": "Enero",
          "etapa": "Cosecha plena",
          "riego": "Estable cada 5-7 días",
          "nutr": "Sulfato de potasio",
          "san": "Drosophila, Rajado",
          "alerta": "Cosechar rápido: calor deteriora las cerezas"
        },
        {
          "mes": "Febrero",
          "etapa": "Postcosecha",
          "riego": "Cada 14-20 días",
          "nutr": "Urea foliar 0.5%",
          "san": "Monilia residual",
          "alerta": "Aplicar urea foliar para recarga"
        },
        {
          "mes": "Marzo",
          "etapa": "Postcosecha plena",
          "riego": "Cada 14-20 días",
          "nutr": "Compost 15-20 kg",
          "san": "Bacteriosis en heridas",
          "alerta": "Cubrir cortes con pasta"
        },
        {
          "mes": "Abril",
          "etapa": "Inicio reposo",
          "riego": "Solo si seco",
          "nutr": "Ninguna",
          "san": "Cobre en otoño",
          "alerta": "Aplicar cobre para bacteriosis"
        },
        {
          "mes": "Mayo",
          "etapa": "Reposo invernal",
          "riego": "Mínimo",
          "nutr": "Ninguna",
          "san": "Caldo bordelés",
          "alerta": "Inicio conteo horas de frío"
        },
        {
          "mes": "Junio",
          "etapa": "Reposo pleno / Poda",
          "riego": "Mínimo",
          "nutr": "Superfosfato al suelo",
          "san": "Aceite mineral",
          "alerta": "Poda de producción (junio-julio)"
        },
        {
          "mes": "Julio",
          "etapa": "Poda / Reposo",
          "riego": "Mínimo",
          "nutr": "Ninguna",
          "san": "Inspección cancros",
          "alerta": "Finalizar poda antes de agosto"
        },
        {
          "mes": "Agosto",
          "etapa": "Pre-brotación",
          "riego": "Retomar suave",
          "nutr": "Urea 100-150 g",
          "san": "Caldo bordelés en yema hinchada",
          "alerta": "Proteger de heladas tardías"
        },
        {
          "mes": "Septiembre",
          "etapa": "Floración",
          "riego": "Cada 10 días",
          "nutr": "NPK 10-20-10",
          "san": "Monilia en flor, Áfidos",
          "alerta": "Verificar abejas para polinización"
        },
        {
          "mes": "Octubre",
          "etapa": "Cuaje",
          "riego": "Cada 7-10 días",
          "nutr": "Nitrato de calcio",
          "san": "Trips, Áfidos",
          "alerta": "Humedad PAREJA: estrés hídrico raja frutos"
        },
        {
          "mes": "Noviembre",
          "etapa": "Engrose / Cambio de color",
          "riego": "Cada 5-7 días",
          "nutr": "Nitrato de potasio",
          "san": "Trips, Drosophila",
          "alerta": "Instalar trampas Drosophila"
        },
        {
          "mes": "Diciembre",
          "etapa": "Maduración / Cosecha temprana",
          "riego": "Estable cada 5-7 días",
          "nutr": "Sulfato de potasio",
          "san": "Drosophila suzukii",
          "alerta": "Primera pasada de cosecha"
        }
      ],
      "cos": {
        "Cuándo": "Nov-Dic (O'Higgins), Dic-Ene (Ñuble), Ene-Feb (Sur). SmartCherry: Santina última sem nov en O'Higgins",
        "Cómo saber": "Rojo oscuro a negro brillante. Firme. Con brillo",
        "Técnica": "Cosechar CON CABITO. Sin cabito dura 1 día. Tomar del cabito, NO del fruto. Mañana fresca",
        "Postcosecha": "Refrigerar INMEDIATAMENTE 0°C. 1-2 semanas. NO lavar hasta consumir. No romper cadena frío",
        "Rendimiento esperado": "20-50 kg/árbol. 8-15 ton/ha"
      }
    },
    "fenologia": {
      "Norte": null,
      "Valparaíso-Aconcagua": {
        "brotacion": "Ago",
        "floracion": "Sep",
        "cuaja": "Sep-Oct",
        "cos_ini": "Nov",
        "cos_fin": "Dic",
        "notas": "Solo interior alto (San Felipe, Los Andes)."
      },
      "Santiago-RM": {
        "brotacion": "Ago-Sep",
        "floracion": "Sep",
        "cuaja": "Oct",
        "cos_ini": "Nov",
        "cos_fin": "Dic",
        "notas": "Santina: 2da quin. nov. Lapins: 1ra-2da sem. dic."
      },
      "Centro-Sur": {
        "brotacion": "Sep",
        "floracion": "Sep",
        "cuaja": "Oct",
        "cos_ini": "Nov",
        "cos_fin": "Ene",
        "notas": "8.249 ha O'Higgins. Santina: última sem. nov. Regina: 3ra sem. dic."
      },
      "Transición": {
        "brotacion": "Sep",
        "floracion": "Sep-Oct",
        "cuaja": "Oct-Nov",
        "cos_ini": "Dic",
        "cos_fin": "Ene",
        "notas": "Ñuble 2.973 ha. Lapins: 3ra-4ta sem. dic."
      },
      "Sur": {
        "brotacion": "Sep-Oct",
        "floracion": "Oct",
        "cuaja": "Nov",
        "cos_ini": "Ene",
        "cos_fin": "Feb",
        "notas": "Cosecha ene-feb. Mallas antipájaros obligatorias. Kordia."
      }
    },
    "consejos": [
      "Poda verde post-cosecha (dic-ene) es preferible a la poda invernal: cicatriza más rápido (INIA Quilamapu).",
      "Calcio foliar (CaCl₂ 0.5%) cada 10-15 días desde cuaja: PREVIENE la partidura por lluvia.",
      "Mallas antipájaros obligatorias: sin ellas pierde el 50-80% de la cosecha.",
      "Cosechar SIEMPRE con el cabito (pedúnculo): sin él la cereza dura solo 1 día.",
      "En Ñuble y zonas sur, la cosecha es 2-3 semanas más tarde que en O'Higgins."
    ]
  },
  "Chirimoya": {
    "ficha": {
      "nc": "Annona cherimola",
      "gr": "Subtropical",
      "desc": {
        "Requerimiento hídrico": "Medio-Alto, sensible a sequía en cuaja",
        "Suelo": "Amplio rango (arenoso a arcilloso), buen drenaje",
        "pH del suelo": "6.0-7.5",
        "Exposición solar": "Sol pleno, protegido de viento y heladas",
        "Época de plantación": "Primavera (sep-oct)",
        "Distancia de plantación": "5-6 m",
        "Nivel de mantenimiento": "Alto (requiere polinización manual/asistida)",
        "Tiempo hasta producción": "3-4 años",
        "Compatibilidad en patio": "Limitado (solo franja costera libre de heladas)",
        "Compatibilidad en maceta": "No recomendado",
        "Horas de frío necesarias": "No requiere / no aplica (especie subtropical o sin receso invernal)",
        "Temperatura mínima": "0°C daño / -2°C a -3°C muerte de tejido",
        "Temperatura máxima": "30°C (óptimo 15-28°C)",
        "Zonas recomendadas": "",
        "Observaciones": "Polo productivo chileno en La Serena-Ovalle-Quillota (Región de Coquimbo-Valparaíso)."
      },
      "riego": [
        {
          "etapa": "Brotación-floración",
          "meses": "Sep-Nov",
          "freq": "Cada 5-7 días",
          "vol": "30-35 L",
          "senal": "Brotes y flores color crema",
          "tip": "La floración coincide con el crecimiento vegetativo: ambos procesos compiten por agua y azúcar"
        },
        {
          "etapa": "Cuaja",
          "meses": "Dic-Ene",
          "freq": "Cada 4-5 días",
          "vol": "35-40 L",
          "senal": "Frutos pequeños cuajados",
          "tip": "Es MUY sensible a sequía en esta etapa: el déficit provoca aborto masivo de frutos recién cuajados"
        },
        {
          "etapa": "Crecimiento del fruto",
          "meses": "Feb-Abr",
          "freq": "Cada 5-7 días",
          "vol": "35 L",
          "senal": "Fruto verde creciendo",
          "tip": "El fruto necesita agua constante durante varios meses de desarrollo hasta la cosecha de otoño"
        },
        {
          "etapa": "Reposo relativo",
          "meses": "Jun-Ago",
          "freq": "Cada 12-15 días",
          "vol": "15-20 L",
          "senal": "Follaje semicaducifolio ralo",
          "tip": "Reduce actividad en invierno pero no tolera sequía prolongada ni heladas"
        }
      ],
      "fert": [
        {
          "mes": "Ago-Sep",
          "fase": "Pre-brotación",
          "prod": "Compost + estiércol bien descompuesto",
          "dosis": "5-6 kg/planta",
          "donde": "Bajo copa",
          "porque": "Una aplicación alta de materia orgánica una vez al año es la base del manejo nutricional de la especie"
        },
        {
          "mes": "Oct-Nov",
          "fase": "Floración",
          "prod": "Foliar fosfato monopotásico",
          "dosis": "10g/20L, cada 15 días",
          "donde": "Foliar en flores",
          "porque": "El fósforo mejora la viabilidad del polen, clave porque la polinización natural es escasa"
        },
        {
          "mes": "Ene-Feb",
          "fase": "Crecimiento del fruto",
          "prod": "Nitrato de potasio",
          "dosis": "150 g/planta",
          "donde": "Bajo copa",
          "porque": "El potasio sostiene el llenado de un fruto grande y de desarrollo lento"
        }
      ],
      "san": [
        {
          "nombre": "Mosca de la fruta",
          "sintoma": "Larvas dentro del fruto, pudrición",
          "epoca": "Otoño (cosecha)",
          "org": "Trampas McPhail, embolsado de fruta",
          "quim": "Spinosad",
          "fisiologia": "Riesgo cuarentenario; embolsar frutos jóvenes reduce daño"
        },
        {
          "nombre": "Cochinilla",
          "sintoma": "Colonias en ramas y frutos, melaza y fumagina",
          "epoca": "Todo el año",
          "org": "Aceite mineral, jabón potásico",
          "quim": "Clorpirifós (uso restringido)",
          "fisiologia": "Favorecida por baja ventilación del follaje"
        },
        {
          "nombre": "Antracnosis",
          "sintoma": "Manchas necróticas en fruto y hojas",
          "epoca": "Clima húmedo",
          "org": "Poda para ventilar, cobre preventivo",
          "quim": "Fungicida cúprico",
          "fisiologia": "Se agrava con humedad foliar prolongada"
        }
      ],
      "poda": [
        {
          "tipo": "Formación y aclareo",
          "cuando": "Ago (antes de brotación)",
          "que": "Formar copa baja y abierta; aclarar ramas internas",
          "herr": "Tijera + serrucho",
          "porque": "La polinización suele hacerse a mano: una copa baja y abierta facilita mucho el trabajo",
          "error": "Dejar un árbol muy alto y denso, imposible de polinizar manualmente"
        },
        {
          "tipo": "Polinización asistida",
          "cuando": "Oct-Nov (floración)",
          "que": "Trasladar polen de flores masculinas a femeninas con un pincel fino, en las horas de la mañana",
          "herr": "Pincel suave",
          "porque": "La flor tiene fases masculina y femenina no simultáneas y pocos polinizadores naturales: sin ayuda, el cuajado es muy bajo",
          "error": "Confiar solo en polinización natural: el rendimiento cae drásticamente"
        }
      ],
      "cal": [
        {
          "mes": "Enero",
          "etapa": "Cuaja",
          "riego": "Cada 4-5 días · 35-40 L",
          "nutr": "Nitrato de potasio (150 g/planta)",
          "san": "Vigilar: Cochinilla",
          "alerta": "Vigilar Cochinilla"
        },
        {
          "mes": "Febrero",
          "etapa": "Crecimiento del fruto",
          "riego": "Cada 5-7 días · 35 L",
          "nutr": "Nitrato de potasio (150 g/planta)",
          "san": "Vigilar: Cochinilla",
          "alerta": "Vigilar Cochinilla"
        },
        {
          "mes": "Marzo",
          "etapa": "Crecimiento del fruto",
          "riego": "Cada 5-7 días · 35 L",
          "nutr": "Sin fertilización programada este mes",
          "san": "Vigilar: Cochinilla",
          "alerta": "Vigilar Cochinilla"
        },
        {
          "mes": "Abril",
          "etapa": "Crecimiento del fruto",
          "riego": "Cada 5-7 días · 35 L",
          "nutr": "Sin fertilización programada este mes",
          "san": "Vigilar: Cochinilla",
          "alerta": "Vigilar Cochinilla"
        },
        {
          "mes": "Mayo",
          "etapa": "Mantenimiento",
          "riego": "Riego de mantenimiento",
          "nutr": "Sin fertilización programada este mes",
          "san": "Vigilar: Cochinilla",
          "alerta": "Vigilar Cochinilla"
        },
        {
          "mes": "Junio",
          "etapa": "Reposo relativo",
          "riego": "Cada 12-15 días · 15-20 L",
          "nutr": "Sin fertilización programada este mes",
          "san": "Vigilar: Cochinilla",
          "alerta": "Vigilar Cochinilla"
        },
        {
          "mes": "Julio",
          "etapa": "Reposo relativo",
          "riego": "Cada 12-15 días · 15-20 L",
          "nutr": "Sin fertilización programada este mes",
          "san": "Vigilar: Cochinilla",
          "alerta": "Vigilar Cochinilla"
        },
        {
          "mes": "Agosto",
          "etapa": "Reposo relativo",
          "riego": "Cada 12-15 días · 15-20 L",
          "nutr": "Compost + estiércol bien descompuesto (5-6 kg/planta)",
          "san": "Vigilar: Cochinilla",
          "alerta": "Vigilar Cochinilla"
        },
        {
          "mes": "Septiembre",
          "etapa": "Brotación-floración",
          "riego": "Cada 5-7 días · 30-35 L",
          "nutr": "Compost + estiércol bien descompuesto (5-6 kg/planta)",
          "san": "Vigilar: Cochinilla",
          "alerta": "Vigilar Cochinilla"
        },
        {
          "mes": "Octubre",
          "etapa": "Brotación-floración",
          "riego": "Cada 5-7 días · 30-35 L",
          "nutr": "Foliar fosfato monopotásico (10g/20L, cada 15 días)",
          "san": "Vigilar: Cochinilla",
          "alerta": "Vigilar Cochinilla"
        },
        {
          "mes": "Noviembre",
          "etapa": "Brotación-floración",
          "riego": "Cada 5-7 días · 30-35 L",
          "nutr": "Foliar fosfato monopotásico (10g/20L, cada 15 días)",
          "san": "Vigilar: Cochinilla",
          "alerta": "Vigilar Cochinilla"
        },
        {
          "mes": "Diciembre",
          "etapa": "Cuaja",
          "riego": "Cada 4-5 días · 35-40 L",
          "nutr": "Sin fertilización programada este mes",
          "san": "Vigilar: Cochinilla",
          "alerta": "Vigilar Cochinilla"
        }
      ],
      "cos": {
        "Cuándo": "Abr-Jun (otoño-invierno)",
        "Cómo saber": "Piel verde-amarillenta, separación de las areolas, cede levemente al apretar",
        "Técnica": "Cortar con un trozo de pedúnculo, con cuidado por su piel delicada",
        "Postcosecha": "Madura pocos días después de cosechada, a temperatura ambiente; muy perecible una vez blanda",
        "Rendimiento esperado": "40-100 kg/árbol adulto"
      }
    },
    "fenologia": {
      "Norte": null,
      "Valparaíso-Aconcagua": {
        "brotacion": "Sep-Oct",
        "floracion": "Oct-Nov",
        "cuaja": "Dic-Ene",
        "cos_ini": "Abr",
        "cos_fin": "Jun",
        "notas": "Zona muy favorable: polo productivo La Serena-Quillota."
      },
      "Santiago-RM": null,
      "Centro-Sur": null,
      "Transición": null,
      "Sur": null
    },
    "consejos": [
      "Chile es el mayor productor mundial: La Serena, Ovalle y Quillota concentran la producción.",
      "Polinización manual con pincel en la mañana: multiplica la cuaja por 3-4 veces.",
      "NO tolera heladas: -2°C ya daña ramas. Buscar microclima costero protegido.",
      "Fruto maduro = pulpa cremosa blanca con sabor a vainilla-piña. Comerlo con cuchara.",
      "La chirimoya es autoincompatible: la flor no puede fecundarse con su propio polen."
    ]
  },
  "Ciruelo": {
    "ficha": {
      "nc": "Prunus domestica / P. salicina",
      "gr": "Carozo",
      "desc": {
        "Requerimiento hídrico": "Alto en cuaja y llenado",
        "Suelo": "Franco, tolerante a diversos suelos, buen drenaje",
        "pH del suelo": "6.0-7.0",
        "Exposición solar": "Sol pleno",
        "Época de plantación": "Jun-Ago (reposo)",
        "Distancia de plantación": "4-5 m",
        "Nivel de mantenimiento": "Bajo-Medio (uno de los frutales más fáciles)",
        "Tiempo hasta producción": "2-3 años",
        "Vida productiva": "20 – 30 años",
        "Compatibilidad en patio": "Sí",
        "Compatibilidad en maceta": "Limitado (maceta grande, poda de contención)",
        "Horas de frío necesarias": "500-900 horas bajo 7°C",
        "Temperatura mínima": "-15°C planta reposo / -2°C flor",
        "Temperatura máxima": "35°C",
        "Polinización": "Muchas variedades necesitan polinizador (plantar 2 variedades compatibles)",
        "Variedades recomendadas": "Santa Rosa, Black Amber, Angeleno (japonesas); Italian, Stanley (europeas)",
        "Tamaño adulto": "5 – 7 metros",
        "Zonas recomendadas": "",
        "Observaciones": "Desinfectar herramientas de poda: el Plateado entra por heridas."
      },
      "riego": [
        {
          "etapa": "Brotación",
          "meses": "Ago-Sep",
          "freq": "Cada 10 días",
          "vol": "20-30 L",
          "senal": "Hojas verdes saliendo",
          "tip": "El árbol 'despierta' y necesita agua para activar sus raíces y mover las reservas que guardó en invierno hacia las yemas. Sin agua, las yemas brotan débiles"
        },
        {
          "etapa": "Floración",
          "meses": "Sep-Oct",
          "freq": "Cada 7 días",
          "vol": "30 L",
          "senal": "Flores blancas abiertas",
          "tip": "Las flores necesitan turgencia (estar 'hinchadas' de agua) para abrirse bien y recibir polen. Si la flor está deshidratada, el polen no germina y no cuaja fruto"
        },
        {
          "etapa": "Cuaja",
          "meses": "Oct-Nov",
          "freq": "Cada 5-7 días",
          "vol": "40 L",
          "senal": "Frutitos verdes chicos",
          "tip": "El ovario fecundado empieza a dividir células para formar el fruto. Sin agua suficiente, el árbol interpreta que no tiene recursos y BOTA los frutos (aborto fisiológico)"
        },
        {
          "etapa": "Crecimiento fruto",
          "meses": "Nov-Dic",
          "freq": "Cada 4-5 días",
          "vol": "50-60 L",
          "senal": "Frutos creciendo",
          "tip": "El fruto se llena de agua y azúcar. El 85% de una ciruela ES agua. Sin riego, el fruto queda chico porque literalmente no tiene con qué llenarse"
        },
        {
          "etapa": "Maduración",
          "meses": "Dic-Feb",
          "freq": "Cada 3-4 días",
          "vol": "60-70 L",
          "senal": "Cambian color",
          "tip": "Reducir 7 días antes de cosecha: al reducir agua, el árbol concentra los azúcares en el fruto, haciéndolo más dulce. Es como reducir un caldo para que quede más sabroso"
        },
        {
          "etapa": "Postcosecha",
          "meses": "Feb-Abr",
          "freq": "Cada 10 días",
          "vol": "30 L",
          "senal": "Hojas activas",
          "tip": "Después de producir fruta, el árbol está 'agotado'. Necesita seguir con hojas activas para fabricar y guardar reservas (almidón) en raíces y tronco para el próximo año"
        },
        {
          "etapa": "Reposo",
          "meses": "May-Jul",
          "freq": "Solo si seco",
          "vol": "Mínimo",
          "senal": "Sin hojas",
          "tip": "Sin hojas no transpira, casi no usa agua. Pero las raíces siguen vivas: si hay sequía extrema, pueden morir"
        }
      ],
      "fert": [
        {
          "mes": "Ago",
          "fase": "Pre-brotación",
          "prod": "Compost + salitre",
          "dosis": "5 kg + 150g",
          "donde": "Bajo copa",
          "porque": "El nitrógeno del salitre es como 'combustible' para arrancar: activa las enzimas que convierten las reservas de almidón en azúcares simples que las yemas usan para brotar"
        },
        {
          "mes": "Sep",
          "fase": "Brotación",
          "prod": "Urea o sulfato amonio",
          "dosis": "150g",
          "donde": "Bajo copa, regar",
          "porque": "Nitrógeno construye clorofila (el 'pigmento verde'). Sin clorofila las hojas no pueden capturar luz solar para fabricar azúcar. Hojas amarillas = fábrica parada"
        },
        {
          "mes": "Oct",
          "fase": "Floración",
          "prod": "Foliar fósforo-potasio",
          "dosis": "10g/20L",
          "donde": "Pulverizar mañana",
          "porque": "El fósforo es esencial para la división celular (el fruto multiplica células). El potasio regula la apertura de los estomas (poros de las hojas) para que respiren bien"
        },
        {
          "mes": "Nov",
          "fase": "Crecimiento",
          "prod": "Nitrato potasio",
          "dosis": "200g",
          "donde": "Bajo copa",
          "porque": "El potasio actúa como 'bomba de agua': atrae agua hacia el fruto (ósmosis), haciéndolo más grande. También transporta azúcares desde las hojas al fruto"
        },
        {
          "mes": "Dic",
          "fase": "Llenado",
          "prod": "Sulpomag (K+Mg)",
          "dosis": "150g",
          "donde": "En riego",
          "porque": "El magnesio es el corazón de la clorofila (sin Mg, hoja amarilla). El potasio mejora el sabor: concentra azúcares y ácidos que dan el 'gusto' a la ciruela"
        },
        {
          "mes": "Ene",
          "fase": "Maduración",
          "prod": "NO fertilizar",
          "dosis": "—",
          "donde": "—",
          "porque": "Si pone nitrógeno ahora, el árbol produce crecimiento vegetativo NUEVO en vez de madurar la fruta. El fruto queda blando y se pudre rápido en poscosecha"
        },
        {
          "mes": "Feb-Mar",
          "fase": "Postcosecha",
          "prod": "Compost + superfosfato",
          "dosis": "5 kg + 200g",
          "donde": "Bajo copa",
          "porque": "El fósforo ahora estimula el crecimiento de raíces nuevas. Las raíces absorben y almacenan nutrientes para la próxima temporada. Es 'llenar la despensa' del árbol"
        },
        {
          "mes": "Jun-Jul",
          "fase": "Reposo",
          "prod": "Cal si pH < 6.0",
          "dosis": "1-2 kg",
          "donde": "Esparcir",
          "porque": "La cal neutraliza la acidez del suelo. Un suelo muy ácido 'bloquea' nutrientes como fósforo y calcio: están ahí pero la raíz no puede absorberlos"
        }
      ],
      "san": [
        {
          "nombre": "Monilia (Monilinia fructicola)",
          "sintoma": "Frutos pudridos color marrón con polvo gris",
          "epoca": "Dic-cosecha",
          "org": "Caldo bordelés",
          "quim": "Iprodione",
          "fisiologia": "El hongo entra por heridas o lenticelas del fruto maduro. La humedad lo favorece. Sacar y ENTERRAR frutos podridos: los esporos se dispersan por el aire desde frutos momificados"
        },
        {
          "nombre": "Pulgón ceniciento",
          "sintoma": "Hojas con polvo blanco-gris, enrolladas",
          "epoca": "Oct-Dic",
          "org": "Jabón potásico",
          "quim": "Imidacloprid",
          "fisiologia": "El pulgón clava su estilete (boquilla) en el floema de la hoja y succiona savia rica en azúcar. Excreta 'melaza' pegajosa que atrae hongos negros (fumagina)"
        },
        {
          "nombre": "Plateado (Chondrostereum purpureum)",
          "sintoma": "Hojas color plateado, ramas mueren",
          "epoca": "Otoño-invierno",
          "org": "No hay buen control orgánico",
          "quim": "Cortar y quemar ramas",
          "fisiologia": "El hongo entra por CORTES DE PODA no sellados. Produce toxinas que separan la epidermis de la hoja de su interior, dando aspecto plateado. Por eso SELLAR TODO corte"
        },
        {
          "nombre": "Mosca de la fruta",
          "sintoma": "Pinchaduras, larvas en frutos",
          "epoca": "Dic-Feb",
          "org": "Trampas vinagre",
          "quim": "Spinosad",
          "fisiologia": "La hembra perfora la piel con su ovipositor y pone huevos dentro. La larva se alimenta de la pulpa. Trampas con proteína atraen hembras antes de que pongan"
        },
        {
          "nombre": "Trips",
          "sintoma": "Pétalos manchados, frutos deformes",
          "epoca": "Floración",
          "org": "Aceite neem",
          "quim": "Spinosad",
          "fisiologia": "El trips raspa las células de pétalos y ovario joven con su boca. El daño en la flor produce cicatrices que deforman el fruto al crecer. Daño temprano = fruta fea"
        }
      ],
      "poda": [
        {
          "tipo": "Formación (año 1-3)",
          "cuando": "Jun-Jul",
          "que": "Copa abierta 3-4 ramas principales a 45°",
          "herr": "Tijera + serrucho",
          "porque": "La forma de 'vaso' permite que la luz entre al centro. La fotosíntesis ocurre en las HOJAS INTERIORES también, no solo las externas. Sin luz interior = ramas improductivas",
          "error": "Dejar centro lleno: copa oscura = fruta solo afuera"
        },
        {
          "tipo": "Producción (anual)",
          "cuando": "Jun-Jul",
          "que": "Cortar secas, cruzadas, verticales. Acortar laterales",
          "herr": "Tijera + serrucho",
          "porque": "El ciruelo produce en 'dardos' (ramitas cortas) de madera de 2-3 años. Acortar estimula que nazcan nuevos dardos. Ramas muy largas producen solo en la punta",
          "error": "Podar mucho = exceso chupones. Poco = fruta chica"
        },
        {
          "tipo": "Verde",
          "cuando": "Nov-Dic",
          "que": "Sacar chupones verticales vigorosos",
          "herr": "A mano",
          "porque": "Los chupones consumen energía sin producir fruta. Son 'ladrones de azúcar': las hojas de alrededor envían su producción al chupón en vez de al fruto",
          "error": "Olvidar = copa densa → más hongos por humedad"
        },
        {
          "tipo": "Raleo frutos",
          "cuando": "Nov (2 cm)",
          "que": "Dejar uno cada 8-10 cm",
          "herr": "A mano",
          "porque": "Cada fruto compite por la misma cantidad de azúcar que producen las hojas. Con menos frutos, cada uno recibe más azúcar y agua → más grande y dulce",
          "error": "No ralear = muchos frutos chicos, árbol 'descansa' al año siguiente (alternancia)"
        }
      ],
      "cal": [
        {
          "mes": "Enero",
          "etapa": "Maduración / Cosecha",
          "riego": "Cada 5-7 días",
          "nutr": "Sulfato de potasio",
          "san": "Monilia, Mosca fruta",
          "alerta": "Cosechar según color varietal"
        },
        {
          "mes": "Febrero",
          "etapa": "Cosecha plena",
          "riego": "Cada 5-7 días",
          "nutr": "Postcosecha compost",
          "san": "Mosca fruta",
          "alerta": "Recoger caídos diariamente"
        },
        {
          "mes": "Marzo",
          "etapa": "Cosecha tardía / Postcosecha",
          "riego": "Cada 14-20 días",
          "nutr": "Compost 10-15 kg",
          "san": "Roya residual",
          "alerta": "Completar cosecha de tardías"
        },
        {
          "mes": "Abril",
          "etapa": "Preparación reposo",
          "riego": "Solo si seco",
          "nutr": "Ninguna",
          "san": "Revisión",
          "alerta": "Limpiar hojas caídas del suelo"
        },
        {
          "mes": "Mayo",
          "etapa": "Reposo invernal",
          "riego": "Mínimo",
          "nutr": "Ninguna",
          "san": "Caldo bordelés",
          "alerta": "Inicio acumulación frío"
        },
        {
          "mes": "Junio",
          "etapa": "Reposo pleno",
          "riego": "Mínimo",
          "nutr": "Superfosfato",
          "san": "Aceite mineral",
          "alerta": "Poda si condiciones lo permiten"
        },
        {
          "mes": "Julio",
          "etapa": "Reposo / Poda",
          "riego": "Mínimo",
          "nutr": "Ninguna",
          "san": "Inspección escamas",
          "alerta": "Realizar poda de producción"
        },
        {
          "mes": "Agosto",
          "etapa": "Pre-brotación",
          "riego": "Retomar suave",
          "nutr": "Urea 150 g",
          "san": "Caldo bordelés en yema",
          "alerta": "Vigilar heladas"
        },
        {
          "mes": "Septiembre",
          "etapa": "Brotación / Floración",
          "riego": "Cada 7-10 días",
          "nutr": "NPK 12-24-12",
          "san": "Monilia en flor, Áfidos",
          "alerta": "Verificar polinizadores (abejas)"
        },
        {
          "mes": "Octubre",
          "etapa": "Cuaje",
          "riego": "Cada 7 días",
          "nutr": "Nitrato de calcio",
          "san": "Áfidos, Cloca",
          "alerta": "Humedad pareja para cuaje"
        },
        {
          "mes": "Noviembre",
          "etapa": "Engrose",
          "riego": "Cada 5-7 días",
          "nutr": "Nitrato de potasio",
          "san": "Roya inicial, Chanchito",
          "alerta": "Raleo de frutos"
        },
        {
          "mes": "Diciembre",
          "etapa": "Engrose / Pre-maduración",
          "riego": "Cada 5-7 días",
          "nutr": "Nitrato de potasio",
          "san": "Mosca fruta",
          "alerta": "Instalar trampas"
        }
      ],
      "cos": {
        "Cuándo": "Dic a Mar según variedad y zona. Angeleno: fines ene-feb. D'Agen: feb-mar (deshidratado)",
        "Cómo saber": "Color completo según variedad, suaviza al tacto, aroma. La 'pruina' (capa cerosa blanca) es NORMAL: protege la fruta",
        "Técnica": "Tomar y girar suave. NO limpiar la pruina hasta consumir: es una capa de cera natural que protege de deshidratación y hongos",
        "Postcosecha": "Mesa: 3-5 días. Refri 0-2°C: 3 semanas. D'Agen para deshidratar: cosechar muy madura, secar al sol 7-10 días",
        "Rendimiento esperado": "30-100 kg/árbol adulto"
      }
    },
    "fenologia": {
      "Norte": {
        "brotacion": "Ago",
        "floracion": "Ago-Sep",
        "cuaja": "Sep",
        "cos_ini": "Nov",
        "cos_fin": "Ene",
        "notas": "Variedades bajo frío posibles. Riego obligatorio."
      },
      "Valparaíso-Aconcagua": {
        "brotacion": "Ago-Sep",
        "floracion": "Sep",
        "cuaja": "Sep-Oct",
        "cos_ini": "Dic",
        "cos_fin": "Feb",
        "notas": "Interior viable. Santa Rosa, Angeleno."
      },
      "Santiago-RM": {
        "brotacion": "Sep",
        "floracion": "Sep",
        "cuaja": "Oct",
        "cos_ini": "Dic",
        "cos_fin": "Mar",
        "notas": "Angeleno: fines ene. D'Agen (deshidratado): feb-mar."
      },
      "Centro-Sur": {
        "brotacion": "Sep",
        "floracion": "Sep-Oct",
        "cuaja": "Oct",
        "cos_ini": "Ene",
        "cos_fin": "Mar",
        "notas": "Excelente zona para ciruelo japonés y europeo."
      },
      "Transición": {
        "brotacion": "Sep-Oct",
        "floracion": "Oct",
        "cuaja": "Oct-Nov",
        "cos_ini": "Feb",
        "cos_fin": "Mar",
        "notas": "Ciruelo europeo (D'Agen) mejor que japonés en Ñuble."
      },
      "Sur": null
    },
    "consejos": [
      "Ciruelo japonés (Santa Rosa, Angeleno) necesita menos frío que el europeo (D'Agen): más adaptable en zona central.",
      "Verificar en vivero si la variedad necesita polinizador: muchas lo requieren.",
      "D'Agen es la mejor ciruela del mundo para deshidratar: alta en azúcar y pectina.",
      "Pintar tronco con cal + cobre en invierno: previene hongos y quemaduras solares.",
      "Sellar TODOS los cortes de poda: la enfermedad del Plateado (Chondrostereum) entra por heridas."
    ]
  },
  "Damasco": {
    "ficha": {
      "nc": "Prunus armeniaca",
      "gr": "Carozo",
      "desc": {
        "Requerimiento hídrico": "Medio-Alto",
        "Suelo": "Franco, muy buen drenaje (sensible a asfixia radicular)",
        "pH del suelo": "6.5-7.5",
        "Exposición solar": "Sol pleno, evitar sitios con heladas tardías (florece muy temprano)",
        "Época de plantación": "Jun-Ago (reposo)",
        "Distancia de plantación": "4-5 m",
        "Nivel de mantenimiento": "Medio (floración muy temprana = riesgo de helada)",
        "Tiempo hasta producción": "2-3 años",
        "Vida productiva": "20 – 30 años",
        "Compatibilidad en patio": "Sí",
        "Compatibilidad en maceta": "Limitado",
        "Horas de frío necesarias": "300-700 horas bajo 7°C",
        "Temperatura mínima": "-15°C planta reposo / -2°C flor abierta",
        "Temperatura máxima": "35°C",
        "Polinización": "Mayormente autofértil, pero polinizador mejora producción",
        "Variedades recomendadas": "Moorpark, Tilton, Goldrich, Katy (poco frío)",
        "Tamaño adulto": "4 – 6 metros",
        "Zonas recomendadas": "",
        "Observaciones": "Elegir sitio protegido de heladas de primavera; es de los primeros frutales en florecer."
      },
      "riego": [
        {
          "etapa": "Brotación",
          "meses": "Ago",
          "freq": "Cada 10 días",
          "vol": "20 L",
          "senal": "Hojas saliendo",
          "tip": "El damasco brota antes que otros carozos. Las raíces se activan con las primeras temperaturas sobre 5°C del suelo"
        },
        {
          "etapa": "Floración",
          "meses": "Ago-Sep",
          "freq": "Cada 7 días",
          "vol": "25 L",
          "senal": "Flores rosa-blancas",
          "tip": "PELIGRO HELADAS. La flor del damasco es la primera del huerto. Si hiela: el agua dentro de las células se congela, rompe las paredes celulares, y la flor muere (se pone negra)"
        },
        {
          "etapa": "Cuaja",
          "meses": "Sep-Oct",
          "freq": "Cada 5-7 días",
          "vol": "35 L",
          "senal": "Frutitos verdes",
          "tip": "Crítico. El embrión dentro de la semilla necesita agua para desarrollarse. Si aborta, el fruto cae"
        },
        {
          "etapa": "Crecimiento",
          "meses": "Oct-Nov",
          "freq": "Cada 4-5 días",
          "vol": "45 L",
          "senal": "Creciendo",
          "tip": "El damasco tiene ciclo CORTO: crece rápido y madura rápido. Necesita agua concentrada en poco tiempo"
        },
        {
          "etapa": "Maduración",
          "meses": "Nov-Dic",
          "freq": "Cada 4 días",
          "vol": "50 L",
          "senal": "Cambian naranja",
          "tip": "Reducir 7 días antes. Los carotenoides (pigmentos naranjas) se concentran al reducir agua, dando mejor color"
        },
        {
          "etapa": "Postcosecha",
          "meses": "Dic-Mar",
          "freq": "Cada 10 días",
          "vol": "30 L",
          "senal": "Hojas verdes",
          "tip": "Acumula reservas para brotar temprano el próximo año"
        },
        {
          "etapa": "Reposo",
          "meses": "Abr-Jul",
          "freq": "Casi nada",
          "vol": "Mínimo",
          "senal": "Sin hojas",
          "tip": "Muy resistente a sequía invernal"
        }
      ],
      "fert": [
        {
          "mes": "Jul-Ago",
          "fase": "Pre-brotación",
          "prod": "Compost + salitre",
          "dosis": "4 kg + 150g",
          "donde": "Bajo copa",
          "porque": "Arranque temprano necesita nutrientes listos. El compost libera nutrientes lento (meses), el salitre rápido (días). Combinación = energía inmediata + sostenida"
        },
        {
          "mes": "Sep",
          "fase": "Brotación",
          "prod": "Sulfato amonio",
          "dosis": "150g",
          "donde": "Bajo copa",
          "porque": "Nitrógeno para construir las proteínas de las hojas nuevas. Las proteínas son las 'máquinas' que hacen fotosíntesis"
        },
        {
          "mes": "Oct",
          "fase": "Cuaja-crecimiento",
          "prod": "Foliar P-K + boro",
          "dosis": "10g PK + 2g boro / 20L",
          "donde": "Pulverizar",
          "porque": "El BORO es esencial para el tubo polínico: sin boro, el polen no puede llegar al óvulo y no hay fecundación → fruto cae"
        },
        {
          "mes": "Nov",
          "fase": "Crecimiento",
          "prod": "Nitrato potasio",
          "dosis": "150g",
          "donde": "Bajo copa",
          "porque": "Potasio regula la entrada de CO2 a la hoja (abre y cierra estomas). Más CO2 = más fotosíntesis = más azúcar para el fruto"
        },
        {
          "mes": "Dic",
          "fase": "Maduración",
          "prod": "NO fertilizar",
          "dosis": "—",
          "donde": "—",
          "porque": "Nitrógeno retrasa maduración: el árbol 'prefiere' crecer hojas nuevas en vez de madurar fruta si tiene N disponible"
        },
        {
          "mes": "Ene-Feb",
          "fase": "Postcosecha",
          "prod": "Compost + superfosfato",
          "dosis": "4 kg + 150g",
          "donde": "Bajo copa",
          "porque": "Fósforo estimula raíces. Raíces sanas = mejor absorción de agua y nutrientes toda la próxima temporada"
        },
        {
          "mes": "Jun",
          "fase": "Reposo",
          "prod": "Cal si pH bajo",
          "dosis": "1 kg",
          "donde": "Esparcir",
          "porque": "Solo si análisis de suelo indica acidez"
        }
      ],
      "san": [
        {
          "nombre": "Monilia (M. laxa)",
          "sintoma": "Flores marchitas pegadas al árbol, pudrición frutos",
          "epoca": "Floración y cosecha",
          "org": "Caldo bordelés",
          "quim": "Iprodione",
          "fisiologia": "El hongo ataca flores HÚMEDAS. Las esporas germinan con rocío matinal. Por eso la enfermedad es peor en primaveras lluviosas. Sacar flores momificadas"
        },
        {
          "nombre": "Cancrosis bacteriana",
          "sintoma": "Heridas con goma ámbar, ramas mueren",
          "epoca": "Todo año",
          "org": "Cobre invernal",
          "quim": "Cobre + cicatrizante",
          "fisiologia": "La bacteria vive en la corteza y entra por HERIDAS. La goma es la respuesta de defensa del árbol: intenta 'sellar' la infección. No podar con lluvia"
        },
        {
          "nombre": "Pulgón verde",
          "sintoma": "Hojas enrolladas",
          "epoca": "Oct-Dic",
          "org": "Jabón potásico + ajo",
          "quim": "Imidacloprid",
          "fisiologia": "Ver ciruelo: mismo mecanismo de succión de savia"
        },
        {
          "nombre": "Sharka (virus PPV)",
          "sintoma": "Anillos en hojas y frutos deformes",
          "epoca": "Todo año",
          "org": "NO TIENE CURA",
          "quim": "Arrancar y quemar",
          "fisiologia": "Virus transmitido por pulgones. Se integra al ADN del árbol. ÚNICA prevención: comprar plantas de vivero CERTIFICADO SAG"
        },
        {
          "nombre": "Helada tardía en flor",
          "sintoma": "Flores y brotes negros",
          "epoca": "Ago-Sep",
          "org": "Riego por aspersión durante helada",
          "quim": "—",
          "fisiologia": "Al congelar el agua de aspersión SOBRE la flor, se libera calor (calor latente de fusión). La capa de hielo mantiene la flor a 0°C, protegiéndola de los -3°C del aire"
        }
      ],
      "poda": [
        {
          "tipo": "Formación (año 1-3)",
          "cuando": "Jul (días secos)",
          "que": "Copa abierta o eje central",
          "herr": "Tijera + serrucho",
          "porque": "Damasco necesita buena iluminación interior para colorear frutos. Sin luz = damascos verdes que no maduran bien",
          "error": "No dejar centro lleno"
        },
        {
          "tipo": "Producción",
          "cuando": "Jul (días secos)",
          "que": "Sacar secas, cruzadas, viejas. Renovar madera cada 3 años",
          "herr": "Tijera + serrucho",
          "porque": "Damasco produce mejor en ramas de 2-3 años. Después de 4 años, la rama produce menos y peor. Renovar = mantener productividad",
          "error": "Mucha poda = baja producción por 1-2 años"
        },
        {
          "tipo": "Raleo",
          "cuando": "Oct (frutos 2 cm)",
          "que": "Uno cada 8-10 cm",
          "herr": "A mano",
          "porque": "El damasco tiende a sobrecargar. Ramas se quiebran y frutos quedan chicos. Ralear temprano redistribuye la energía",
          "error": "No ralear = chicos y quiebre ramas"
        }
      ],
      "cal": [
        {
          "mes": "Enero",
          "etapa": "Postcosecha / Descanso",
          "riego": "Cada 14-20 días",
          "nutr": "Compost 10-15 kg",
          "san": "Cribado en hojas",
          "alerta": "Aplicar urea foliar postcosecha"
        },
        {
          "mes": "Febrero",
          "etapa": "Descanso",
          "riego": "Mínimo",
          "nutr": "Ninguna",
          "san": "Revisión general",
          "alerta": "Preparar para reposo"
        },
        {
          "mes": "Marzo",
          "etapa": "Inicio reposo",
          "riego": "Solo si seco",
          "nutr": "Ninguna",
          "san": "Cobre preventivo",
          "alerta": "Inicio acumulación de frío"
        },
        {
          "mes": "Abril",
          "etapa": "Reposo invernal",
          "riego": "Mínimo",
          "nutr": "Ninguna",
          "san": "Caldo bordelés",
          "alerta": "Conteo de horas de frío"
        },
        {
          "mes": "Mayo",
          "etapa": "Reposo pleno",
          "riego": "Mínimo",
          "nutr": "Superfosfato al suelo",
          "san": "Aceite mineral",
          "alerta": "Poda si está sin hojas"
        },
        {
          "mes": "Junio",
          "etapa": "Reposo / Poda",
          "riego": "Mínimo",
          "nutr": "Sulfato de magnesio",
          "san": "Inspección general",
          "alerta": "Realizar poda de producción"
        },
        {
          "mes": "Julio",
          "etapa": "Pre-brotación",
          "riego": "Retomar",
          "nutr": "Urea 100-150 g",
          "san": "Caldo bordelés",
          "alerta": "El damasco brota ANTES que otros carozos"
        },
        {
          "mes": "Agosto",
          "etapa": "Floración temprana",
          "riego": "Cada 10 días",
          "nutr": "NPK 10-20-10",
          "san": "Monilia en flor",
          "alerta": "ALERTA HELADAS: proteger flores si temperatura baja de 0°C"
        },
        {
          "mes": "Septiembre",
          "etapa": "Cuaje / Crecimiento",
          "riego": "Cada 7-10 días",
          "nutr": "Nitrato de calcio",
          "san": "Áfidos, Trips",
          "alerta": "Raleo temprano a los 30 días"
        },
        {
          "mes": "Octubre",
          "etapa": "Engrose",
          "riego": "Cada 5-7 días",
          "nutr": "Nitrato de potasio",
          "san": "Cribado, Trips",
          "alerta": "Raleo definitivo"
        },
        {
          "mes": "Noviembre",
          "etapa": "Maduración / Cosecha temprana",
          "riego": "Reducir antes cosecha",
          "nutr": "Sulfato de potasio",
          "san": "Mosca fruta",
          "alerta": "Cosechar cuando cede a la presión"
        },
        {
          "mes": "Diciembre",
          "etapa": "Cosecha plena",
          "riego": "Reducir",
          "nutr": "Ninguna",
          "san": "Mosca fruta",
          "alerta": "Cosecha rápida: el damasco madura muy rápido"
        }
      ],
      "cos": {
        "Cuándo": "Nov-Dic (zona central), Dic-Ene (Maule). Es de los PRIMEROS frutos del verano",
        "Cómo saber": "Color amarillo-naranja completo, suaviza al tacto, aroma dulce intenso a metros de distancia",
        "Técnica": "Tomar y girar suave. Para mesa: cosechar firmes. Para mermelada/deshidratado: cosechar blandos",
        "Postcosecha": "Mesa: 2-3 días. Refri 0-2°C: 1 semana máximo. IDEAL para deshidratar al sol (orejones). El damasco deshidratado conserva 80% de vitamina A",
        "Rendimiento esperado": "20-60 kg/árbol adulto"
      }
    },
    "fenologia": {
      "Norte": {
        "brotacion": "Jul",
        "floracion": "Jul-Ago",
        "cuaja": "Ago",
        "cos_ini": "Oct",
        "cos_fin": "Nov",
        "notas": "Muy temprano, poco riesgo helada. RIESGO por horas frío."
      },
      "Valparaíso-Aconcagua": {
        "brotacion": "Jul-Ago",
        "floracion": "Ago",
        "cuaja": "Ago-Sep",
        "cos_ini": "Nov",
        "cos_fin": "Dic",
        "notas": "Valparaíso concentra 33.2% sup. nacional (ODEPA 2026)."
      },
      "Santiago-RM": {
        "brotacion": "Ago",
        "floracion": "Ago-Sep",
        "cuaja": "Sep",
        "cos_ini": "Nov",
        "cos_fin": "Dic",
        "notas": "Florece MUY temprano: riesgo helada tardía. Tilton es tolerante."
      },
      "Centro-Sur": {
        "brotacion": "Ago",
        "floracion": "Ago-Sep",
        "cuaja": "Sep-Oct",
        "cos_ini": "Dic",
        "cos_fin": "Ene",
        "notas": "Buena zona. Tilton y Moorpark."
      },
      "Transición": {
        "brotacion": "Ago-Sep",
        "floracion": "Sep",
        "cuaja": "Oct",
        "cos_ini": "Dic",
        "cos_fin": "Ene",
        "notas": "RIESGO ALTO: heladas en floración (ago-sep) frecuentes."
      },
      "Sur": null
    },
    "consejos": [
      "Florece en agosto: mayor riesgo de helada tardía de todos los frutales. Use Tilton o Goldcot en zonas con heladas.",
      "Para proteger de heladas: bidones de agua negros bajo la copa liberan calor de noche.",
      "Damasco deshidratado al sol (orejones): la concentración de azúcar se multiplica por 4.",
      "El carozo del damasco contiene amigdalina (cianuro): NO comer la almendra interior.",
      "Variedad Tilton: más productiva Y tolerante a heladas. La más plantada en Chile."
    ]
  },
  "Duraznero": {
    "ficha": {
      "nc": "Prunus persica",
      "gr": "Carozo",
      "desc": {
        "Requerimiento hídrico": "Alto (crítico en cuaja y llenado de fruto)",
        "Suelo": "Franco-arenoso, profundo, buen drenaje",
        "pH del suelo": "6.0-6.8",
        "Exposición solar": "Sol pleno (mín. 6-8 h/día)",
        "Época de plantación": "Jun-Ago (reposo, raíz desnuda)",
        "Distancia de plantación": "4-5 m (3.5-4 m intensivo)",
        "Nivel de mantenimiento": "Medio (poda y raleo anual obligatorios)",
        "Tiempo hasta producción": "2-3 años",
        "Vida productiva": "15 – 20 años",
        "Compatibilidad en patio": "Sí",
        "Compatibilidad en maceta": "Limitado (var. enana/columnar, maceta ≥100 L)",
        "Horas de frío necesarias": "400-800 horas bajo 7°C",
        "Temperatura mínima": "-15°C planta reposo / -3°C flor abierta",
        "Temperatura máxima": "35°C (estrés sobre 38°C)",
        "Polinización": "Mayormente autofértil",
        "Variedades recomendadas": "Elegant Lady, O'Henry, Andross (conserva)",
        "Tamaño adulto": "4 – 6 metros",
        "Zonas recomendadas": "",
        "Observaciones": "Produce en madera de un año: poda anual obligatoria. Cobre preventivo jul-ago contra cloca."
      },
      "riego": [
        {
          "etapa": "Brotación",
          "meses": "Ago-Sep",
          "freq": "Cada 7-10 días",
          "vol": "20-30 L",
          "senal": "Hojas verdes",
          "tip": "El árbol despierta y mueve reservas de almidón desde raíces a yemas. Sin agua, las raíces no pueden disolver ni transportar esos nutrientes"
        },
        {
          "etapa": "Floración",
          "meses": "Sep-Oct",
          "freq": "Cada 5-7 días",
          "vol": "30-40 L",
          "senal": "Flores abiertas",
          "tip": "Las flores necesitan estar turgentes (llenas de agua) para abrirse. Si están deshidratadas, el polen no germina → no hay fruto"
        },
        {
          "etapa": "Cuaja",
          "meses": "Oct-Nov",
          "freq": "Cada 5 días",
          "vol": "40-50 L",
          "senal": "Frutos como arveja",
          "tip": "CRÍTICO: el embrión se divide rápidamente. Sin agua el árbol aborta frutos (los bota) porque 'decide' que no tiene recursos"
        },
        {
          "etapa": "Crecimiento",
          "meses": "Nov-Dic",
          "freq": "Cada 3-5 días",
          "vol": "50-70 L",
          "senal": "Frutos creciendo",
          "tip": "El 85% del durazno es AGUA. Sin riego el fruto queda chico: no tiene con qué llenarse"
        },
        {
          "etapa": "Maduración",
          "meses": "Dic-Feb",
          "freq": "Cada 3-4 días",
          "vol": "60-80 L",
          "senal": "Coloreando",
          "tip": "Reducir 10 días antes: al quitar agua, el árbol concentra azúcares. Como reducir un caldo para que quede más sabroso"
        },
        {
          "etapa": "Postcosecha",
          "meses": "Feb-Abr",
          "freq": "Cada 7-10 días",
          "vol": "30-40 L",
          "senal": "Hojas activas",
          "tip": "El árbol 'llena la despensa': acumula almidón en raíces y tronco para la próxima temporada"
        },
        {
          "etapa": "Reposo",
          "meses": "May-Ago",
          "freq": "Solo si seco",
          "vol": "15-20 L c/15d",
          "senal": "Sin hojas",
          "tip": "Sin hojas no transpira. Pero raíces siguen vivas"
        }
      ],
      "fert": [
        {
          "mes": "Ago",
          "fase": "Pre-brotación",
          "prod": "Compost + salitre",
          "dosis": "5kg + 200g",
          "donde": "Bajo copa 30cm del tronco",
          "porque": "El nitrógeno activa enzimas que convierten almidón guardado en azúcares simples → combustible para brotar"
        },
        {
          "mes": "Sep",
          "fase": "Brotación",
          "prod": "Sulfato amonio",
          "dosis": "150g",
          "donde": "Bajo copa, regar",
          "porque": "Nitrógeno construye CLOROFILA (pigmento verde). Sin clorofila, la hoja no captura luz → no fabrica azúcar"
        },
        {
          "mes": "Oct",
          "fase": "Floración-cuaja",
          "prod": "Foliar fosfato monopotásico",
          "dosis": "10g/20L",
          "donde": "Pulverizar mañana",
          "porque": "Fósforo es esencial para DIVISIÓN CELULAR del fruto joven. Potasio regula los estomas (poros respiratorios)"
        },
        {
          "mes": "Nov",
          "fase": "Crecimiento",
          "prod": "Nitrato potasio",
          "dosis": "200g",
          "donde": "Bajo copa",
          "porque": "Potasio actúa como 'bomba de agua': atrae agua al fruto por ÓSMOSIS → fruto más grande y dulce"
        },
        {
          "mes": "Dic",
          "fase": "Llenado",
          "prod": "Sulpomag",
          "dosis": "150g",
          "donde": "En riego",
          "porque": "Magnesio es el átomo CENTRAL de la clorofila. Sin Mg, hoja amarilla = fábrica de azúcar cerrada"
        },
        {
          "mes": "Ene",
          "fase": "Maduración",
          "prod": "NO FERTILIZAR",
          "dosis": "—",
          "donde": "—",
          "porque": "N ahora hace que el árbol crezca hojas NUEVAS en vez de madurar fruta. Frutos quedan blandos"
        },
        {
          "mes": "Feb-Mar",
          "fase": "Postcosecha",
          "prod": "Compost + superfosfato",
          "dosis": "5kg + 200g",
          "donde": "Bajo copa",
          "porque": "Fósforo estimula crecimiento de RAÍCES nuevas que absorberán nutrientes para la próxima temporada"
        }
      ],
      "san": [
        {
          "nombre": "Cloca (Taphrina deformans)",
          "sintoma": "Hojas arrugadas rojo-violeta, caen",
          "epoca": "Brotación ago-sep",
          "org": "Caldo bordelés 1%",
          "quim": "Oxicloruro cobre",
          "fisiologia": "El hongo se activa con lluvia+frío en brotación. Esporas infectan hojas jóvenes que se deforman. PREVENIR julio-agosto: después no tiene cura. Bol. INIA 373"
        },
        {
          "nombre": "Oidio",
          "sintoma": "Polvo blanco hojas y frutos",
          "epoca": "Oct-Dic",
          "org": "Azufre mojable + bicarbonato",
          "quim": "Penconazol",
          "fisiologia": "El hongo crece SOBRE la epidermis alimentándose de células externas. Azufre quema al hongo. No aplicar sobre 30°C (quema hojas)"
        },
        {
          "nombre": "Monilia",
          "sintoma": "Frutos pudridos manchas marrones",
          "epoca": "Dic-cosecha",
          "org": "Caldo sulfocálcico",
          "quim": "Iprodione",
          "fisiologia": "Entra por heridas en fruto maduro. Sacar y enterrar podridos: las esporas vuelan desde frutos momificados"
        },
        {
          "nombre": "Pulgón verde",
          "sintoma": "Hojas enrolladas bichos verdes",
          "epoca": "Oct-Dic",
          "org": "Jabón potásico 2% + ajo",
          "quim": "Imidacloprid",
          "fisiologia": "Clava estilete en floema, succiona azúcares. Excreta melaza que atrae hongos negros"
        },
        {
          "nombre": "Mosca fruta",
          "sintoma": "Pinchaduras, larvas blancas",
          "epoca": "Dic-Feb",
          "org": "Trampas McPhail",
          "quim": "Spinosad",
          "fisiologia": "La hembra perfora piel con ovipositor, pone huevos. Larva come pulpa. Trampas desde noviembre"
        },
        {
          "nombre": "Escama San José",
          "sintoma": "Costras circulares ramas",
          "epoca": "Todo año",
          "org": "Aceite mineral 2-3% invernal",
          "quim": "Clorpirifós invernal",
          "fisiologia": "Bol. INIA 373: control invernal obligatorio. Aceite tapa espiráculos (poros) del insecto y lo ahoga"
        }
      ],
      "poda": [
        {
          "tipo": "Formación año 1-3",
          "cuando": "Jun-Jul",
          "que": "Copa abierta (vaso): 3-4 ramas a 45°, centro hueco",
          "herr": "Tijera + serrucho",
          "porque": "La forma de vaso permite que LUZ entre al centro. La fotosíntesis ocurre en hojas interiores también. Sin luz interior = ramas improductivas. Bol. INIA 373",
          "error": "No dejar ramas centrales"
        },
        {
          "tipo": "Producción anual",
          "cuando": "Jun-Jul",
          "que": "Cortar cruzadas, secas, verticales. Acortar a 40-50cm. Renovar 30% madera",
          "herr": "Tijera + serrucho",
          "porque": "Duraznero produce en madera del AÑO ANTERIOR. Si no renueva, produce en ramas cada vez más delgadas y lejanas. Bol. INIA 373",
          "error": "Podar muy poco o demasiado"
        },
        {
          "tipo": "Verde",
          "cuando": "Nov",
          "que": "Sacar chupones verticales vigorosos",
          "herr": "A mano",
          "porque": "Los chupones son 'ladrones de azúcar': las hojas cercanas envían su producción al chupón en vez de al fruto",
          "error": "Copa densa = más hongos"
        },
        {
          "tipo": "Raleo",
          "cuando": "Nov (2cm)",
          "que": "Dejar 1 cada 15cm en rama",
          "herr": "A mano",
          "porque": "Cada fruto compite por la misma azúcar. Menos frutos = cada uno recibe más → más grande y dulce",
          "error": "Sin raleo = chicos y alternancia"
        }
      ],
      "cal": [
        {
          "mes": "Enero",
          "etapa": "Maduración / Cosecha temprana",
          "riego": "Cada 3-4 días",
          "nutr": "Sulfato de potasio",
          "san": "Monilia, Mosca fruta",
          "alerta": "Cosechar firmes en la mañana"
        },
        {
          "mes": "Febrero",
          "etapa": "Cosecha plena",
          "riego": "Reducir 2 sem. antes",
          "nutr": "Compost postcosecha",
          "san": "Monilia",
          "alerta": "Recoger frutos caídos a diario"
        },
        {
          "mes": "Marzo",
          "etapa": "Postcosecha",
          "riego": "Cada 10-14 días",
          "nutr": "Compost 10-15 kg",
          "san": "Áfidos residuales",
          "alerta": "Aplicar urea foliar postcosecha"
        },
        {
          "mes": "Abril",
          "etapa": "Preparación reposo",
          "riego": "Solo si no llueve",
          "nutr": "Ninguna",
          "san": "Revisión general",
          "alerta": "Limpiar hojas caídas"
        },
        {
          "mes": "Mayo",
          "etapa": "Reposo invernal",
          "riego": "Suspender si llueve",
          "nutr": "Ninguna",
          "san": "Aplicar caldo bordelés",
          "alerta": "Inicio horas de frío"
        },
        {
          "mes": "Junio",
          "etapa": "Reposo pleno",
          "riego": "Mínimo",
          "nutr": "Superfosfato al suelo",
          "san": "Aceite mineral invernal",
          "alerta": "Contar horas de frío"
        },
        {
          "mes": "Julio",
          "etapa": "Reposo / Poda",
          "riego": "Mínimo",
          "nutr": "Ninguna",
          "san": "Revisión de escamas",
          "alerta": "Realizar poda de producción"
        },
        {
          "mes": "Agosto",
          "etapa": "Poda / Pre-brotación",
          "riego": "Mínimo",
          "nutr": "Urea 150-200 g",
          "san": "Caldo bordelés en yema",
          "alerta": "Vigilar heladas tardías"
        },
        {
          "mes": "Septiembre",
          "etapa": "Brotación",
          "riego": "Cada 7-10 días",
          "nutr": "NPK 15-15-15",
          "san": "Taphrina, Áfidos",
          "alerta": "Proteger de heladas nocturnas"
        },
        {
          "mes": "Octubre",
          "etapa": "Floración / Cuaje",
          "riego": "Cada 5-7 días",
          "nutr": "Nitrato de calcio",
          "san": "Monilia en flor",
          "alerta": "No mojar flores al regar"
        },
        {
          "mes": "Noviembre",
          "etapa": "Engrose",
          "riego": "Cada 4-5 días",
          "nutr": "Nitrato de potasio",
          "san": "Oídio, Áfidos",
          "alerta": "Raleo de frutos a los 30 días"
        },
        {
          "mes": "Diciembre",
          "etapa": "Engrose / Pre-maduración",
          "riego": "Cada 4-5 días",
          "nutr": "Nitrato de potasio",
          "san": "Mosca fruta",
          "alerta": "Instalar trampas para mosca"
        }
      ],
      "cos": {
        "Cuándo": "Dic-Mar según variedad y zona (RM: dic-feb, Maule: ene-mar)",
        "Cómo saber": "Color fondo verde→amarillo, aroma dulce, cede suave al apretar",
        "Técnica": "Tomar con toda la mano, girar suave hacia arriba. NO tirar. Mañana fresca",
        "Postcosecha": "Mesa 2-3 días. Refri 0°C: 2-3 semanas. No mezclar con otras frutas (etileno)",
        "Rendimiento esperado": "30-80 kg/árbol adulto. INIA: 15-20 ton/ha"
      }
    },
    "fenologia": {
      "Norte": {
        "brotacion": "Jul-Ago",
        "floracion": "Ago",
        "cuaja": "Ago-Sep",
        "cos_ini": "Nov",
        "cos_fin": "Ene",
        "notas": "Variedades bajo frío. Riego obligatorio."
      },
      "Valparaíso-Aconcagua": {
        "brotacion": "Ago",
        "floracion": "Ago-Sep",
        "cuaja": "Sep",
        "cos_ini": "Dic",
        "cos_fin": "Feb",
        "notas": "Interior y costa. Quillota viable."
      },
      "Santiago-RM": {
        "brotacion": "Ago-Sep",
        "floracion": "Sep",
        "cuaja": "Sep-Oct",
        "cos_ini": "Dic",
        "cos_fin": "Feb",
        "notas": "Rich Lady dic, O'Henry feb."
      },
      "Centro-Sur": {
        "brotacion": "Sep",
        "floracion": "Sep",
        "cuaja": "Oct",
        "cos_ini": "Dic",
        "cos_fin": "Mar",
        "notas": "Excelente zona. 9.184 ha O'Higgins."
      },
      "Transición": {
        "brotacion": "Sep",
        "floracion": "Sep-Oct",
        "cuaja": "Oct",
        "cos_ini": "Ene",
        "cos_fin": "Mar",
        "notas": "Marginal en Ñuble. Alta presión hongos."
      },
      "Sur": null
    },
    "consejos": [
      "Poda ANUAL obligatoria en junio-julio: el durazno produce en madera del año anterior (Bol. INIA 373).",
      "Cloca (Taphrina deformans): aplicar cobre ANTES de brotación (julio-agosto). Después ya no tiene solución.",
      "Raleo de frutos en noviembre es tan importante como la poda: sin raleo, frutos chicos y alternancia.",
      "Pintar tronco con cal blanca + cobre en invierno: refleja el sol, previene hongos.",
      "Riego por goteo ahorra 50% agua. Mulch de 10-15 cm bajo la copa conserva humedad."
    ]
  },
  "Frambuesa": {
    "ficha": {
      "nc": "Rubus idaeus",
      "gr": "Baya (arbusto caducifolio)",
      "desc": {
        "Requerimiento hídrico": "Alto, goteo constante",
        "Suelo": "Franco, rico en materia orgánica, muy buen drenaje (sensible a asfixia radicular)",
        "pH del suelo": "5.5-6.5",
        "Exposición solar": "Sol pleno; tolera semisombra en zonas calurosas",
        "Época de plantación": "Jun-Ago (reposo, raíz desnuda)",
        "Distancia de plantación": "0.5 m entre plantas, 2-2.5 m entre hileras; en maceta: contenedor ≥40 L",
        "Nivel de mantenimiento": "Medio (poda anual de cañas, tutorado/espaldera obligatorio)",
        "Tiempo hasta producción": "Parcial año 1, plena producción año 2-3",
        "Compatibilidad en patio": "Sí, con tutor o espaldera",
        "Compatibilidad en maceta": "Sí, en maceta grande (40-50 L)",
        "Horas de frío necesarias": "250-800 (var. remontante ~250h; no remontante hasta 800h) h bajo 7°C",
        "Temperatura mínima": "-15°C planta en reposo / 0°C flor (sensible a helada tardía)",
        "Temperatura máxima": "30°C (estrés sobre 30°C)",
        "Zonas recomendadas": "",
        "Observaciones": "Variedades remontantes (ej. Heritage) fructifican en caña de año, permiten poda simplificada (corte total a ras en invierno)."
      },
      "riego": [
        {
          "etapa": "Reposo",
          "meses": "Jun-Ago",
          "freq": "Solo si suelo seco",
          "vol": "5-8 L/planta cada 15 días",
          "senal": "Sin hojas",
          "tip": "Cañas dormidas no transpiran, pero raíces siguen vivas y no toleran sequía extrema"
        },
        {
          "etapa": "Brotación",
          "meses": "Sep",
          "freq": "Cada 5-7 días",
          "vol": "8-10 L/planta",
          "senal": "Brotes verdes nuevos",
          "tip": "La caña nueva necesita agua constante para expandir hojas y preparar la floración del año"
        },
        {
          "etapa": "Floración-Cuaja",
          "meses": "Oct-Nov",
          "freq": "Cada 3-4 días",
          "vol": "10-12 L/planta",
          "senal": "Flores blancas y frutos verdes",
          "tip": "Raíz superficial: un día sin agua en floración aborta flores y reduce el número de frutos"
        },
        {
          "etapa": "Cosecha",
          "meses": "Dic-Mar",
          "freq": "Cada 2-3 días",
          "vol": "10-15 L/planta",
          "senal": "Fruto rojo intenso, se desprende solo",
          "tip": "El fruto se llena de agua en pocos días: riego irregular da fruta pequeña y opaca"
        },
        {
          "etapa": "Postcosecha",
          "meses": "Mar-Abr",
          "freq": "Cada 7 días",
          "vol": "8-10 L/planta",
          "senal": "Caña vigorosa",
          "tip": "La planta acumula reservas en la corona para las cañas del próximo año"
        }
      ],
      "fert": [
        {
          "mes": "Ago",
          "fase": "Pre-brotación",
          "prod": "Compost + guano",
          "dosis": "3-4 kg/planta",
          "donde": "En la línea de plantación",
          "porque": "Nitrógeno y materia orgánica activan el crecimiento explosivo de la caña nueva"
        },
        {
          "mes": "Sep-Oct",
          "fase": "Brotación-floración",
          "prod": "Nitrato de amonio",
          "dosis": "40-60 g/planta",
          "donde": "Al pie, regar después",
          "porque": "El nitrógeno construye la masa foliar que alimentará flores y frutos"
        },
        {
          "mes": "Nov-Dic",
          "fase": "Cuaja-cosecha",
          "prod": "Nitrato de potasio",
          "dosis": "40 g/planta",
          "donde": "Junto al riego",
          "porque": "El potasio mueve los azúcares producidos en la hoja hacia el fruto en desarrollo"
        },
        {
          "mes": "Ene-Feb",
          "fase": "Cosecha plena",
          "prod": "Calcio + magnesio foliar",
          "dosis": "Foliar quincenal",
          "donde": "Foliar",
          "porque": "Firma las paredes celulares del fruto y evita hojas amarillas por falta de magnesio"
        },
        {
          "mes": "Mar-Abr",
          "fase": "Postcosecha",
          "prod": "Compost",
          "dosis": "2 kg/planta",
          "donde": "En la línea",
          "porque": "Reconstruye reservas de la corona para el rebrote de la próxima temporada"
        }
      ],
      "san": [
        {
          "nombre": "Botrytis",
          "sintoma": "Fruto con pudrición gris, especialmente con lluvia en cosecha",
          "epoca": "Cosecha, clima húmedo",
          "org": "Buena ventilación, poda de cañas, cosecha frecuente",
          "quim": "Iprodione",
          "fisiologia": "Entra por flores y heridas; evitar riego por aspersión sobre el fruto"
        },
        {
          "nombre": "Roya",
          "sintoma": "Pústulas anaranjadas en el envés de las hojas",
          "epoca": "Primavera-verano húmedo",
          "org": "Eliminar hojas afectadas, mejorar ventilación",
          "quim": "Oxicloruro de cobre",
          "fisiologia": "Se disemina con humedad foliar prolongada"
        },
        {
          "nombre": "Pulgón",
          "sintoma": "Brotes deformados, melaza en hojas jóvenes",
          "epoca": "Primavera",
          "org": "Jabón potásico, liberar chinitas",
          "quim": "Imidacloprid",
          "fisiologia": "Ataca brotes tiernos y puede transmitir virus"
        }
      ],
      "poda": [
        {
          "tipo": "Poda de cañas (no remontante)",
          "cuando": "Jun-Jul",
          "que": "Cortar a ras del suelo las cañas que ya fructificaron (bianuales)",
          "herr": "Tijera de podar",
          "porque": "La caña que fructificó no vuelve a producir: dejarla solo compite por luz y nutrientes con la caña nueva",
          "error": "Dejar cañas viejas mezcladas con las nuevas"
        },
        {
          "tipo": "Poda de renovación (remontante, ej. Heritage)",
          "cuando": "Jun-Jul",
          "que": "Corte total a ras de suelo de todas las cañas",
          "herr": "Tijera de podar",
          "porque": "Las variedades remontantes fructifican en caña del mismo año: cortar todo simplifica el manejo y da una sola cosecha más concentrada",
          "error": "Podar solo parcialmente, mezclando ciclos"
        },
        {
          "tipo": "Tutorado",
          "cuando": "Ago-Sep",
          "que": "Instalar o revisar espaldera de 1.5-1.8 m de altura",
          "herr": "Postes y alambre",
          "porque": "Las cañas cargadas de fruto se doblan y quiebran sin soporte; el tutor además mejora la ventilación",
          "error": "Dejar las cañas sin tutor, tendidas en el suelo"
        }
      ],
      "cal": [
        {
          "mes": "Enero",
          "etapa": "Cosecha",
          "riego": "Cada 2-3 días · 10-15 L/planta",
          "nutr": "Calcio + magnesio foliar (Foliar quincenal)",
          "san": "Sin problemas frecuentes este mes",
          "alerta": "Cosecha"
        },
        {
          "mes": "Febrero",
          "etapa": "Cosecha",
          "riego": "Cada 2-3 días · 10-15 L/planta",
          "nutr": "Calcio + magnesio foliar (Foliar quincenal)",
          "san": "Sin problemas frecuentes este mes",
          "alerta": "Cosecha"
        },
        {
          "mes": "Marzo",
          "etapa": "Cosecha",
          "riego": "Cada 2-3 días · 10-15 L/planta",
          "nutr": "Compost (2 kg/planta)",
          "san": "Sin problemas frecuentes este mes",
          "alerta": "Cosecha"
        },
        {
          "mes": "Abril",
          "etapa": "Postcosecha",
          "riego": "Cada 7 días · 8-10 L/planta",
          "nutr": "Compost (2 kg/planta)",
          "san": "Sin problemas frecuentes este mes",
          "alerta": "Postcosecha"
        },
        {
          "mes": "Mayo",
          "etapa": "Mantenimiento",
          "riego": "Riego de mantenimiento",
          "nutr": "Sin fertilización programada este mes",
          "san": "Sin problemas frecuentes este mes",
          "alerta": "Mantenimiento"
        },
        {
          "mes": "Junio",
          "etapa": "Reposo",
          "riego": "Solo si suelo seco · 5-8 L/planta cada 15 días",
          "nutr": "Sin fertilización programada este mes",
          "san": "Sin problemas frecuentes este mes",
          "alerta": "Reposo"
        },
        {
          "mes": "Julio",
          "etapa": "Reposo",
          "riego": "Solo si suelo seco · 5-8 L/planta cada 15 días",
          "nutr": "Sin fertilización programada este mes",
          "san": "Sin problemas frecuentes este mes",
          "alerta": "Reposo"
        },
        {
          "mes": "Agosto",
          "etapa": "Reposo",
          "riego": "Solo si suelo seco · 5-8 L/planta cada 15 días",
          "nutr": "Compost + guano (3-4 kg/planta)",
          "san": "Sin problemas frecuentes este mes",
          "alerta": "Reposo"
        },
        {
          "mes": "Septiembre",
          "etapa": "Brotación",
          "riego": "Cada 5-7 días · 8-10 L/planta",
          "nutr": "Nitrato de amonio (40-60 g/planta)",
          "san": "Sin problemas frecuentes este mes",
          "alerta": "Brotación"
        },
        {
          "mes": "Octubre",
          "etapa": "Floración-Cuaja",
          "riego": "Cada 3-4 días · 10-12 L/planta",
          "nutr": "Nitrato de amonio (40-60 g/planta)",
          "san": "Sin problemas frecuentes este mes",
          "alerta": "Floración-Cuaja"
        },
        {
          "mes": "Noviembre",
          "etapa": "Floración-Cuaja",
          "riego": "Cada 3-4 días · 10-12 L/planta",
          "nutr": "Nitrato de potasio (40 g/planta)",
          "san": "Sin problemas frecuentes este mes",
          "alerta": "Floración-Cuaja"
        },
        {
          "mes": "Diciembre",
          "etapa": "Cosecha",
          "riego": "Cada 2-3 días · 10-15 L/planta",
          "nutr": "Nitrato de potasio (40 g/planta)",
          "san": "Sin problemas frecuentes este mes",
          "alerta": "Cosecha"
        }
      ],
      "cos": {
        "Cuándo": "Dic-Mar (remontantes hasta abril)",
        "Cómo saber": "Color rojo uniforme e intenso, se desprende del receptáculo con un leve giro",
        "Técnica": "Cosechar cada 2-3 días con la mano seca, sin apretar; depositar en bandejas bajas",
        "Postcosecha": "Muy perecible: refrigerar de inmediato, se conserva 3-4 días",
        "Rendimiento esperado": "1-2.5 kg/planta"
      }
    },
    "fenologia": {
      "Norte": null,
      "Valparaíso-Aconcagua": {
        "brotacion": "Sep",
        "floracion": "Oct",
        "cuaja": "Nov",
        "cos_ini": "Dic",
        "cos_fin": "Feb",
        "notas": "Viable en sectores de interior más frescos."
      },
      "Santiago-RM": {
        "brotacion": "Sep",
        "floracion": "Oct",
        "cuaja": "Nov",
        "cos_ini": "Dic",
        "cos_fin": "Mar",
        "notas": "Buena producción en RM con riego adecuado."
      },
      "Centro-Sur": {
        "brotacion": "Sep",
        "floracion": "Oct",
        "cuaja": "Nov",
        "cos_ini": "Dic",
        "cos_fin": "Mar",
        "notas": "Zona productora clásica (Maule-Biobío)."
      },
      "Transición": {
        "brotacion": "Sep",
        "floracion": "Oct-Nov",
        "cuaja": "Nov",
        "cos_ini": "Ene",
        "cos_fin": "Abr",
        "notas": "Excelente clima: veranos frescos ideales."
      },
      "Sur": {
        "brotacion": "Sep-Oct",
        "floracion": "Nov",
        "cuaja": "Dic",
        "cos_ini": "Ene",
        "cos_fin": "Abr",
        "notas": "Muy buena adaptación en el sur de Chile."
      }
    },
    "consejos": [
      "Variedades remontantes (Heritage, Autumn Bliss): poda TOTAL en invierno. Sin complejidad.",
      "Chile es el 2.° exportador mundial: Biobío y Araucanía son las zonas de mayor volumen.",
      "Drosophila suzukii (mosca del vinagre): trampa de vinagre + detergente desde noviembre.",
      "La frambuesa necesita FRÍO para rendir bien: veranos frescos del sur son su hábitat ideal.",
      "Tutores o espaldera obligatorios: sin soporte los cañones caen y el fruto se pudre."
    ]
  },
  "Frutilla": {
    "ficha": {
      "nc": "Fragaria × ananassa",
      "gr": "Baya (herbácea perenne)",
      "desc": {
        "Requerimiento hídrico": "Alto y constante (raíz superficial), goteo recomendado",
        "Suelo": "Franco-arenoso, rico en materia orgánica, muy buen drenaje",
        "pH del suelo": "5.5-6.5",
        "Exposición solar": "Sol pleno (6-8 h/día)",
        "Época de plantación": "Mar-May (otoño) o Ago-Sep (fin invierno)",
        "Distancia de plantación": "25-30 cm entre plantas, 60-70 cm entre hileras",
        "Nivel de mantenimiento": "Medio (deshije de estolones, renovar mulch)",
        "Tiempo hasta producción": "2-3 meses tras plantación",
        "Compatibilidad en patio": "Sí, excelente",
        "Compatibilidad en maceta": "Sí, ideal (jardineras y macetas colgantes)",
        "Horas de frío necesarias": "Bajo, 200-300 h (variedad-dependiente) bajo 7°C",
        "Temperatura mínima": "-5°C planta (con mulch protector) / 0°C flor",
        "Temperatura máxima": "30°C (sombra parcial si supera)",
        "Zonas recomendadas": "",
        "Observaciones": "Renovar plantas cada 2-3 años; usar mulch (paja o film) para evitar contacto fruto-suelo y pudrición."
      },
      "riego": [
        {
          "etapa": "Plantación",
          "meses": "Mar-May, Ago-Sep",
          "freq": "Diario los primeros 15 días",
          "vol": "1-2 L/planta",
          "senal": "Sustrato húmedo, no encharcado",
          "tip": "Raíz nueva y superficial: sin humedad constante la planta no logra establecerse y muere en pocos días"
        },
        {
          "etapa": "Floración",
          "meses": "Sep",
          "freq": "Cada 2-3 días",
          "vol": "1-2 L/planta",
          "senal": "Flores blancas abiertas",
          "tip": "Flores turgentes fecundan mejor; el riego regula la temperatura de la corona en días cálidos de primavera"
        },
        {
          "etapa": "Cuaja-Crecimiento",
          "meses": "Oct-Nov",
          "freq": "Cada 2 días (diario en calor)",
          "vol": "1.5-2.5 L/planta",
          "senal": "Frutos verdes creciendo",
          "tip": "El fruto es 90% agua: sin riego constante queda pequeño y fibroso"
        },
        {
          "etapa": "Cosecha",
          "meses": "Dic-Ene",
          "freq": "Diario o día por medio",
          "vol": "1.5-2 L/planta",
          "senal": "Fruto rojo brillante",
          "tip": "Riego irregular en esta etapa provoca partidura del fruto y pérdida de sabor"
        },
        {
          "etapa": "Reposo relativo",
          "meses": "Jun-Jul",
          "freq": "1-2 veces/semana",
          "vol": "0.5-1 L/planta",
          "senal": "Follaje verde apagado",
          "tip": "Crecimiento lento pero raíz sigue activa; exceso de agua en frío favorece Phytophthora de corona"
        }
      ],
      "fert": [
        {
          "mes": "Mar-May, Ago-Sep",
          "fase": "Base (plantación)",
          "prod": "Compost + guano rojo",
          "dosis": "2-3 kg/m²",
          "donde": "Incorporado al camellón antes de plantar",
          "porque": "Materia orgánica mejora estructura y aporta nutrientes de liberación lenta para el arranque radicular"
        },
        {
          "mes": "Sep",
          "fase": "Floración",
          "prod": "NPK bajo en N o té de compost",
          "dosis": "Foliar cada 15 días",
          "donde": "Foliar en la mañana",
          "porque": "Exceso de nitrógeno en floración da mucha hoja y poca flor: se prioriza fósforo-potasio"
        },
        {
          "mes": "Oct-Nov",
          "fase": "Cuaja-crecimiento",
          "prod": "Nitrato de potasio",
          "dosis": "5-8 g/planta",
          "donde": "Junto al riego",
          "porque": "El potasio moviliza azúcares hacia el fruto en formación, mejorando tamaño y dulzor"
        },
        {
          "mes": "Dic-Ene",
          "fase": "Cosecha",
          "prod": "Calcio foliar",
          "dosis": "Foliar quincenal",
          "donde": "Foliar",
          "porque": "El calcio firma las paredes celulares del fruto: reduce Botrytis y prolonga la vida poscosecha"
        },
        {
          "mes": "Feb",
          "fase": "Postcosecha",
          "prod": "Compost ligero",
          "dosis": "1 kg/m²",
          "donde": "Superficial",
          "porque": "Repone reservas de la planta para la renovación o la próxima temporada"
        }
      ],
      "san": [
        {
          "nombre": "Botrytis (moho gris)",
          "sintoma": "Fruto con pelusa gris, se pudre en la planta",
          "epoca": "Floración-cosecha, clima húmedo",
          "org": "Ventilación, mulch, eliminar fruta afectada",
          "quim": "Iprodione",
          "fisiologia": "Se favorece con humedad y fruto en contacto con el suelo: usar mulch siempre"
        },
        {
          "nombre": "Araña roja",
          "sintoma": "Punteado amarillo en hojas, telaraña fina",
          "epoca": "Verano, clima seco-caluroso",
          "org": "Jabón potásico + azufre",
          "quim": "Abamectina",
          "fisiologia": "Prolifera con calor y sequedad ambiental; regar follaje ayuda a bajar población"
        },
        {
          "nombre": "Babosas y caracoles",
          "sintoma": "Fruto y hojas con mordeduras, rastro de baba",
          "epoca": "Otoño-invierno, clima húmedo",
          "org": "Trampas de cerveza, ceniza alrededor de la planta",
          "quim": "Metaldehído (cebos)",
          "fisiologia": "Activos de noche y con humedad; recolección manual nocturna es muy efectiva"
        }
      ],
      "poda": [
        {
          "tipo": "Deshije de estolones",
          "cuando": "Primavera-verano (continuo)",
          "que": "Cortar estolones no deseados, dejando solo los necesarios para renovar el cultivo",
          "herr": "Tijera fina",
          "porque": "Cada estolón consume azúcar que podría ir al fruto: dejarlos todos reduce el tamaño de la cosecha",
          "error": "Dejar todos los estolones y sacrificar el rendimiento de fruta"
        },
        {
          "tipo": "Limpieza foliar",
          "cuando": "Después de cada cosecha",
          "que": "Retirar hojas viejas, secas o enfermas y frutos residuales",
          "herr": "Tijera",
          "porque": "Reduce la humedad interna de la planta y la fuente de esporas de Botrytis",
          "error": "Dejar restos vegetales sobre el camellón"
        }
      ],
      "cal": [
        {
          "mes": "Enero",
          "etapa": "Cosecha",
          "riego": "Diario o día por medio · 1.5-2 L/planta",
          "nutr": "Calcio foliar (Foliar quincenal)",
          "san": "Sin problemas frecuentes este mes",
          "alerta": "Cosecha"
        },
        {
          "mes": "Febrero",
          "etapa": "Mantenimiento",
          "riego": "Riego de mantenimiento",
          "nutr": "Compost ligero (1 kg/m²)",
          "san": "Sin problemas frecuentes este mes",
          "alerta": "Mantenimiento"
        },
        {
          "mes": "Marzo",
          "etapa": "Plantación",
          "riego": "Diario los primeros 15 días · 1-2 L/planta",
          "nutr": "Compost + guano rojo (2-3 kg/m²)",
          "san": "Sin problemas frecuentes este mes",
          "alerta": "Plantación"
        },
        {
          "mes": "Abril",
          "etapa": "Plantación",
          "riego": "Diario los primeros 15 días · 1-2 L/planta",
          "nutr": "Compost + guano rojo (2-3 kg/m²)",
          "san": "Sin problemas frecuentes este mes",
          "alerta": "Plantación"
        },
        {
          "mes": "Mayo",
          "etapa": "Plantación",
          "riego": "Diario los primeros 15 días · 1-2 L/planta",
          "nutr": "Compost + guano rojo (2-3 kg/m²)",
          "san": "Sin problemas frecuentes este mes",
          "alerta": "Plantación"
        },
        {
          "mes": "Junio",
          "etapa": "Reposo relativo",
          "riego": "1-2 veces/semana · 0.5-1 L/planta",
          "nutr": "Sin fertilización programada este mes",
          "san": "Sin problemas frecuentes este mes",
          "alerta": "Reposo relativo"
        },
        {
          "mes": "Julio",
          "etapa": "Reposo relativo",
          "riego": "1-2 veces/semana · 0.5-1 L/planta",
          "nutr": "Sin fertilización programada este mes",
          "san": "Sin problemas frecuentes este mes",
          "alerta": "Reposo relativo"
        },
        {
          "mes": "Agosto",
          "etapa": "Mantenimiento",
          "riego": "Riego de mantenimiento",
          "nutr": "Sin fertilización programada este mes",
          "san": "Sin problemas frecuentes este mes",
          "alerta": "Mantenimiento"
        },
        {
          "mes": "Septiembre",
          "etapa": "Floración",
          "riego": "Cada 2-3 días · 1-2 L/planta",
          "nutr": "NPK bajo en N o té de compost (Foliar cada 15 días)",
          "san": "Sin problemas frecuentes este mes",
          "alerta": "Etapa crítica: Floración"
        },
        {
          "mes": "Octubre",
          "etapa": "Cuaja-Crecimiento",
          "riego": "Cada 2 días (diario en calor) · 1.5-2.5 L/planta",
          "nutr": "Nitrato de potasio (5-8 g/planta)",
          "san": "Sin problemas frecuentes este mes",
          "alerta": "Cuaja-Crecimiento"
        },
        {
          "mes": "Noviembre",
          "etapa": "Cuaja-Crecimiento",
          "riego": "Cada 2 días (diario en calor) · 1.5-2.5 L/planta",
          "nutr": "Nitrato de potasio (5-8 g/planta)",
          "san": "Sin problemas frecuentes este mes",
          "alerta": "Cuaja-Crecimiento"
        },
        {
          "mes": "Diciembre",
          "etapa": "Cosecha",
          "riego": "Diario o día por medio · 1.5-2 L/planta",
          "nutr": "Calcio foliar (Foliar quincenal)",
          "san": "Sin problemas frecuentes este mes",
          "alerta": "Cosecha"
        }
      ],
      "cos": {
        "Cuándo": "Oct-Ene según fecha de plantación y zona",
        "Cómo saber": "Color rojo uniforme en el 100% de la superficie, brillo natural, aroma dulce",
        "Técnica": "Cosechar con parte del cáliz (rabito verde), en la mañana fresca, sin apretar el fruto",
        "Postcosecha": "Refrigerar de inmediato a 0-2°C; se conserva solo 3-5 días fresca",
        "Rendimiento esperado": "300-600 g/planta por temporada"
      }
    },
    "fenologia": {
      "Norte": null,
      "Valparaíso-Aconcagua": {
        "brotacion": "Mar/Ago",
        "floracion": "Sep",
        "cuaja": "Oct",
        "cos_ini": "Nov",
        "cos_fin": "Ene",
        "notas": "Zona muy favorable, clima mediterráneo costero."
      },
      "Santiago-RM": {
        "brotacion": "Mar/Ago",
        "floracion": "Sep",
        "cuaja": "Oct",
        "cos_ini": "Nov",
        "cos_fin": "Ene",
        "notas": "Excelente producción en RM."
      },
      "Centro-Sur": {
        "brotacion": "Mar/Ago",
        "floracion": "Sep-Oct",
        "cuaja": "Oct-Nov",
        "cos_ini": "Nov",
        "cos_fin": "Feb",
        "notas": "Zona clásica productora (O'Higgins-Maule)."
      },
      "Transición": {
        "brotacion": "Mar/Ago",
        "floracion": "Oct",
        "cuaja": "Nov",
        "cos_ini": "Dic",
        "cos_fin": "Feb",
        "notas": "Buena adaptación en Ñuble-Biobío."
      },
      "Sur": {
        "brotacion": "Sep",
        "floracion": "Nov",
        "cuaja": "Dic",
        "cos_ini": "Ene",
        "cos_fin": "Mar",
        "notas": "Viable con protección. Base histórica de 'Frutillar'."
      }
    },
    "consejos": [
      "Renueva las plantas cada 2-3 años: el rendimiento cae notoriamente después de la 3.ª temporada.",
      "Mulch permanente (paja, film negro): la diferencia entre frutilla limpia y frutilla podrida.",
      "Riego por goteo, NUNCA aspersión sobre el follaje: reduce Botrytis drásticamente.",
      "Cosechar CADA 2-3 días: la cosecha frecuente estimula la formación de más flores.",
      "Deshija los estolones en plena temporada: si los dejas todos, el fruto sale chico.",
      "Funciona perfectamente en maceta colgante o jardinera: ideal para balcón."
    ]
  },
  "Granado": {
    "ficha": {
      "nc": "Punica granatum",
      "gr": "Otros",
      "desc": {
        "Requerimiento hídrico": "Bajo-Medio (buena tolerancia a sequía)",
        "Suelo": "Amplio rango, tolera suelos pobres y algo salinos",
        "pH del suelo": "6.0-7.5",
        "Exposición solar": "Sol pleno",
        "Época de plantación": "Jun-Ago (reposo)",
        "Distancia de plantación": "3-4 m",
        "Nivel de mantenimiento": "Bajo",
        "Tiempo hasta producción": "2-3 años",
        "Vida productiva": "30 – 50+ años",
        "Compatibilidad en patio": "Sí, excelente",
        "Compatibilidad en maceta": "Sí (maceta ≥40 L)",
        "Horas de frío necesarias": "100-200 horas bajo 7°C",
        "Temperatura mínima": "-10°C planta reposo (MUY resistente) / -3°C flor",
        "Temperatura máxima": "38°C",
        "Polinización": "Mayormente autofértil; polinizador mejora producción",
        "Variedades recomendadas": "Wonderful, Mollar, Acco, Herskovitz",
        "Tamaño adulto": "3 – 6 metros",
        "Zonas recomendadas": "",
        "Observaciones": "Riego regular en maduración evita el rajado del fruto."
      },
      "riego": [
        {
          "etapa": "Brotación",
          "meses": "Sep-Oct",
          "freq": "Cada 10-15 días",
          "vol": "20 L",
          "senal": "Hojas brotando",
          "tip": "Granado brota tarde (octubre). Tolera sequía mejor que la mayoría de frutales: adaptado a clima semiárido de Persia/Irán original"
        },
        {
          "etapa": "Floración",
          "meses": "Nov-Dic",
          "freq": "Cada 7-10 días",
          "vol": "30 L",
          "senal": "Flores rojas brillantes",
          "tip": "Flores hermafroditas (tienen órganos masculinos Y femeninos). Las flores 'perfectas' (con ovario grande) dan fruto; las 'imperfectas' (ovario chico) caen"
        },
        {
          "etapa": "Crecimiento",
          "meses": "Dic-Feb",
          "freq": "Cada 5-7 días",
          "vol": "40-50 L",
          "senal": "Granadas creciendo",
          "tip": "La cáscara (pericarpio) es rígida: NO se estira como la piel de una ciruela. Si se riega irregular (seco→mojado), los arilos (granos) crecen y REVIENTAN la cáscara = RAJADO"
        },
        {
          "etapa": "Maduración",
          "meses": "Mar-May",
          "freq": "Cada 7-10 días",
          "vol": "30-40 L",
          "senal": "Granadas coloreando",
          "tip": "RIEGO CONSTANTE SIN ALTIBAJOS. La razón fisiológica del rajado: los arilos absorben agua por ósmosis y se hinchan, pero la cáscara ya endureció y no cede"
        }
      ],
      "fert": [
        {
          "mes": "Ago",
          "fase": "Pre-brotación",
          "prod": "Compost",
          "dosis": "5 kg",
          "donde": "Bajo copa",
          "porque": "Granado necesita poco fertilizante. Como higuera: exceso N = crecimiento vegetativo, poca fruta"
        },
        {
          "mes": "Sep-Oct",
          "fase": "Brotación",
          "prod": "Sulfato amonio",
          "dosis": "150g",
          "donde": "Bajo copa",
          "porque": "Nitrógeno moderado para hojas"
        },
        {
          "mes": "Nov",
          "fase": "Floración",
          "prod": "Foliar P-K",
          "dosis": "10g/20L",
          "donde": "Pulverizar",
          "porque": "Fósforo para cuaja. Potasio para que los arilos se llenen de jugo dulce"
        },
        {
          "mes": "Dic-Ene",
          "fase": "Crecimiento",
          "prod": "Nitrato potasio",
          "dosis": "200g",
          "donde": "Bajo copa",
          "porque": "Potasio es el nutriente MÁS importante del granado: los arilos son básicamente bolsas de jugo llenas de azúcar+ácido+potasio"
        },
        {
          "mes": "Feb",
          "fase": "Llenado",
          "prod": "Sulpomag",
          "dosis": "150g",
          "donde": "Bajo copa",
          "porque": "Potasio para color rojo intenso (antocianinas). El granado concentra antocianinas con la maduración → rojo profundo"
        }
      ],
      "san": [
        {
          "nombre": "Rajado de frutos",
          "sintoma": "Granadas se parten en el árbol, exponen arilos",
          "epoca": "Maduración (Mar-May)",
          "org": "Riego CONSTANTE sin altibajos",
          "quim": "—",
          "fisiologia": "NO ES ENFERMEDAD: es FISIOLÓGICO. Los arilos absorben agua por ósmosis después de un período de sequía, se hinchan rápido, y la cáscara rígida se rompe. Prevención = riego PAREJO todo el tiempo"
        },
        {
          "nombre": "Barrenador del granado (Zeuzera pyrina)",
          "sintoma": "Gusano grande dentro de granada, excremento",
          "epoca": "Verano",
          "org": "Trampas feromona",
          "quim": "Spinosad",
          "fisiologia": "La polilla pone huevos en el cáliz (corona). La larva entra y come arilos. Recoger frutos caídos"
        },
        {
          "nombre": "Botrytis",
          "sintoma": "Moho gris en frutos",
          "epoca": "Otoño húmedo",
          "org": "Ventilación (poda)",
          "quim": "Iprodione",
          "fisiologia": "Hongo se instala en frutos húmedos. Espaciar ramas para que el aire circule"
        }
      ],
      "poda": [
        {
          "tipo": "Formación",
          "cuando": "Año 1-3",
          "que": "Multitronco (3-5 troncos) o arbolito eje central",
          "herr": "Tijera + serrucho",
          "porque": "Granado QUIERE ser arbusto: produce hijuelos (brotes) de la base constantemente. Si los deja, se vuelve matorral. Elegir 3-5 troncos y eliminar el resto",
          "error": "Sacar TODOS los hijuelos de la base cada invierno"
        },
        {
          "tipo": "Mantención",
          "cuando": "Jul-Ago",
          "que": "Sacar hijuelos, secas, cruzadas",
          "herr": "Tijera + serrucho",
          "porque": "Hijuelos consumen energía sin producir fruta (están en la sombra de la copa). El árbol 'divide' su energía entre copa productiva y hijuelos improductivos",
          "error": "Hijuelos NO producen: solo roban energía"
        }
      ],
      "cal": [
        {
          "mes": "Enero",
          "etapa": "Maduración / Cosecha",
          "riego": "Riego parejo cada 7-10 días",
          "nutr": "Ninguna",
          "san": "Mosca mediterránea, Chanchito",
          "alerta": "Riego PAREJO crucial para evitar rajado"
        },
        {
          "mes": "Febrero",
          "etapa": "Cosecha plena",
          "riego": "Cada 7-10 días",
          "nutr": "Sulfato de potasio",
          "san": "Mosca mediterránea",
          "alerta": "Cosechar en sonido hueco al golpear"
        },
        {
          "mes": "Marzo",
          "etapa": "Cosecha tardía / Post-cosecha",
          "riego": "Cada 14-20 días",
          "nutr": "Compost 10-15 kg",
          "san": "Revisión",
          "alerta": "Granadas tardan en árbol sin deteriorarse"
        },
        {
          "mes": "Abril",
          "etapa": "Post-cosecha / Inicio reposo",
          "riego": "Cada 14-20 días",
          "nutr": "Ninguna",
          "san": "Revisión",
          "alerta": "Inicio caída de hojas"
        },
        {
          "mes": "Mayo",
          "etapa": "Reposo",
          "riego": "Mínimo",
          "nutr": "Superfosfato",
          "san": "Aceite mineral",
          "alerta": "Muy tolerante al reposo seco"
        },
        {
          "mes": "Junio",
          "etapa": "Reposo pleno",
          "riego": "Solo si sequía",
          "nutr": "Ninguna",
          "san": "Inspección",
          "alerta": "Poda invernal"
        },
        {
          "mes": "Julio",
          "etapa": "Reposo / Pre-brotación",
          "riego": "Mínimo",
          "nutr": "Ninguna",
          "san": "Ninguna",
          "alerta": "Inicio de yemas en algunas variedades"
        },
        {
          "mes": "Agosto",
          "etapa": "Brotación",
          "riego": "Cada 10-14 días",
          "nutr": "Compost + Urea",
          "san": "Áfidos",
          "alerta": "Inicio del ciclo"
        },
        {
          "mes": "Septiembre",
          "etapa": "Brotación / Inicio floración",
          "riego": "Cada 10-14 días",
          "nutr": "NPK 10-20-10",
          "san": "Trips, Áfidos",
          "alerta": "Flores naranja-rojas muy llamativas"
        },
        {
          "mes": "Octubre",
          "etapa": "Floración / Cuaje",
          "riego": "Cada 7-10 días",
          "nutr": "Nitrato de calcio",
          "san": "Trips",
          "alerta": "Cuaje: múltiples flores pero poca granada cuaja"
        },
        {
          "mes": "Noviembre",
          "etapa": "Cuaje / Engrose temprano",
          "riego": "Cada 7-10 días",
          "nutr": "Nitrato de potasio",
          "san": "Chanchito",
          "alerta": "Raleo si hay exceso"
        },
        {
          "mes": "Diciembre",
          "etapa": "Engrose",
          "riego": "Cada 7-10 días",
          "nutr": "Nitrato de potasio",
          "san": "Mosca mediterránea",
          "alerta": "Granadas creciendo"
        }
      ],
      "cos": {
        "Cuándo": "Mar a May según variedad. Wonderful: abr-may",
        "Cómo saber": "Color rojo intenso, suena HUECO al golpear con nudillo, piel brillante y tersa. El sonido hueco indica que los arilos están llenos y el espacio interno es correcto",
        "Técnica": "Tijera, cortar con pedúnculo. NO tirar. Para sacar granos: cortar corona, hacer cortes superficiales, sumergir en agua y separar (los granos se hunden, la membrana flota)",
        "Postcosecha": "Mesa: 3-4 semanas (la granada entera dura MUCHO). Refri: 2-3 meses. Es de las frutas que más duran enteras",
        "Rendimiento esperado": "20-40 kg/árbol adulto"
      }
    },
    "fenologia": {
      "Norte": {
        "brotacion": "Ago-Sep",
        "floracion": "Oct-Nov",
        "cuaja": "Nov",
        "cos_ini": "Feb",
        "cos_fin": "Abr",
        "notas": "Excelente. Calor seco ideal. Wonderful: la mejor variedad."
      },
      "Valparaíso-Aconcagua": {
        "brotacion": "Sep",
        "floracion": "Nov",
        "cuaja": "Nov-Dic",
        "cos_ini": "Mar",
        "cos_fin": "May",
        "notas": "Viable. Riego constante para evitar rajado."
      },
      "Santiago-RM": {
        "brotacion": "Sep-Oct",
        "floracion": "Nov-Dic",
        "cuaja": "Dic",
        "cos_ini": "Mar",
        "cos_fin": "May",
        "notas": "Viable. Lago Rapel excelente. Riego PAREJO."
      },
      "Centro-Sur": {
        "brotacion": "Oct",
        "floracion": "Nov-Dic",
        "cuaja": "Dic",
        "cos_ini": "Abr",
        "cos_fin": "May",
        "notas": "Posible. Menos calor = maduración más lenta."
      },
      "Transición": {
        "brotacion": "Oct",
        "floracion": "Dic",
        "cuaja": "Dic-Ene",
        "cos_ini": "Abr",
        "cos_fin": "Jun",
        "notas": "Marginal. Falta calor. RIESGO rajado por lluvia."
      },
      "Sur": null
    },
    "consejos": [
      "RAJADO = RIEGO IRREGULAR. La regla N°1 del granado: regar PAREJO, nunca seco y después inundar.",
      "Wonderful: la variedad más plantada del mundo. Granos grandes, rojos, dulces.",
      "Las flores rojas son espectaculares: es ornamental Y productivo.",
      "Jugo de granada: altísimo en antocianinas (antioxidantes potentes).",
      "Quitar hijuelos de la base CADA INVIERNO: si no, se vuelve matorral improductivo."
    ]
  },
  "Higuera": {
    "ficha": {
      "nc": "Ficus carica",
      "gr": "Otros",
      "desc": {
        "Requerimiento hídrico": "Bajo-Medio (tolera sequía una vez establecida)",
        "Suelo": "Amplio rango, tolerante, buen drenaje",
        "pH del suelo": "6.0-7.5",
        "Exposición solar": "Sol pleno",
        "Época de plantación": "Jun-Ago (reposo) o todo el año en contenedor",
        "Distancia de plantación": "4-5 m",
        "Nivel de mantenimiento": "Muy bajo (uno de los frutales más fáciles y antiguos)",
        "Tiempo hasta producción": "2-3 años",
        "Vida productiva": "50 – 100+ años",
        "Compatibilidad en patio": "Sí, excelente",
        "Compatibilidad en maceta": "Sí (maceta ≥50 L, admite poda severa)",
        "Horas de frío necesarias": "100-300 horas bajo 7°C",
        "Temperatura mínima": "-10°C planta reposo (MUY resistente) / -3°C frutos",
        "Temperatura máxima": "38°C",
        "Polinización": "La mayoría son partenocárpicas (no necesitan polinización)",
        "Variedades recomendadas": "Negra de Calabria, Adriática, Brown Turkey, Kadota",
        "Tamaño adulto": "4 – 8 metros",
        "Zonas recomendadas": "",
        "Observaciones": "Doble cosecha en zona central (brevas + higos); ideal para principiantes."
      },
      "riego": [
        {
          "etapa": "Brotación",
          "meses": "Sep-Oct",
          "freq": "Cada 10-15 días",
          "vol": "20 L",
          "senal": "Hojas grandes saliendo",
          "tip": "Higuera es MUY eficiente con agua: hojas grandes captan luz pero pierden agua. Sin embargo, las raíces buscan agua profundo. Tolera sequía mejor que la mayoría"
        },
        {
          "etapa": "Crecimiento-cosecha",
          "meses": "Nov-Mar",
          "freq": "Cada 7-10 días",
          "vol": "30-40 L",
          "senal": "Higos formándose",
          "tip": "Los higos son en realidad FLORES INVERTIDAS: la fruta es un receptáculo que contiene cientos de flores diminutas adentro. El agua llena este receptáculo de jugo"
        },
        {
          "etapa": "Reposo",
          "meses": "Abr-Ago",
          "freq": "Solo si seco",
          "vol": "Mínimo",
          "senal": "Sin hojas",
          "tip": "Extremadamente resistente a sequía. Raíces pueden llegar a 3-5 metros de profundidad"
        }
      ],
      "fert": [
        {
          "mes": "Ago-Sep",
          "fase": "Pre-brotación",
          "prod": "Compost",
          "dosis": "5 kg",
          "donde": "Bajo copa",
          "porque": "POCO fertilizante. Si da mucho nitrógeno: muchas hojas enormes, pocos higos. La higuera interpreta N alto como 'condiciones de abundancia → crecer' en vez de 'reproducirse → frutar'"
        },
        {
          "mes": "Dic",
          "fase": "Crecimiento",
          "prod": "Nitrato potasio",
          "dosis": "150g",
          "donde": "Bajo copa",
          "porque": "Potasio para dulzor. Los higos maduros tienen hasta 40% de azúcar (uno de los frutos más dulces). El potasio facilita la acumulación de sacarosa"
        },
        {
          "mes": "NOTA",
          "fase": "—",
          "prod": "Higuera necesita POCO fertilizante",
          "dosis": "—",
          "donde": "—",
          "porque": "En suelos pobres y secos produce MEJOR fruta (más dulce, más concentrada). Es contra-intuitivo pero cierto: el estrés moderado mejora calidad"
        }
      ],
      "san": [
        {
          "nombre": "Mosca del higo (Silba adipata)",
          "sintoma": "Higos blandos con gusanitos, podridos",
          "epoca": "Maduración",
          "org": "Trampas vinagre + jabón",
          "quim": "Spinosad",
          "fisiologia": "La mosca pone huevos en el ostiolo (el 'ojito' en la punta del higo). La larva come la pulpa interna. Cosechar a tiempo: no dejar higos demasiado maduros"
        },
        {
          "nombre": "Cochinilla cerosa",
          "sintoma": "Costras blancas en ramas",
          "epoca": "Todo año",
          "org": "Aceite mineral invernal",
          "quim": "—",
          "fisiologia": "Similar a cochinilla de cítricos: aceite la ahoga"
        },
        {
          "nombre": "Roya (Cerotelium fici)",
          "sintoma": "Manchas naranjas/marrones en hojas, caen prematuro",
          "epoca": "Otoño",
          "org": "Caldo bordelés",
          "quim": "Mancozeb",
          "fisiologia": "El hongo produce pústulas naranjas bajo la hoja. Las esporas se dispersan con viento/lluvia. Recoger hojas caídas reduce inóculo"
        },
        {
          "nombre": "Avispas/abejas en higos",
          "sintoma": "Insectos en frutos maduros abiertos",
          "epoca": "Verano",
          "org": "Cosechar antes que se abran mucho",
          "quim": "—",
          "fisiologia": "NO es plaga: son atraídos por el altísimo contenido de azúcar del higo maduro. Cosechar cuando están blandos PERO antes de que el ostiolo se abra mucho"
        }
      ],
      "poda": [
        {
          "tipo": "Formación",
          "cuando": "Año 1-2",
          "que": "Multitronco (arbusto) o copa abierta baja. Dejar LIBRE",
          "herr": "Tijera + serrucho",
          "porque": "Higuera crece naturalmente como arbusto grande. No necesita formación estricta. Es el frutal más 'libre' que existe",
          "error": "Dejar crecer natural"
        },
        {
          "tipo": "Mantención",
          "cuando": "Jul",
          "que": "Sacar secas, cruzadas, centro denso",
          "herr": "Tijera + serrucho",
          "porque": "Tolera poda FUERTE: si se corta a ras del suelo, rebrota vigorosamente. Capacidad regenerativa extraordinaria. USAR GUANTES: el látex irrita la piel",
          "error": "Látex irrita piel: GUANTES siempre"
        },
        {
          "tipo": "Despunte",
          "cuando": "Nov",
          "que": "Pellizcar punta de ramas largas",
          "herr": "A mano (con guante)",
          "porque": "Despuntar envía una señal hormonal (auxina) a las yemas laterales para que produzcan higos en vez de seguir creciendo. Más despunte = más higos",
          "error": "No despuntar = ramas largas con pocos higos"
        }
      ],
      "cal": [
        {
          "mes": "Enero",
          "etapa": "Cosecha higos",
          "riego": "Cada 7-10 días",
          "nutr": "Sulfato de potasio",
          "san": "Mosca higo, Botrytis",
          "alerta": "Cosechar higos al diario: maduran rápido"
        },
        {
          "mes": "Febrero",
          "etapa": "Cosecha plena",
          "riego": "Cada 7-10 días",
          "nutr": "Ninguna",
          "san": "Mosca mediterránea, Botrytis",
          "alerta": "Recoger caídos a diario"
        },
        {
          "mes": "Marzo",
          "etapa": "Cosecha tardía / Post-cosecha",
          "riego": "Cada 14-20 días",
          "nutr": "Compost 15-20 kg",
          "san": "Ninguna",
          "alerta": "Aplicar compost postcosecha"
        },
        {
          "mes": "Abril",
          "etapa": "Post-cosecha / Inicio reposo",
          "riego": "Reducir",
          "nutr": "Ninguna",
          "san": "Revisión",
          "alerta": "Inicio caída de hojas"
        },
        {
          "mes": "Mayo",
          "etapa": "Reposo",
          "riego": "Mínimo",
          "nutr": "Superfosfato",
          "san": "Aceite mineral",
          "alerta": "Poda invernal si no llueve"
        },
        {
          "mes": "Junio",
          "etapa": "Reposo pleno",
          "riego": "Mínimo",
          "nutr": "Ninguna",
          "san": "Inspección cochinilla",
          "alerta": "Muy tolerante a la sequía"
        },
        {
          "mes": "Julio",
          "etapa": "Reposo / Pre-brotación",
          "riego": "Mínimo",
          "nutr": "Ninguna",
          "san": "Ninguna",
          "alerta": "Primeras señales de brotación en algunas zonas"
        },
        {
          "mes": "Agosto",
          "etapa": "Brotación / Inicio brevas",
          "riego": "Cada 10-14 días",
          "nutr": "Compost + Urea",
          "san": "Pulgón negro",
          "alerta": "Inicio del ciclo anual"
        },
        {
          "mes": "Septiembre",
          "etapa": "Brotación / Brevas tempranas",
          "riego": "Cada 10-14 días",
          "nutr": "NPK 15-15-15",
          "san": "Pulgón negro",
          "alerta": "Brevas en ramas del año anterior"
        },
        {
          "mes": "Octubre",
          "etapa": "Maduración brevas / Formación higos",
          "riego": "Cada 7-10 días",
          "nutr": "Nitrato de potasio",
          "san": "Mosca del higo",
          "alerta": "Cosechar brevas cuando cuello se dobla"
        },
        {
          "mes": "Noviembre",
          "etapa": "Engrose higos",
          "riego": "Cada 7-10 días",
          "nutr": "Nitrato de potasio",
          "san": "Mosca del higo",
          "alerta": "Raleo si hay exceso de higos"
        },
        {
          "mes": "Diciembre",
          "etapa": "Engrose / Pre-maduración",
          "riego": "Cada 7-10 días",
          "nutr": "Ninguna",
          "san": "Mosca del higo",
          "alerta": "Higos ganando tamaño"
        }
      ],
      "cos": {
        "Cuándo": "Dic-Ene (brevas/1ra cosecha) + Feb-Mar (higos/2da cosecha). En zona sur: solo feb-mar",
        "Cómo saber": "Higo blando al tacto, cuello doblado, gotita de miel en el ostiolo (punta), color oscuro según variedad. El ostiolo 'llora' cuando está listo",
        "Técnica": "Tomar y girar suave. USAR GUANTES: el látex blanco irrita la piel (contiene ficina, una enzima proteolítica que 'digiere' proteínas de la piel)",
        "Postcosecha": "Mesa: 2-3 días máximo (higo fresco es MUY perecible). Deshidratar al sol: duran meses. Refri: 5-7 días. Congelar: 6 meses",
        "Rendimiento esperado": "20-60 kg/árbol adulto"
      }
    },
    "fenologia": {
      "Norte": {
        "brotacion": "Ago",
        "floracion": "Sep-Oct",
        "cuaja": "Oct",
        "cos_ini": "Dic",
        "cos_fin": "Mar",
        "notas": "Hasta 2 cosechas posibles. Calor seco ideal."
      },
      "Valparaíso-Aconcagua": {
        "brotacion": "Sep",
        "floracion": "Oct",
        "cuaja": "Nov",
        "cos_ini": "Dic",
        "cos_fin": "Mar",
        "notas": "Brevas dic-ene (1ra cosecha), higos feb-mar (2da)."
      },
      "Santiago-RM": {
        "brotacion": "Sep",
        "floracion": "Oct",
        "cuaja": "Nov",
        "cos_ini": "Dic",
        "cos_fin": "Mar",
        "notas": "Brevas + higos. Dos cosechas. Usar guantes con látex."
      },
      "Centro-Sur": {
        "brotacion": "Sep-Oct",
        "floracion": "Oct-Nov",
        "cuaja": "Nov",
        "cos_ini": "Ene",
        "cos_fin": "Mar",
        "notas": "1-2 cosechas según variedad. Brown Turkey, Kadota."
      },
      "Transición": {
        "brotacion": "Oct",
        "floracion": "Nov",
        "cuaja": "Nov-Dic",
        "cos_ini": "Feb",
        "cos_fin": "Mar",
        "notas": "Solo 1 cosecha (higos). Sin higos brevas en esta zona."
      },
      "Sur": {
        "brotacion": "Oct",
        "floracion": "Nov",
        "cuaja": "Dic",
        "cos_ini": "Feb",
        "cos_fin": "Mar",
        "notas": "Marginal. Falta calor para madurar bien. RIESGO."
      }
    },
    "consejos": [
      "Probablemente el frutal MÁS FÁCIL del mundo: crece en suelos pésimos, poca agua, abandono.",
      "Produce en 1-2 años: gratificación rápida.",
      "El higo fresco NO dura: comerlo rápido, deshidratar al sol o congelar. No es como manzana.",
      "El látex IRRITA la piel: use guantes al cosechar y podar.",
      "Brown Turkey y Kadota dan DOS cosechas: brevas (diciembre) e higos (febrero-marzo)."
    ]
  },
  "Kiwi": {
    "ficha": {
      "nc": "Actinidia deliciosa",
      "gr": "Trepadora",
      "desc": {
        "Requerimiento hídrico": "Alto, goteo permanente",
        "Suelo": "Franco-arenoso profundo, muy sensible a mal drenaje, salinidad y cal activa",
        "pH del suelo": "6.0-6.5",
        "Exposición solar": "Sol pleno, protegido del viento",
        "Época de plantación": "Ago-Sep (reposo, antes de brotación)",
        "Distancia de plantación": "4-5 m (requiere parronal o pérgola resistente)",
        "Nivel de mantenimiento": "Alto (estructura fuerte, poda severa anual, requiere planta macho + hembra)",
        "Tiempo hasta producción": "3-4 años",
        "Compatibilidad en patio": "Sí, si hay espacio y pérgola/parrón",
        "Compatibilidad en maceta": "No recomendado (raíz extensa, requiere plantación en suelo)",
        "Horas de frío necesarias": "600-900 (cv. Hayward hasta 950-1150 según fuentes) h bajo 7°C",
        "Temperatura mínima": "-10°C planta en reposo / -2°C brotes (MUY sensible a helada tardía de primavera)",
        "Temperatura máxima": "32°C (con riego constante)",
        "Zonas recomendadas": "",
        "Observaciones": "Se necesita 1 planta macho cada 5-8 hembras (o injerto mixto) para polinización."
      },
      "riego": [
        {
          "etapa": "Reposo",
          "meses": "Jun-Ago",
          "freq": "Solo si suelo seco",
          "vol": "15-20 L cada 15 días",
          "senal": "Sin hojas",
          "tip": "Raíz superficial y carnosa: se deshidrata más rápido que la de un frutal de raíz profunda"
        },
        {
          "etapa": "Brotación",
          "meses": "Sep",
          "freq": "Cada 5-7 días",
          "vol": "25-30 L",
          "senal": "Brotes verdes largos",
          "tip": "El kiwi tiene hojas grandes de alta transpiración: exige agua constante desde el primer brote"
        },
        {
          "etapa": "Floración",
          "meses": "Oct-Nov",
          "freq": "Cada 4-5 días",
          "vol": "30-35 L",
          "senal": "Flores blancas cremosas",
          "tip": "Flor muy sensible a estrés hídrico y a heladas tardías simultáneamente: la etapa más delicada del cultivo"
        },
        {
          "etapa": "Crecimiento del fruto",
          "meses": "Dic-Feb",
          "freq": "Cada 3-4 días",
          "vol": "35-40 L",
          "senal": "Frutos vellosos creciendo",
          "tip": "El fruto crece rápido en verano: el déficit hídrico en esta etapa reduce directamente el calibre final"
        },
        {
          "etapa": "Maduración-cosecha",
          "meses": "Mar-May",
          "freq": "Cada 5-7 días",
          "vol": "20-25 L",
          "senal": "Piel parda, pulpa verde firme",
          "tip": "Se cosecha con firmeza (madura fuera de la planta): reducir riego mejora concentración de azúcares"
        }
      ],
      "fert": [
        {
          "mes": "Ago",
          "fase": "Pre-brotación",
          "prod": "Compost + guano",
          "dosis": "5-6 kg/planta",
          "donde": "Bajo el parrón, en banda",
          "porque": "El kiwi es de crecimiento vigoroso: necesita reservas abundantes disponibles antes de brotar"
        },
        {
          "mes": "Sep-Oct",
          "fase": "Brotación-floración",
          "prod": "Nitrato de amonio",
          "dosis": "150-200 g/planta",
          "donde": "Bajo copa, regar después",
          "porque": "Sostiene el desarrollo foliar masivo característico de la especie"
        },
        {
          "mes": "Nov-Dic",
          "fase": "Cuaja-crecimiento",
          "prod": "Nitrato de potasio",
          "dosis": "150 g/planta",
          "donde": "Junto al riego",
          "porque": "El potasio es clave para el llenado del fruto, que es de los más grandes del catálogo de bayas"
        },
        {
          "mes": "Ene-Feb",
          "fase": "Llenado",
          "prod": "Calcio foliar",
          "dosis": "Foliar mensual",
          "donde": "Foliar",
          "porque": "El calcio mejora la firmeza y la vida poscosecha del fruto, que se guarda por meses"
        },
        {
          "mes": "Mar",
          "fase": "Postcosecha",
          "prod": "Compost + fosfato",
          "dosis": "5 kg + 200g",
          "donde": "Bajo copa",
          "porque": "Estimula raíces nuevas para acumular reservas de cara al próximo ciclo"
        }
      ],
      "san": [
        {
          "nombre": "Psa (cancro bacteriano)",
          "sintoma": "Manchas angulares en hojas, exudado rojizo en tronco/ramas, muerte de brotes",
          "epoca": "Todo el año, más severo en clima húmedo-frío",
          "org": "Poda de partes afectadas y quema, cobre preventivo",
          "quim": "Estreptomicina (uso restringido, consultar norma vigente)",
          "fisiologia": "Bacteria cuarentenaria grave; comprar plantas certificadas libres de Psa es la mejor prevención"
        },
        {
          "nombre": "Chanchito blanco",
          "sintoma": "Colonias algodonosas en ramas y frutos",
          "epoca": "Primavera-verano",
          "org": "Aceite mineral, jabón potásico",
          "quim": "Clorpirifós (uso restringido)",
          "fisiologia": "Prolifera en zonas de baja ventilación de la planta"
        },
        {
          "nombre": "Botrytis",
          "sintoma": "Pudrición del fruto en poscosecha",
          "epoca": "Poscosecha, almacenaje húmedo",
          "org": "Buena ventilación en guarda, cosecha en seco",
          "quim": "Iprodione",
          "fisiologia": "Se desarrolla en frío si hay humedad residual en el fruto"
        }
      ],
      "poda": [
        {
          "tipo": "Formación (años 1-3)",
          "cuando": "Jun-Jul",
          "que": "Conducir un tronco líder hasta la estructura y formar 2 brazos principales sobre el alambre",
          "herr": "Tijera + serrucho",
          "porque": "El kiwi necesita una estructura sólida (parrón/pérgola) para sostener su enorme vigor vegetativo",
          "error": "Dejar crecer sin conducción: se vuelve una maraña improductiva"
        },
        {
          "tipo": "Poda de invierno",
          "cuando": "Jun-Jul",
          "que": "Cortar madera que fructificó, dejando varas de reemplazo cada 25-30 cm",
          "herr": "Tijera + serrucho",
          "porque": "Fructifica en madera del año anterior: sin renovación anual la producción cae fuertemente",
          "error": "Podar muy poco: exceso de madera vieja improductiva"
        },
        {
          "tipo": "Poda verde",
          "cuando": "Dic-Ene",
          "que": "Despuntar brotes vigorosos que tapan la fruta y quitar exceso de guías",
          "herr": "A mano",
          "porque": "Mejora entrada de luz al fruto, aumentando calidad y coloración de la pulpa",
          "error": "Copa muy densa favorece Botrytis y Psa"
        }
      ],
      "cal": [
        {
          "mes": "Enero",
          "etapa": "Crecimiento del fruto",
          "riego": "Cada 3-4 días · 35-40 L",
          "nutr": "Calcio foliar (Foliar mensual)",
          "san": "Vigilar: Psa (cancro bacteriano)",
          "alerta": "Vigilar Psa (cancro bacteriano)"
        },
        {
          "mes": "Febrero",
          "etapa": "Crecimiento del fruto",
          "riego": "Cada 3-4 días · 35-40 L",
          "nutr": "Calcio foliar (Foliar mensual)",
          "san": "Vigilar: Psa (cancro bacteriano)",
          "alerta": "Vigilar Psa (cancro bacteriano)"
        },
        {
          "mes": "Marzo",
          "etapa": "Maduración-cosecha",
          "riego": "Cada 5-7 días · 20-25 L",
          "nutr": "Compost + fosfato (5 kg + 200g)",
          "san": "Vigilar: Psa (cancro bacteriano)",
          "alerta": "Vigilar Psa (cancro bacteriano)"
        },
        {
          "mes": "Abril",
          "etapa": "Maduración-cosecha",
          "riego": "Cada 5-7 días · 20-25 L",
          "nutr": "Sin fertilización programada este mes",
          "san": "Vigilar: Psa (cancro bacteriano)",
          "alerta": "Vigilar Psa (cancro bacteriano)"
        },
        {
          "mes": "Mayo",
          "etapa": "Maduración-cosecha",
          "riego": "Cada 5-7 días · 20-25 L",
          "nutr": "Sin fertilización programada este mes",
          "san": "Vigilar: Psa (cancro bacteriano)",
          "alerta": "Vigilar Psa (cancro bacteriano)"
        },
        {
          "mes": "Junio",
          "etapa": "Reposo",
          "riego": "Solo si suelo seco · 15-20 L cada 15 días",
          "nutr": "Sin fertilización programada este mes",
          "san": "Vigilar: Psa (cancro bacteriano)",
          "alerta": "Vigilar Psa (cancro bacteriano)"
        },
        {
          "mes": "Julio",
          "etapa": "Reposo",
          "riego": "Solo si suelo seco · 15-20 L cada 15 días",
          "nutr": "Sin fertilización programada este mes",
          "san": "Vigilar: Psa (cancro bacteriano)",
          "alerta": "Vigilar Psa (cancro bacteriano)"
        },
        {
          "mes": "Agosto",
          "etapa": "Reposo",
          "riego": "Solo si suelo seco · 15-20 L cada 15 días",
          "nutr": "Compost + guano (5-6 kg/planta)",
          "san": "Vigilar: Psa (cancro bacteriano)",
          "alerta": "Vigilar Psa (cancro bacteriano)"
        },
        {
          "mes": "Septiembre",
          "etapa": "Brotación",
          "riego": "Cada 5-7 días · 25-30 L",
          "nutr": "Nitrato de amonio (150-200 g/planta)",
          "san": "Vigilar: Psa (cancro bacteriano)",
          "alerta": "Vigilar Psa (cancro bacteriano)"
        },
        {
          "mes": "Octubre",
          "etapa": "Floración",
          "riego": "Cada 4-5 días · 30-35 L",
          "nutr": "Nitrato de amonio (150-200 g/planta)",
          "san": "Vigilar: Psa (cancro bacteriano)",
          "alerta": "Vigilar Psa (cancro bacteriano)"
        },
        {
          "mes": "Noviembre",
          "etapa": "Floración",
          "riego": "Cada 4-5 días · 30-35 L",
          "nutr": "Nitrato de potasio (150 g/planta)",
          "san": "Vigilar: Psa (cancro bacteriano)",
          "alerta": "Vigilar Psa (cancro bacteriano)"
        },
        {
          "mes": "Diciembre",
          "etapa": "Crecimiento del fruto",
          "riego": "Cada 3-4 días · 35-40 L",
          "nutr": "Nitrato de potasio (150 g/planta)",
          "san": "Vigilar: Psa (cancro bacteriano)",
          "alerta": "Vigilar Psa (cancro bacteriano)"
        }
      ],
      "cos": {
        "Cuándo": "Abr-May",
        "Cómo saber": "Piel parda uniforme, semillas negras, grados Brix ≥6.5 (medidor de azúcar)",
        "Técnica": "Cortar con tijera dejando un trozo de pedúnculo; se cosecha firme, NO maduro",
        "Postcosecha": "Madura fuera de la planta; en frío (0°C) se conserva varios meses",
        "Rendimiento esperado": "40-80 kg/planta adulta"
      }
    },
    "fenologia": {
      "Norte": null,
      "Valparaíso-Aconcagua": {
        "brotacion": "Sep",
        "floracion": "Oct-Nov",
        "cuaja": "Nov",
        "cos_ini": "Abr",
        "cos_fin": "May",
        "notas": "RIESGO: viable solo en sectores de interior frescos."
      },
      "Santiago-RM": {
        "brotacion": "Sep",
        "floracion": "Oct",
        "cuaja": "Nov",
        "cos_ini": "Abr",
        "cos_fin": "May",
        "notas": "RIESGO en RM; mejor en sectores no muy calurosos."
      },
      "Centro-Sur": {
        "brotacion": "Ago-Sep",
        "floracion": "Oct",
        "cuaja": "Nov",
        "cos_ini": "Abr",
        "cos_fin": "May",
        "notas": "Zona muy favorable: Maule y Biobío, polo productivo nacional."
      },
      "Transición": {
        "brotacion": "Ago-Sep",
        "floracion": "Oct",
        "cuaja": "Nov",
        "cos_ini": "Abr",
        "cos_fin": "May",
        "notas": "Excelente adaptación en Ñuble-Biobío."
      },
      "Sur": {
        "brotacion": "Sep",
        "floracion": "Oct-Nov",
        "cuaja": "Nov",
        "cos_ini": "Abr",
        "cos_fin": "Jun",
        "notas": "RIESGO: exceso de humedad favorece Psa y Botrytis."
      }
    },
    "consejos": [
      "NECESITA planta macho: 1 macho por 6-8 hembras. Sin macho no hay fruto. La planta más olvidada.",
      "Hayward: variedad femenina estándar. Matua o Tomuri: masculinas que la acompañan.",
      "Chile es el 3.° exportador mundial: Talca y Curicó concentran el grueso de la producción.",
      "Psa (Pseudomonas): la enfermedad más destructiva del kiwi. Sin síntoma claro al inicio: vigilar.",
      "Cosechar firme en abril y dejar madurar en casa con una manzana (etileno acelera maduración).",
      "La poda de invierno es INTENSA: hasta 70% de la madera se elimina. No tengas miedo."
    ]
  },
  "Limonero": {
    "ficha": {
      "nc": "Citrus × limon",
      "gr": "Cítrico",
      "desc": {
        "Requerimiento hídrico": "Medio-Alto, constante todo el año (perennifolio)",
        "Suelo": "Franco, muy buen drenaje (sensible a asfixia y Phytophthora)",
        "pH del suelo": "6.0-7.0",
        "Exposición solar": "Sol pleno, protegido de heladas y viento",
        "Época de plantación": "Primavera (sep-nov) u otoño (mar-abr)",
        "Distancia de plantación": "3-4 m",
        "Nivel de mantenimiento": "Bajo (muy productivo y agradecido)",
        "Tiempo hasta producción": "2-3 años",
        "Vida productiva": "20 – 30 años",
        "Compatibilidad en patio": "Sí, excelente",
        "Compatibilidad en maceta": "Sí, muy bueno (maceta ≥50 L)",
        "Horas de frío necesarias": "No requiere / no aplica (especie subtropical o sin receso invernal)",
        "Temperatura mínima": "-3°C planta (daño tejido) / -1°C fruto",
        "Temperatura máxima": "38°C (con riego adecuado)",
        "Polinización": "Autofértil; florece múltiples veces al año",
        "Variedades recomendadas": "Eureka (más común), Lisbon, Fino, Primofiori",
        "Tamaño adulto": "3 – 5 metros",
        "Zonas recomendadas": "",
        "Observaciones": "No apto en zonas con heladas fuertes (interior VI-IX región); sí en costa y RM protegida."
      },
      "riego": [
        {
          "etapa": "Primavera",
          "meses": "Sep-Nov",
          "freq": "Cada 7-10 días",
          "vol": "30-40 L",
          "senal": "Hojas brillantes",
          "tip": "Los cítricos son SIEMPREVERDES: sus hojas son la 'fábrica' permanente. Nunca 'descansan' del todo. El agua es necesaria todo el año para mantener hojas activas"
        },
        {
          "etapa": "Verano",
          "meses": "Dic-Feb",
          "freq": "Cada 4-7 días",
          "vol": "50-70 L",
          "senal": "Hojas firmes",
          "tip": "El verano es CRÍTICO porque el fruto está creciendo Y las hojas transpiran más (pierden agua por calor). Déficit = caída masiva de frutos (el árbol sacrifica fruta para sobrevivir)"
        },
        {
          "etapa": "Otoño",
          "meses": "Mar-May",
          "freq": "Cada 10 días",
          "vol": "30-40 L",
          "senal": "Brillantes",
          "tip": "Los frutos están madurando. Reducir gradual pero NUNCA cortar riego: el limón se deshidrata y pierde jugo"
        },
        {
          "etapa": "Invierno",
          "meses": "Jun-Ago",
          "freq": "Cada 15 días si seco",
          "vol": "20-30 L",
          "senal": "Sin caída hojas",
          "tip": "Los cítricos NO botan hojas: siguen fotosintizando todo el invierno (más lento). Si las hojas caen = PROBLEMA (estrés, enfermedad o helada)"
        }
      ],
      "fert": [
        {
          "mes": "Sep",
          "fase": "Despertar",
          "prod": "Sulfato amonio + compost",
          "dosis": "150g + 5 kg",
          "donde": "Bajo copa",
          "porque": "Los cítricos necesitan MUCHO nitrógeno: producen hojas todo el año. El nitrógeno se incorpora a aminoácidos que forman proteínas (enzimas de fotosíntesis)"
        },
        {
          "mes": "Oct-Nov",
          "fase": "Crecimiento-floración",
          "prod": "Sulfato amonio + foliar P-K",
          "dosis": "150g + 10g PK/20L",
          "donde": "Bajo copa + foliar",
          "porque": "El fósforo activa la formación de flores. El potasio regula el balance hídrico de pétalos y ovario para que la cuaja sea efectiva"
        },
        {
          "mes": "Dic-Ene",
          "fase": "Crecimiento fruto",
          "prod": "Nitrato potasio",
          "dosis": "200g",
          "donde": "Bajo copa",
          "porque": "El limón es 90% agua + ácido cítrico + azúcares. El potasio es la 'bomba osmótica' que introduce agua al fruto. Más potasio = más jugo"
        },
        {
          "mes": "Feb",
          "fase": "Mantenimiento",
          "prod": "Foliar quelato hierro",
          "dosis": "5g/20L",
          "donde": "Pulverizar",
          "porque": "Los cítricos son MUY sensibles a clorosis férrica (hojas amarillas con venas verdes). El hierro es esencial para la clorofila. Suelos calcáreos bloquean hierro"
        },
        {
          "mes": "Mar-Abr",
          "fase": "Maduración",
          "prod": "Sulpomag",
          "dosis": "150g",
          "donde": "Bajo copa",
          "porque": "Magnesio es el átomo central de la molécula de clorofila. Sin Mg, la hoja literalmente no puede ser verde ni hacer fotosíntesis"
        }
      ],
      "san": [
        {
          "nombre": "Cochinilla (Saissetia, Coccus)",
          "sintoma": "Costras café/blancas en hojas y ramas",
          "epoca": "Todo año",
          "org": "Aceite mineral 2% mensual",
          "quim": "Buprofezin",
          "fisiologia": "Bol. INIA 282: cochinilla succiona savia del floema. La cubierta cerosa la protege de insecticidas comunes. El aceite mineral la AHOGA: tapa los poros por donde respira (espiráculos)"
        },
        {
          "nombre": "Pulgón",
          "sintoma": "Brotes nuevos enrollados",
          "epoca": "Primavera-verano",
          "org": "Jabón potásico + ajo",
          "quim": "Imidacloprid",
          "fisiologia": "Ataca solo brotes NUEVOS (tiernos). Succiona savia y transmite virus (tristeza). Las mariquitas se comen hasta 50 pulgones/día"
        },
        {
          "nombre": "Minador de hojas (Phyllocnistis citrella)",
          "sintoma": "Galerías plateadas serpentinas en hojas nuevas",
          "epoca": "Primavera-verano",
          "org": "Aceite neem",
          "quim": "Abamectina",
          "fisiologia": "La larva 'mina' ENTRE las capas de la hoja, comiendo el tejido interno. Solo daña brotes nuevos; un árbol adulto lo tolera bien. Más preocupante en viveros"
        },
        {
          "nombre": "Phytophthora (gomosis)",
          "sintoma": "Goma en base tronco, hojas amarillas",
          "epoca": "Suelos húmedos",
          "org": "Mejorar drenaje, NO regar tronco",
          "quim": "Fosetil-Al",
          "fisiologia": "El hongo pudre la corteza del cuello (base del tronco). Produce goma como defensa. NUNCA el agua de riego debe mojar el tronco directamente. Riego por goteo lejos del tronco"
        },
        {
          "nombre": "Clorosis férrica",
          "sintoma": "Hojas amarillas con venas verdes",
          "epoca": "Suelos calcáreos pH>7",
          "org": "Sulfato ferroso 30g/planta al suelo",
          "quim": "Quelato EDDHA",
          "fisiologia": "NO es enfermedad: es nutricional. El hierro está en el suelo pero el pH alto lo convierte en forma insoluble (como si estuviera en una caja fuerte que la raíz no puede abrir)"
        }
      ],
      "poda": [
        {
          "tipo": "Formación",
          "cuando": "Año 1-3 (primavera)",
          "que": "Copa redondeada natural. Eliminar mellizos (dos brotes del mismo punto)",
          "herr": "Tijera",
          "porque": "Los cítricos se forman naturalmente en copa redonda. Solo hay que guiar eliminando ramas mal ubicadas. La forma redonda maximiza la captación de luz en todas direcciones",
          "error": "Cítrico tolera mucha forma, no necesita poda drástica"
        },
        {
          "tipo": "Limpieza",
          "cuando": "Sep o Mar",
          "que": "Sacar secas, chupones interiores, ramas bajas que toquen suelo",
          "herr": "Tijera + serrucho",
          "porque": "Ramas que tocan suelo permiten entrada de hormigas que 'cultivan' cochinilla. Eliminarlas corta esa vía de acceso",
          "error": "Cítrico NO necesita poda fuerte. Podar poco"
        }
      ],
      "cal": [
        {
          "mes": "Enero",
          "etapa": "Cosecha / Engrose frutos tardíos",
          "riego": "Cada 10-14 días",
          "nutr": "Ninguna",
          "san": "Chanchito, Cochinilla",
          "alerta": "Cosecha principal en zonas frías"
        },
        {
          "mes": "Febrero",
          "etapa": "Maduración / Cosecha",
          "riego": "Cada 7-10 días",
          "nutr": "Sulfato de potasio",
          "san": "Mosca del mediterráneo",
          "alerta": "Inicio cosecha principal"
        },
        {
          "mes": "Marzo",
          "etapa": "Cosecha plena",
          "riego": "Cada 7-10 días",
          "nutr": "Ninguna",
          "san": "Mosca del mediterráneo",
          "alerta": "Mayor calidad de jugo en este mes"
        },
        {
          "mes": "Abril",
          "etapa": "Cosecha tardía / Post-cosecha",
          "riego": "Cada 7-10 días",
          "nutr": "Urea 100-150 g",
          "san": "Chanchito",
          "alerta": "Urea para nueva brotación"
        },
        {
          "mes": "Mayo",
          "etapa": "Nueva brotación (primaveral tardía)",
          "riego": "Cada 7 días",
          "nutr": "NPK 15-15-15",
          "san": "Minador de hoja",
          "alerta": "Proteger brotes del minador"
        },
        {
          "mes": "Junio",
          "etapa": "Crecimiento vegetativo / Estrés leve",
          "riego": "Reducir levemente",
          "nutr": "Quelato de hierro si clorosis",
          "san": "Cochinilla",
          "alerta": "Estrés leve puede inducir floración"
        },
        {
          "mes": "Julio",
          "etapa": "Floración estival / Inicio engrose",
          "riego": "Cada 5-7 días",
          "nutr": "NPK 15-15-15",
          "san": "Minador, Trips",
          "alerta": "Nueva floración: comienzo del ciclo estival"
        },
        {
          "mes": "Agosto",
          "etapa": "Floración / Cuaje estival",
          "riego": "Cada 5-7 días",
          "nutr": "Nitrato de potasio",
          "san": "Minador, Trips",
          "alerta": "Humedad pareja para cuaje"
        },
        {
          "mes": "Septiembre",
          "etapa": "Cuaje / Engrose frutos estivales",
          "riego": "Cada 7 días",
          "nutr": "Nitrato de calcio",
          "san": "Minador, Chanchito",
          "alerta": "Inicio de brotación otoñal"
        },
        {
          "mes": "Octubre",
          "etapa": "Engrose",
          "riego": "Cada 7-10 días",
          "nutr": "Nitrato de potasio",
          "san": "Chanchito, Cochinilla",
          "alerta": "Frutos creciendo"
        },
        {
          "mes": "Noviembre",
          "etapa": "Engrose / Inicio maduración",
          "riego": "Cada 10-14 días",
          "nutr": "Ninguna",
          "san": "Chanchito, Trips",
          "alerta": "Inicio de amarillamiento"
        },
        {
          "mes": "Diciembre",
          "etapa": "Maduración temprana",
          "riego": "Cada 10-14 días",
          "nutr": "Nitrato de potasio",
          "san": "Mosca mediterránea",
          "alerta": "Primeros limones maduros"
        }
      ],
      "cos": {
        "Cuándo": "Mar a Sep (limonero produce casi todo el año, concentrado otoño-invierno)",
        "Cómo saber": "Color amarillo completo, brillante. Suelta al girar. Ojo: limones pueden quedarse verdes si hace calor (es normal en norte, el color NO indica madurez en cítricos calurosos)",
        "Técnica": "Tijera (cortar pedúnculo) o girar con mano. NO arrancar tirando: daña la rama y deja herida donde entra hongo",
        "Postcosecha": "Mesa: 2-3 semanas. Refri: 1-2 meses. NO lavar con agua caliente (daña la cáscara). La cáscara contiene aceites esenciales que protegen naturalmente",
        "Rendimiento esperado": "100-400 kg/árbol adulto (limonero es MUY generoso)"
      }
    },
    "fenologia": {
      "Norte": {
        "brotacion": "Todo año",
        "floracion": "Sep-Nov",
        "cuaja": "Nov-Dic",
        "cos_ini": "Mar",
        "cos_fin": "Sep",
        "notas": "Excelente. Produce casi todo el año. Riego obligatorio."
      },
      "Valparaíso-Aconcagua": {
        "brotacion": "Todo año",
        "floracion": "Sep-Nov",
        "cuaja": "Nov-Dic",
        "cos_ini": "Abr",
        "cos_fin": "Sep",
        "notas": "Quillota zona cítrica principal. 316 ha (CIREN)."
      },
      "Santiago-RM": {
        "brotacion": "Todo año",
        "floracion": "Sep-Nov",
        "cuaja": "Nov-Dic",
        "cos_ini": "Abr",
        "cos_fin": "Sep",
        "notas": "Microclimas protegidos. Meyer: tolera -4°C."
      },
      "Centro-Sur": {
        "brotacion": "Todo año",
        "floracion": "Oct-Nov",
        "cuaja": "Nov-Dic",
        "cos_ini": "May",
        "cos_fin": "Sep",
        "notas": "Solo Lago Rapel y microclimas protegidos."
      },
      "Transición": null,
      "Sur": null
    },
    "consejos": [
      "Limonero perfecto para principiantes: produce mucho, durante años. NO en zonas con heladas fuertes (-3°C lo mata).",
      "Cochinilla = enemigo principal: aceite mineral mensual. El aceite ahoga a la cochinilla tapando sus poros (Bol. INIA 282).",
      "Hojas amarillas con venas verdes (clorosis): no es falta de hierro, es pH alto. Aplicar quelato EDDHA.",
      "NUNCA regar el tronco: Phytophthora (gomosis) entra por la corteza húmeda. Goteo a 30 cm del tronco.",
      "Variedad Meyer: semi-dulce, tolera -4°C, ideal para zona central protegida.",
      "Si bota hojas = ALERTA: algo está muy mal (raíz, frío, sequía extrema)."
    ]
  },
  "Lúcuma": {
    "ficha": {
      "nc": "Pouteria lucuma",
      "gr": "Subtropical",
      "desc": {
        "Requerimiento hídrico": "Medio (tolera sequía moderada una vez establecida)",
        "Suelo": "Franco a franco-arcilloso, profundo, buen drenaje",
        "pH del suelo": "5.8-8.8 (amplio, tolera algo de salinidad)",
        "Exposición solar": "Sol pleno",
        "Época de plantación": "Primavera",
        "Distancia de plantación": "6-8 m (árbol grande)",
        "Nivel de mantenimiento": "Bajo-Medio una vez establecida",
        "Tiempo hasta producción": "4-6 años desde semilla; 3-4 injertada",
        "Compatibilidad en patio": "Limitado (árbol grande, solo zonas sin heladas)",
        "Compatibilidad en maceta": "No",
        "Horas de frío necesarias": "No requiere / no aplica (especie subtropical o sin receso invernal)",
        "Temperatura mínima": "-2°C daño / -5°C muerte de tejido",
        "Temperatura máxima": "30°C (óptimo 18-25°C)",
        "Zonas recomendadas": "",
        "Observaciones": "Fruto emblemático andino; en Chile se concentra en la franja costera de Coquimbo-Valparaíso."
      },
      "riego": [
        {
          "etapa": "Brotación-floración",
          "meses": "Sep-Nov",
          "freq": "Cada 7-10 días",
          "vol": "30-35 L",
          "senal": "Brotes nuevos y flores pequeñas",
          "tip": "Etapa de mayor actividad metabólica: requiere riego más frecuente que el resto del año"
        },
        {
          "etapa": "Crecimiento del fruto",
          "meses": "Dic-Feb",
          "freq": "Cada 10-12 días",
          "vol": "30 L",
          "senal": "Fruto verde-oliva creciendo",
          "tip": "Tolera sequía moderada, pero el fruto crece mejor y más grande con riego regular"
        },
        {
          "etapa": "Maduración",
          "meses": "Mar-May",
          "freq": "Cada 12-15 días",
          "vol": "20-25 L",
          "senal": "Piel verde-amarillenta, aroma dulce",
          "tip": "La maduración es muy lenta (puede tardar más de un año desde la floración): riego estable evita estrés y caída de fruta"
        },
        {
          "etapa": "Reposo relativo",
          "meses": "Jun-Ago",
          "freq": "Cada 15-20 días",
          "vol": "15 L",
          "senal": "Follaje perenne oscuro",
          "tip": "Especie tolerante a sequía una vez establecida; el riego de invierno es solo de mantención"
        }
      ],
      "fert": [
        {
          "mes": "Sep",
          "fase": "Pre-brotación",
          "prod": "Compost + guano",
          "dosis": "5 kg/planta",
          "donde": "Bajo copa",
          "porque": "Aporta reservas para un árbol de crecimiento y fructificación lentos"
        },
        {
          "mes": "Nov-Dic",
          "fase": "Crecimiento del fruto",
          "prod": "Nitrato de potasio",
          "dosis": "100-150 g/planta",
          "donde": "Bajo copa",
          "porque": "El potasio sostiene el desarrollo prolongado del fruto, que tarda meses en madurar"
        },
        {
          "mes": "Mar",
          "fase": "Maduración",
          "prod": "Compost ligero",
          "dosis": "2-3 kg/planta",
          "donde": "Bajo copa",
          "porque": "Mantiene reservas del árbol durante la larga maduración del fruto"
        }
      ],
      "san": [
        {
          "nombre": "Mosca de la fruta",
          "sintoma": "Larvas en el fruto en maduración",
          "epoca": "Verano-otoño",
          "org": "Trampas, recolección de frutos caídos",
          "quim": "Spinosad",
          "fisiologia": "Cosechar oportunamente reduce el daño"
        },
        {
          "nombre": "Chanchito blanco",
          "sintoma": "Colonias en brotes y frutos",
          "epoca": "Primavera-verano",
          "org": "Aceite mineral",
          "quim": "Clorpirifós (uso restringido)",
          "fisiologia": "Prolifera en climas cálidos con baja ventilación"
        },
        {
          "nombre": "Pudrición de raíz",
          "sintoma": "Marchitez y muerte de ramas",
          "epoca": "Todo el año, suelos mal drenados",
          "org": "Mejorar drenaje, evitar riego excesivo",
          "quim": "Fungicida sistémico (caso severo)",
          "fisiologia": "Encharcamiento asfixia la raíz y favorece hongos de suelo"
        }
      ],
      "poda": [
        {
          "tipo": "Formación",
          "cuando": "Primeros 2-3 años",
          "que": "Formar estructura de copa abierta con 3-4 ramas principales",
          "herr": "Tijera + serrucho",
          "porque": "Es un árbol grande: una buena estructura temprana facilita el manejo y la cosecha futura",
          "error": "No formar el árbol: crece desordenado y de difícil cosecha"
        },
        {
          "tipo": "Poda sanitaria",
          "cuando": "Postcosecha",
          "que": "Eliminar ramas secas, cruzadas o dañadas",
          "herr": "Tijera de podar",
          "porque": "Mantiene la copa ventilada, reduciendo problemas de pudrición de raíz asociados a exceso de humedad interna",
          "error": "Descuidar la ventilación de la copa"
        }
      ],
      "cal": [
        {
          "mes": "Enero",
          "etapa": "Crecimiento del fruto",
          "riego": "Cada 10-12 días · 30 L",
          "nutr": "Sin fertilización programada este mes",
          "san": "Vigilar: Pudrición de raíz",
          "alerta": "Vigilar Pudrición de raíz"
        },
        {
          "mes": "Febrero",
          "etapa": "Crecimiento del fruto",
          "riego": "Cada 10-12 días · 30 L",
          "nutr": "Sin fertilización programada este mes",
          "san": "Vigilar: Pudrición de raíz",
          "alerta": "Vigilar Pudrición de raíz"
        },
        {
          "mes": "Marzo",
          "etapa": "Maduración",
          "riego": "Cada 12-15 días · 20-25 L",
          "nutr": "Compost ligero (2-3 kg/planta)",
          "san": "Vigilar: Pudrición de raíz",
          "alerta": "Vigilar Pudrición de raíz"
        },
        {
          "mes": "Abril",
          "etapa": "Maduración",
          "riego": "Cada 12-15 días · 20-25 L",
          "nutr": "Sin fertilización programada este mes",
          "san": "Vigilar: Pudrición de raíz",
          "alerta": "Vigilar Pudrición de raíz"
        },
        {
          "mes": "Mayo",
          "etapa": "Maduración",
          "riego": "Cada 12-15 días · 20-25 L",
          "nutr": "Sin fertilización programada este mes",
          "san": "Vigilar: Pudrición de raíz",
          "alerta": "Vigilar Pudrición de raíz"
        },
        {
          "mes": "Junio",
          "etapa": "Reposo relativo",
          "riego": "Cada 15-20 días · 15 L",
          "nutr": "Sin fertilización programada este mes",
          "san": "Vigilar: Pudrición de raíz",
          "alerta": "Vigilar Pudrición de raíz"
        },
        {
          "mes": "Julio",
          "etapa": "Reposo relativo",
          "riego": "Cada 15-20 días · 15 L",
          "nutr": "Sin fertilización programada este mes",
          "san": "Vigilar: Pudrición de raíz",
          "alerta": "Vigilar Pudrición de raíz"
        },
        {
          "mes": "Agosto",
          "etapa": "Reposo relativo",
          "riego": "Cada 15-20 días · 15 L",
          "nutr": "Sin fertilización programada este mes",
          "san": "Vigilar: Pudrición de raíz",
          "alerta": "Vigilar Pudrición de raíz"
        },
        {
          "mes": "Septiembre",
          "etapa": "Brotación-floración",
          "riego": "Cada 7-10 días · 30-35 L",
          "nutr": "Compost + guano (5 kg/planta)",
          "san": "Vigilar: Pudrición de raíz",
          "alerta": "Vigilar Pudrición de raíz"
        },
        {
          "mes": "Octubre",
          "etapa": "Brotación-floración",
          "riego": "Cada 7-10 días · 30-35 L",
          "nutr": "Sin fertilización programada este mes",
          "san": "Vigilar: Pudrición de raíz",
          "alerta": "Vigilar Pudrición de raíz"
        },
        {
          "mes": "Noviembre",
          "etapa": "Brotación-floración",
          "riego": "Cada 7-10 días · 30-35 L",
          "nutr": "Nitrato de potasio (100-150 g/planta)",
          "san": "Vigilar: Pudrición de raíz",
          "alerta": "Vigilar Pudrición de raíz"
        },
        {
          "mes": "Diciembre",
          "etapa": "Crecimiento del fruto",
          "riego": "Cada 10-12 días · 30 L",
          "nutr": "Nitrato de potasio (100-150 g/planta)",
          "san": "Vigilar: Pudrición de raíz",
          "alerta": "Vigilar Pudrición de raíz"
        }
      ],
      "cos": {
        "Cuándo": "Feb-May (maduración lenta y variable)",
        "Cómo saber": "Piel verde-amarillenta opaca, cede levemente al apretar suavemente",
        "Técnica": "Cortar con tijera dejando un trozo de pedúnculo; se cosecha firme y madura después",
        "Postcosecha": "Madura a temperatura ambiente en 5-10 días; pulpa harinosa característica",
        "Rendimiento esperado": "50-150 kg/árbol adulto"
      }
    },
    "fenologia": {
      "Norte": null,
      "Valparaíso-Aconcagua": {
        "brotacion": "Sep-Oct",
        "floracion": "Nov",
        "cuaja": "Dic-Ene",
        "cos_ini": "Feb",
        "cos_fin": "May",
        "notas": "Zona favorable: franja costera Coquimbo-Valparaíso."
      },
      "Santiago-RM": null,
      "Centro-Sur": null,
      "Transición": null,
      "Sur": null
    },
    "consejos": [
      "Fruto andino único: pulpa seca, harinosa, sabor a caramelo-maple. No tiene par en el mundo.",
      "La lúcuma chilena (variedad Seda) es la referencia mundial de sabor.",
      "NO tolera heladas: temperatura mínima -1°C ya daña la planta. Solo costa norte-centro.",
      "Árbol de LARGO plazo: primera cosecha a los 4-5 años. Vive y produce por décadas.",
      "La pulpa deshidratada en polvo es el producto con mayor valor comercial."
    ]
  },
  "Mandarino": {
    "ficha": {
      "nc": "Citrus reticulata",
      "gr": "Cítrico",
      "desc": {
        "Requerimiento hídrico": "Medio-Alto",
        "Suelo": "Franco, buen drenaje",
        "pH del suelo": "6.0-7.0",
        "Exposición solar": "Sol pleno",
        "Época de plantación": "Primavera u otoño",
        "Distancia de plantación": "3-4 m",
        "Nivel de mantenimiento": "Bajo",
        "Tiempo hasta producción": "2-3 años",
        "Vida productiva": "25 – 40 años",
        "Compatibilidad en patio": "Sí",
        "Compatibilidad en maceta": "Sí, muy bueno (maceta ≥50 L)",
        "Horas de frío necesarias": "No requiere / no aplica (especie subtropical o sin receso invernal)",
        "Temperatura mínima": "-4°C planta (más resistente que naranjo)",
        "Temperatura máxima": "38°C",
        "Polinización": "Autofértil; Clementina necesita polinizador para tener pepas",
        "Variedades recomendadas": "Clementina, Satsuma (más tolerante al frío), Murcott, W. Murcott",
        "Tamaño adulto": "3 – 5 metros",
        "Zonas recomendadas": "",
        "Observaciones": "El cítrico más resistente al frío del grupo; buena opción de borde en zona central."
      },
      "riego": [
        {
          "etapa": "Primavera",
          "meses": "Sep-Nov",
          "freq": "Cada 7-10 días",
          "vol": "30 L",
          "senal": "Brillantes",
          "tip": "Similar a otros cítricos"
        },
        {
          "etapa": "Verano",
          "meses": "Dic-Feb",
          "freq": "Cada 4-7 días",
          "vol": "50-60 L",
          "senal": "Firmes",
          "tip": "EVITAR altibajos: si riega mucho después de sequía, mandarinas se RAJAN (la pulpa crece más rápido que la cáscara y la revienta)"
        },
        {
          "etapa": "Otoño",
          "meses": "Mar-May",
          "freq": "Cada 10 días",
          "vol": "30 L",
          "senal": "Brillantes",
          "tip": "Frutos madurando"
        },
        {
          "etapa": "Invierno",
          "meses": "Jun-Ago",
          "freq": "Cada 15 días",
          "vol": "20 L",
          "senal": "Firmes",
          "tip": "Mandarino es el cítrico más tolerante al frío (-4°C en reposo)"
        }
      ],
      "fert": [
        {
          "mes": "Sep",
          "fase": "Despertar",
          "prod": "Sulfato amonio + compost",
          "dosis": "150g + 5 kg",
          "donde": "Bajo copa",
          "porque": "Igual que otros cítricos"
        },
        {
          "mes": "Nov",
          "fase": "Floración",
          "prod": "Foliar P-K-B",
          "dosis": "10g/20L",
          "donde": "Pulverizar",
          "porque": "Boro para cuaja"
        },
        {
          "mes": "Dic-Ene",
          "fase": "Crecimiento",
          "prod": "Nitrato potasio",
          "dosis": "200g",
          "donde": "Bajo copa",
          "porque": "Potasio para dulzor y facilidad de pelado (cáscara suelta)"
        },
        {
          "mes": "Mar-Abr",
          "fase": "Maduración",
          "prod": "Sulpomag",
          "dosis": "150g",
          "donde": "Bajo copa",
          "porque": "Mg para clorofila, K para sabor"
        }
      ],
      "san": [
        {
          "nombre": "Cochinilla",
          "sintoma": "Costras",
          "epoca": "Todo año",
          "org": "Aceite mineral",
          "quim": "Buprofezin",
          "fisiologia": "Ver limonero"
        },
        {
          "nombre": "Trips (Pezothrips kellyanus)",
          "sintoma": "Cicatrices anilladas plateadas en frutos",
          "epoca": "Floración-cuaja",
          "org": "Spinosad",
          "quim": "Spinosad",
          "fisiologia": "El trips raspa células de la piel joven del fruto. La cicatriz crece con el fruto formando anillos plateados. Daño estético que baja calidad comercial"
        },
        {
          "nombre": "Pulgón",
          "sintoma": "Brotes enrollados",
          "epoca": "Primavera",
          "org": "Jabón potásico",
          "quim": "Imidacloprid",
          "fisiologia": "Ver limonero"
        },
        {
          "nombre": "Mosca blanca",
          "sintoma": "Polvo blanco",
          "epoca": "Verano",
          "org": "Neem",
          "quim": "Buprofezin",
          "fisiologia": "Ver naranjo"
        }
      ],
      "poda": [
        {
          "tipo": "Formación",
          "cuando": "Año 1-3",
          "que": "Copa redondeada baja",
          "herr": "Tijera",
          "porque": "Mandarino es más chico que naranjo. Copa baja facilita cosecha manual",
          "error": "Tolera"
        },
        {
          "tipo": "Limpieza",
          "cuando": "Sep o Mar",
          "que": "Secas, chupones",
          "herr": "Tijera + serrucho",
          "porque": "Igual que otros cítricos",
          "error": "Poco"
        }
      ],
      "cal": [
        {
          "mes": "Enero",
          "etapa": "Engrose / Maduración temprana (Clementina)",
          "riego": "Cada 10-14 días",
          "nutr": "Ninguna",
          "san": "Chanchito, Cochinilla",
          "alerta": "Clementinas madurando"
        },
        {
          "mes": "Febrero",
          "etapa": "Maduración Clementina",
          "riego": "Cada 10-14 días",
          "nutr": "Sulfato de potasio",
          "san": "Mosca mediterránea",
          "alerta": "Cosecha Clementina"
        },
        {
          "mes": "Marzo",
          "etapa": "Cosecha / Inicio maduración Murcott",
          "riego": "Cada 10-14 días",
          "nutr": "Ninguna",
          "san": "Mosca mediterránea",
          "alerta": "Murcott madura en marzo-abril"
        },
        {
          "mes": "Abril",
          "etapa": "Cosecha tardía / Post-cosecha",
          "riego": "Cada 10-14 días",
          "nutr": "Urea 100-150 g",
          "san": "Chanchito",
          "alerta": "Post-cosecha y nueva brotación"
        },
        {
          "mes": "Mayo",
          "etapa": "Brotación / Floración",
          "riego": "Cada 7-10 días",
          "nutr": "NPK 15-15-15",
          "san": "Minador, Trips",
          "alerta": "Floración principal"
        },
        {
          "mes": "Junio",
          "etapa": "Cuaje",
          "riego": "Cada 7 días",
          "nutr": "Nitrato de calcio",
          "san": "Cochinilla",
          "alerta": "Poda post-cosecha"
        },
        {
          "mes": "Julio",
          "etapa": "Engrose temprano",
          "riego": "Cada 5-7 días",
          "nutr": "Nitrato de potasio",
          "san": "Minador, Chanchito",
          "alerta": "Alta demanda hídrica"
        },
        {
          "mes": "Agosto",
          "etapa": "Engrose",
          "riego": "Cada 5-7 días",
          "nutr": "NPK 15-15-15",
          "san": "Minador, Trips",
          "alerta": "Posible nueva floración"
        },
        {
          "mes": "Septiembre",
          "etapa": "Floración / Cuaje",
          "riego": "Cada 7 días",
          "nutr": "Nitrato de calcio",
          "san": "Minador, Chanchito",
          "alerta": "Cuaje principal temporada"
        },
        {
          "mes": "Octubre",
          "etapa": "Cuaje / Engrose",
          "riego": "Cada 7-10 días",
          "nutr": "Nitrato de potasio",
          "san": "Chanchito, Cochinilla",
          "alerta": "Frutos desarrollándose"
        },
        {
          "mes": "Noviembre",
          "etapa": "Engrose",
          "riego": "Cada 10-14 días",
          "nutr": "Nitrato de potasio",
          "san": "Chanchito, Trips",
          "alerta": "Inicio de color"
        },
        {
          "mes": "Diciembre",
          "etapa": "Maduración temprana",
          "riego": "Cada 10-14 días",
          "nutr": "Ninguna",
          "san": "Cochinilla, Mosca",
          "alerta": "Satsuma madura en diciembre"
        }
      ],
      "cos": {
        "Cuándo": "Abr a Sep. Clemenules: abr-jun. W. Murcott: jun-ago. Cosecha de otoño-invierno",
        "Cómo saber": "Color naranja completo, suelta al girar, dulce al probar",
        "Técnica": "Tijera, NO tirar (rompe gajito que produce próximo año)",
        "Postcosecha": "Mesa: 2 semanas. Refri: 1 mes. Mandarinas aguantan menos que naranjas porque su cáscara es más delgada y suelta",
        "Rendimiento esperado": "60-200 kg/árbol adulto"
      }
    },
    "fenologia": {
      "Norte": {
        "brotacion": "Todo año",
        "floracion": "Sep-Oct",
        "cuaja": "Oct-Nov",
        "cos_ini": "Abr",
        "cos_fin": "Ago",
        "notas": "Excelente. Más tolerante al frío que naranjo (-4°C)."
      },
      "Valparaíso-Aconcagua": {
        "brotacion": "Todo año",
        "floracion": "Sep-Oct",
        "cuaja": "Oct-Nov",
        "cos_ini": "May",
        "cos_fin": "Sep",
        "notas": "Quillota 64 ha. Clemenules: sin semillas, fácil pelar."
      },
      "Santiago-RM": {
        "brotacion": "Todo año",
        "floracion": "Sep-Oct",
        "cuaja": "Oct-Nov",
        "cos_ini": "May",
        "cos_fin": "Sep",
        "notas": "Más resistente al frío que naranjo. Árbol compacto."
      },
      "Centro-Sur": {
        "brotacion": "Todo año",
        "floracion": "Oct",
        "cuaja": "Nov",
        "cos_ini": "Jun",
        "cos_fin": "Sep",
        "notas": "Solo microclimas muy protegidos."
      },
      "Transición": null,
      "Sur": null
    },
    "consejos": [
      "Árbol compacto (3-5 m): ideal para patios y espacios reducidos.",
      "Clemenules: sin semillas, fácil de pelar, la más popular de Chile.",
      "Más resistente al frío que el naranjo (-4°C vs -2°C): mejor opción en zona central.",
      "Si las mandarinas se rajan: RIEGO IRREGULAR. Regar parejo sin altibajos seco→mojado.",
      "Trips en floración: deja cicatrices plateadas en la fruta (daño estético, no sanitario)."
    ]
  },
  "Manzano": {
    "ficha": {
      "nc": "Malus domestica",
      "gr": "Pomácea",
      "desc": {
        "Requerimiento hídrico": "Medio-Alto",
        "Suelo": "Franco, profundo, buen drenaje",
        "pH del suelo": "6.0-7.0",
        "Exposición solar": "Sol pleno",
        "Época de plantación": "Jun-Ago (reposo)",
        "Distancia de plantación": "4-5 m (2-3 m en portainjerto enanizante para patio/espaldera)",
        "Nivel de mantenimiento": "Medio (portainjerto enanizante ideal para patio)",
        "Tiempo hasta producción": "3-4 años (2 con portainjerto enanizante)",
        "Vida productiva": "30 – 50 años",
        "Compatibilidad en patio": "Sí",
        "Compatibilidad en maceta": "Sí con portainjerto enanizante (M9, maceta ≥80 L)",
        "Horas de frío necesarias": "600-1200 horas bajo 7°C",
        "Temperatura mínima": "-15°C planta reposo / -2°C flor abierta",
        "Temperatura máxima": "32°C",
        "Polinización": "La mayoría necesita polinizador (plantar 2 variedades compatibles)",
        "Variedades recomendadas": "Fuji, Gala, Granny Smith, Braeburn, Pink Lady",
        "Tamaño adulto": "3 – 6 metros (según portainjerto M9 a M111)",
        "Zonas recomendadas": "",
        "Observaciones": "Usar portainjerto enanizante (M9/MM106) para espacios de patio pequeño."
      },
      "riego": [
        {
          "etapa": "Brotación",
          "meses": "Sep",
          "freq": "Cada 10 días",
          "vol": "25 L",
          "senal": "Hojas brotando",
          "tip": "El manzano tiene ciclo más largo que carozos: brota más lento y produce más tarde. Las raíces necesitan agua para activar el transporte de savia"
        },
        {
          "etapa": "Floración",
          "meses": "Oct",
          "freq": "Cada 7 días",
          "vol": "30 L",
          "senal": "Flores blanco-rosadas",
          "tip": "Necesita ABEJAS para polinización cruzada. Si no llueve, las abejas vuelan más y polinizan mejor. Riego al suelo, no aspersión"
        },
        {
          "etapa": "Cuaja",
          "meses": "Oct-Nov",
          "freq": "Cada 7 días",
          "vol": "40 L",
          "senal": "Frutitos verdes",
          "tip": "El manzano naturalmente bota frutos en exceso ('June drop' = caída de noviembre en Chile). Es normal perder 70-90% de las flores"
        },
        {
          "etapa": "Crecimiento",
          "meses": "Nov-Ene",
          "freq": "Cada 5-7 días",
          "vol": "50-70 L",
          "senal": "Manzanas creciendo",
          "tip": "Período largo de crecimiento (4-5 meses vs 2-3 de carozos). El fruto acumula lentamente azúcar, ácidos y aromas"
        },
        {
          "etapa": "Maduración",
          "meses": "Feb-Abr",
          "freq": "Cada 7 días",
          "vol": "50 L",
          "senal": "Cambian color",
          "tip": "La manzana madura con etileno (gas que ella misma produce). Reducir agua antes de cosecha intensifica aroma y firmeza"
        },
        {
          "etapa": "Postcosecha",
          "meses": "Abr-May",
          "freq": "Cada 10 días",
          "vol": "30 L",
          "senal": "Hojas activas",
          "tip": "Manzano guarda MUCHO almidón en madera: estas reservas son cruciales para la floración del próximo año"
        },
        {
          "etapa": "Reposo",
          "meses": "Jun-Ago",
          "freq": "Mínimo",
          "vol": "Solo si seco",
          "senal": "Sin hojas",
          "tip": "Muy resistente al frío en reposo (-15°C). Necesita acumular horas frío para romper dormancia"
        }
      ],
      "fert": [
        {
          "mes": "Ago",
          "fase": "Pre-brotación",
          "prod": "Compost + salitre",
          "dosis": "5 kg + 200g",
          "donde": "Bajo copa",
          "porque": "Energía de arranque. Las yemas del manzano contienen flores YA formadas desde otoño anterior: solo necesitan 'combustible' para abrirse"
        },
        {
          "mes": "Sep",
          "fase": "Brotación",
          "prod": "Sulfato amonio",
          "dosis": "200g",
          "donde": "Bajo copa",
          "porque": "Nitrógeno para las hojas que alimentarán al fruto durante 5 meses"
        },
        {
          "mes": "Oct",
          "fase": "Floración-cuaja",
          "prod": "Foliar boro + calcio",
          "dosis": "5g boro + 20g CaCl2 / 20L",
          "donde": "Pulverizar",
          "porque": "Boro para tubo polínico (fecundación). Calcio fortalece paredes celulares del fruto → previene Bitter Pit"
        },
        {
          "mes": "Nov-Ene",
          "fase": "Crecimiento",
          "prod": "Calcio foliar MENSUAL",
          "dosis": "20g CaCl2 / 20L",
          "donde": "Pulverizar",
          "porque": "PREVIENE Bitter Pit: manchas marrones hundidas en fruta guardada. El calcio 'cementa' las paredes celulares. Sin calcio, las células se rompen y la pulpa se oxida (mancha)"
        },
        {
          "mes": "Feb",
          "fase": "Maduración",
          "prod": "NO fertilizar N",
          "dosis": "—",
          "donde": "—",
          "porque": "Nitrógeno ahora produce crecimiento vegetativo tardío que no lignifica (endurece) antes del invierno → ramas tiernas mueren con helada"
        },
        {
          "mes": "Abr-May",
          "fase": "Postcosecha",
          "prod": "Compost + superfosfato",
          "dosis": "5 kg + 200g",
          "donde": "Bajo copa",
          "porque": "Fósforo estimula diferenciación floral: las yemas que se forman AHORA serán las flores de octubre próximo"
        },
        {
          "mes": "Jun",
          "fase": "Reposo",
          "prod": "Cal si pH bajo",
          "dosis": "1-2 kg",
          "donde": "Esparcir",
          "porque": "Corregir acidez"
        }
      ],
      "san": [
        {
          "nombre": "Carpocapsa (Cydia pomonella)",
          "sintoma": "Manzanas con galerías y gusano rosado adentro",
          "epoca": "Oct-Mar",
          "org": "Trampas feromona + virus granulosis (CpGV)",
          "quim": "Spinosad o Methoxyfenozide",
          "fisiologia": "LA PEOR plaga del manzano. La polilla pone huevos en la fruta; la larva entra, come la semilla y sale. Sin control pierde 50-80%. Trampas desde OCTUBRE"
        },
        {
          "nombre": "Venturia/Sarna (Venturia inaequalis)",
          "sintoma": "Manchas verde-oliva en hojas y frutos",
          "epoca": "Primavera-otoño húmedo",
          "org": "Caldo bordelés + azufre",
          "quim": "Captan o Difenoconazol",
          "fisiologia": "El hongo pasa invierno en hojas caídas. En primavera libera esporas con la lluvia. Por eso RECOGER hojas caídas en otoño es la mejor prevención"
        },
        {
          "nombre": "Oidio (Podosphaera leucotricha)",
          "sintoma": "Polvo blanco en brotes jóvenes",
          "epoca": "Primavera",
          "org": "Azufre mojable",
          "quim": "Penconazol",
          "fisiologia": "Ataca brotes nuevos que quedan 'empolvados' y dejan de crecer. Cortar brotes afectados y quemar"
        },
        {
          "nombre": "Pulgón lanígero (Eriosoma lanigerum)",
          "sintoma": "Masas blancas algodonosas en heridas y ramas",
          "epoca": "Primavera-verano",
          "org": "Aceite mineral + jabón",
          "quim": "Imidacloprid",
          "fisiologia": "Se esconde en grietas y heridas de poda, cubierto de 'lana' cerosa que lo protege de insecticidas. La avispa Aphelinus mali es su enemigo natural más efectivo"
        },
        {
          "nombre": "Bitter Pit",
          "sintoma": "Manchas marrones hundidas en fruta guardada",
          "epoca": "Postcosecha",
          "org": "Calcio foliar mensual Nov-Feb",
          "quim": "Mismo",
          "fisiologia": "NO es enfermedad: es deficiencia de CALCIO en el fruto. Las células sin calcio suficiente se rompen y se oxidan. Prevenir con aplicaciones foliares de calcio desde noviembre"
        }
      ],
      "poda": [
        {
          "tipo": "Formación (año 1-4)",
          "cuando": "Jun-Ago",
          "que": "Eje central piramidal: un tronco principal con ramas 'pisos' en espiral",
          "herr": "Tijera + serrucho",
          "porque": "El manzano responde bien al eje central: la dominancia apical (la yema más alta crece más) mantiene el orden. Las ramas laterales reciben luz graduada de arriba a abajo",
          "error": "Manzano necesita formación cuidadosa, errores cuestan años corregir"
        },
        {
          "tipo": "Producción (anual)",
          "cuando": "Jun-Ago",
          "que": "Eliminar verticales (chupones), ramas viejas gruesas sin fruta, cruzadas",
          "herr": "Tijera + serrucho",
          "porque": "El manzano produce en 'dardos' y 'lamburdas' (ramitas cortas de 2-5 cm con yema gorda en la punta). Estas estructuras viven 8-10 años. No cortarlas",
          "error": "No podar mucho: el manzano responde produciendo muchos chupones (peor que antes)"
        },
        {
          "tipo": "Raleo frutos",
          "cuando": "Nov (1.5 cm)",
          "que": "Dejar 1 manzana por dardo. Separar 15 cm",
          "herr": "A mano",
          "porque": "Manzano tiene tendencia a ALTERNAR: un año mucho, otro año poco. El raleo previene esto al reducir la carga, dejando energía para diferenciar yemas florales para el próximo año",
          "error": "Sin raleo = manzanas chicas + alternancia"
        }
      ],
      "cal": [
        {
          "mes": "Enero",
          "etapa": "Cosecha variedades tempranas (Gala)",
          "riego": "Cada 7-10 días",
          "nutr": "Sulfato de potasio",
          "san": "Codling moth, Chanchito",
          "alerta": "Gala madura en enero; Fuji en marzo-abril"
        },
        {
          "mes": "Febrero",
          "etapa": "Cosecha variedades medias",
          "riego": "Cada 7-10 días",
          "nutr": "Ninguna",
          "san": "Codling moth",
          "alerta": "Verificar color de fondo"
        },
        {
          "mes": "Marzo",
          "etapa": "Cosecha tardía (Fuji, Granny, Pink Lady)",
          "riego": "Reducir antes cosecha",
          "nutr": "Ninguna",
          "san": "Chanchito blanco",
          "alerta": "Temperatura fresca mejora color de Fuji"
        },
        {
          "mes": "Abril",
          "etapa": "Cosecha final / Postcosecha",
          "riego": "Cada 14-20 días",
          "nutr": "Compost 15-20 kg",
          "san": "Revisión general",
          "alerta": "Almacenar en frío para prolongar"
        },
        {
          "mes": "Mayo",
          "etapa": "Postcosecha / Inicio reposo",
          "riego": "Reducir",
          "nutr": "Ninguna",
          "san": "Caldo bordelés en caída de hoja",
          "alerta": "Aplicar caldo bordelés"
        },
        {
          "mes": "Junio",
          "etapa": "Reposo invernal",
          "riego": "Mínimo",
          "nutr": "Superfosfato al suelo",
          "san": "Aceite mineral",
          "alerta": "Inicio de poda"
        },
        {
          "mes": "Julio",
          "etapa": "Reposo / Poda",
          "riego": "Mínimo",
          "nutr": "Ninguna",
          "san": "Inspección escamas y fuego bacteriano",
          "alerta": "Poda de producción"
        },
        {
          "mes": "Agosto",
          "etapa": "Pre-brotación",
          "riego": "Retomar suave",
          "nutr": "Urea 100-200 g",
          "san": "Caldo bordelés en yema",
          "alerta": "Preparar programa de sarna"
        },
        {
          "mes": "Septiembre",
          "etapa": "Brotación / Floración",
          "riego": "Cada 7-10 días",
          "nutr": "NPK 10-20-10",
          "san": "Sarna, Fuego bacteriano, Áfidos",
          "alerta": "Aplicar fungicida en apertura de flor"
        },
        {
          "mes": "Octubre",
          "etapa": "Cuaje",
          "riego": "Cada 7 días",
          "nutr": "Nitrato de calcio",
          "san": "Sarna, Oídio",
          "alerta": "Raleo a los 30 días post-cuaje"
        },
        {
          "mes": "Noviembre",
          "etapa": "Engrose",
          "riego": "Cada 5-7 días",
          "nutr": "Nitrato de potasio",
          "san": "Oídio, Codling moth",
          "alerta": "Trampas para codling moth"
        },
        {
          "mes": "Diciembre",
          "etapa": "Engrose / Inicio color",
          "riego": "Cada 5-7 días",
          "nutr": "Nitrato de potasio",
          "san": "Codling moth, Chanchito",
          "alerta": "Inicio de color en variedades tempranas"
        }
      ],
      "cos": {
        "Cuándo": "Feb (Gala temprana) a May (Fuji, Granny Smith tardías). En zona sur +2-3 semanas",
        "Cómo saber": "Color de variedad completo. Semillas MARRONES (partir una y mirar). Suelta al girar 90° hacia arriba. Almidón convertido en azúcar (test de yodo para comercial)",
        "Técnica": "Tomar con la mano, girar 90° hacia arriba. Cae naturalmente si madura. NO tirar hacia abajo: rompe el dardo que producirá el próximo año",
        "Postcosecha": "Gala: 2-4 sem mesa, 2-3 meses refri. Granny/Fuji: 4-6 MESES en refri 0°C. La manzana mejora sabor DESPUÉS de cosechada (post-maduración en frío)",
        "Rendimiento esperado": "50-200 kg/árbol adulto. En huerto comercial: 40-60 ton/ha"
      }
    },
    "fenologia": {
      "Norte": {
        "brotacion": "Ago",
        "floracion": "Sep",
        "cuaja": "Sep-Oct",
        "cos_ini": "Ene",
        "cos_fin": "Mar",
        "notas": "Solo variedades bajo frío. Riego obligatorio."
      },
      "Valparaíso-Aconcagua": {
        "brotacion": "Sep",
        "floracion": "Sep-Oct",
        "cuaja": "Oct",
        "cos_ini": "Feb",
        "cos_fin": "Abr",
        "notas": "Casablanca 102 ha (CIREN). Polinizador obligatorio."
      },
      "Santiago-RM": {
        "brotacion": "Sep",
        "floracion": "Oct",
        "cuaja": "Oct-Nov",
        "cos_ini": "Feb",
        "cos_fin": "May",
        "notas": "Gala: feb-mar. Fuji y Granny Smith: abr-may."
      },
      "Centro-Sur": {
        "brotacion": "Sep",
        "floracion": "Oct",
        "cuaja": "Oct-Nov",
        "cos_ini": "Feb",
        "cos_fin": "May",
        "notas": "Curicó-Romeral es la gran zona manzanera de Chile."
      },
      "Transición": {
        "brotacion": "Sep-Oct",
        "floracion": "Oct",
        "cuaja": "Nov",
        "cos_ini": "Mar",
        "cos_fin": "May",
        "notas": "Buena zona. Cosecha 2-3 semanas más tarde."
      },
      "Sur": {
        "brotacion": "Oct",
        "floracion": "Oct-Nov",
        "cuaja": "Nov",
        "cos_ini": "Mar",
        "cos_fin": "Jun",
        "notas": "Posible con variedades rústicas. Araucanía viable."
      }
    },
    "consejos": [
      "NECESITA POLINIZADOR: plante 2+ variedades que florezcan al mismo tiempo. Gala + Fuji es combinación clásica.",
      "Calcio foliar MENSUAL (noviembre a febrero) previene el Bitter Pit (manchas marrones en poscosecha).",
      "Carpocapsa (gusano de la manzana): enemigo N°1. Trampas de feromona desde octubre obligatorias.",
      "La manzana mejora sabor semanas después de cosechada: almidón → azúcar en el frío.",
      "Variedades enanas (portainjerto M9) producen en 2-3 años y caben en patios chicos."
    ]
  },
  "Membrillo": {
    "ficha": {
      "nc": "Cydonia oblonga",
      "gr": "Pomácea",
      "desc": {
        "Requerimiento hídrico": "Medio (tolerante a sequía moderada una vez establecido)",
        "Suelo": "Amplio rango, tolera suelos pesados y algo de humedad",
        "pH del suelo": "6.0-7.5",
        "Exposición solar": "Sol pleno a semisombra",
        "Época de plantación": "Jun-Ago (reposo)",
        "Distancia de plantación": "3-4 m",
        "Nivel de mantenimiento": "Bajo (uno de los frutales más fáciles y rústicos)",
        "Tiempo hasta producción": "2-3 años",
        "Vida productiva": "25 – 40 años",
        "Compatibilidad en patio": "Sí, excelente",
        "Compatibilidad en maceta": "Limitado (maceta grande)",
        "Horas de frío necesarias": "100-300 horas bajo 7°C",
        "Temperatura mínima": "-15°C planta reposo / -3°C flor",
        "Temperatura máxima": "35°C",
        "Polinización": "Autofértil",
        "Variedades recomendadas": "Champion, Vranja, Portugal, Pineapple",
        "Tamaño adulto": "4 – 5 metros",
        "Zonas recomendadas": "",
        "Observaciones": "Muy bajo requerimiento de frío: apto casi en todo Chile continental."
      },
      "riego": [
        {
          "etapa": "Brotación",
          "meses": "Sep",
          "freq": "Cada 10 días",
          "vol": "20 L",
          "senal": "Hojas brotan",
          "tip": "Membrillo es poco exigente. Tolera suelos más húmedos que otros frutales porque sus raíces son naturalmente tolerantes a saturación temporal"
        },
        {
          "etapa": "Crecimiento",
          "meses": "Nov-Feb",
          "freq": "Cada 7 días",
          "vol": "30-40 L",
          "senal": "Membrillos creciendo",
          "tip": "El fruto crece LENTO: 5-6 meses desde cuaja hasta cosecha. No necesita riego intensivo como carozos"
        },
        {
          "etapa": "Maduración",
          "meses": "Mar-May",
          "freq": "Cada 7-10 días",
          "vol": "30 L",
          "senal": "Cambian a amarillo",
          "tip": "El membrillo madura en OTOÑO: es uno de los últimos frutos del año. El frío nocturno concentra aromas"
        },
        {
          "etapa": "Reposo",
          "meses": "Jun-Ago",
          "freq": "Mínimo",
          "vol": "Solo si seco",
          "senal": "Sin hojas",
          "tip": "Muy resistente a sequía invernal. Pocas horas frío necesarias"
        }
      ],
      "fert": [
        {
          "mes": "Ago-Sep",
          "fase": "Pre-brotación",
          "prod": "Compost",
          "dosis": "5 kg",
          "donde": "Bajo copa",
          "porque": "Membrillo necesita POCO fertilizante. Si fertiliza mucho nitrógeno: muchas hojas, pocos frutos. El árbol interpreta abundancia de N como señal de 'seguir creciendo' en vez de 'reproducirse'"
        },
        {
          "mes": "Oct",
          "fase": "Brotación",
          "prod": "Sulfato amonio",
          "dosis": "100g (POCO)",
          "donde": "Bajo copa",
          "porque": "Solo una aplicación leve. Membrillo es eficiente con pocos nutrientes"
        },
        {
          "mes": "Nov",
          "fase": "Crecimiento",
          "prod": "Nitrato potasio",
          "dosis": "150g",
          "donde": "Bajo copa",
          "porque": "Potasio mejora la pectina del fruto (gelificante natural). Esto es clave para mermelada: membrillo con buen potasio gelifica mejor"
        },
        {
          "mes": "May-Jun",
          "fase": "Postcosecha",
          "prod": "Compost",
          "dosis": "5 kg",
          "donde": "Bajo copa",
          "porque": "Reposición simple. No complicar"
        }
      ],
      "san": [
        {
          "nombre": "Fuego bacteriano",
          "sintoma": "Brotes negros quemados",
          "epoca": "Primavera lluviosa",
          "org": "Cobre en floración",
          "quim": "—",
          "fisiologia": "Misma bacteria que peral (Erwinia). Cortar 30 cm abajo, desinfectar tijera. Membrillo es algo más resistente que peral"
        },
        {
          "nombre": "Polilla oriental",
          "sintoma": "Gusanos en frutos",
          "epoca": "Verano",
          "org": "Trampas feromona",
          "quim": "Spinosad",
          "fisiologia": "Menor problema que en manzano/peral. Recoger frutos caídos"
        },
        {
          "nombre": "Pulgón verde",
          "sintoma": "Hojas enrolladas",
          "epoca": "Primavera",
          "org": "Jabón potásico",
          "quim": "Imidacloprid",
          "fisiologia": "Menor severidad que en otros frutales. Mariquitas lo controlan bien"
        }
      ],
      "poda": [
        {
          "tipo": "Formación",
          "cuando": "Año 1-3",
          "que": "Multitronco (arbusto) o copa abierta baja. Dejar crecer libre",
          "herr": "Tijera + serrucho",
          "porque": "Membrillo tiende naturalmente a forma arbustiva. No necesita formación estricta. Es el frutal más 'libre' de podar",
          "error": "Dejarlo libre"
        },
        {
          "tipo": "Mantención",
          "cuando": "Jun-Jul",
          "que": "Cortar secas, vigorosas, rejuvenecer madera vieja",
          "herr": "Tijera + serrucho",
          "porque": "Tolera poda fuerte. Si el árbol está envejecido, puede cortarse casi a ras del suelo y rebrota vigoroso (capacidad de rebrote extraordinaria)",
          "error": "Tolera cualquier poda"
        }
      ],
      "cal": [
        {
          "mes": "Enero",
          "etapa": "Engrose tardío",
          "riego": "Cada 7 días",
          "nutr": "Nitrato de potasio",
          "san": "Oídio, Codling moth",
          "alerta": "Frutos ganando color amarillo"
        },
        {
          "mes": "Febrero",
          "etapa": "Pre-maduración",
          "riego": "Cada 7-10 días",
          "nutr": "Ninguna",
          "san": "Codling moth",
          "alerta": "Inicio de aroma característico"
        },
        {
          "mes": "Marzo",
          "etapa": "Maduración",
          "riego": "Reducir",
          "nutr": "Sulfato de potasio",
          "san": "Trips residual",
          "alerta": "Cosechar cuando amarillo intenso y aroma fuerte"
        },
        {
          "mes": "Abril",
          "etapa": "Cosecha tardía / Postcosecha",
          "riego": "Cada 14-20 días",
          "nutr": "Compost 10-15 kg",
          "san": "Revisión",
          "alerta": "Cosechar antes de heladas fuertes"
        },
        {
          "mes": "Mayo",
          "etapa": "Postcosecha / Inicio reposo",
          "riego": "Reducir",
          "nutr": "Ninguna",
          "san": "Caldo bordelés",
          "alerta": "Hojas cayendo"
        },
        {
          "mes": "Junio",
          "etapa": "Reposo",
          "riego": "Mínimo",
          "nutr": "Superfosfato",
          "san": "Aceite mineral",
          "alerta": "Poda invernal"
        },
        {
          "mes": "Julio",
          "etapa": "Reposo / Poda",
          "riego": "Mínimo",
          "nutr": "Ninguna",
          "san": "Inspección fuego bacteriano",
          "alerta": "Finalizar poda"
        },
        {
          "mes": "Agosto",
          "etapa": "Pre-brotación",
          "riego": "Retomar",
          "nutr": "Urea 100 g",
          "san": "Caldo bordelés",
          "alerta": "Inicio de yemas"
        },
        {
          "mes": "Septiembre",
          "etapa": "Brotación / Floración",
          "riego": "Cada 7-10 días",
          "nutr": "NPK 10-20-10",
          "san": "Fuego bacteriano, Áfidos",
          "alerta": "Flores rosas muy ornamentales"
        },
        {
          "mes": "Octubre",
          "etapa": "Cuaje",
          "riego": "Cada 7-10 días",
          "nutr": "Nitrato de calcio",
          "san": "Oídio, Áfidos lanígeros",
          "alerta": "Cuaje abundante generalmente"
        },
        {
          "mes": "Noviembre",
          "etapa": "Engrose temprano",
          "riego": "Cada 7 días",
          "nutr": "Nitrato de potasio",
          "san": "Codling moth, Oídio",
          "alerta": "Raleo si carga excesiva"
        },
        {
          "mes": "Diciembre",
          "etapa": "Engrose",
          "riego": "Cada 7 días",
          "nutr": "Ninguna",
          "san": "Codling moth",
          "alerta": "Frutos tomando forma definitiva"
        }
      ],
      "cos": {
        "Cuándo": "Abr a Jun (cosecha de OTOÑO). Uno de los últimos frutos del año",
        "Cómo saber": "Color amarillo intenso COMPLETO. Aroma perfumado dulzón a metros de distancia. Muy aromático",
        "Técnica": "Tomar y girar. Es duro y firme. NO se come crudo (áspero, astringente): se usa para mermelada, dulce, jalea",
        "Postcosecha": "Mesa: perfuma la casa por semanas. Refri: 1-3 meses. Para dulce de membrillo: pelar, cortar, cocer con azúcar igual peso",
        "Rendimiento esperado": "30-100 kg/árbol adulto"
      }
    },
    "fenologia": {
      "Norte": {
        "brotacion": "Ago-Sep",
        "floracion": "Sep-Oct",
        "cuaja": "Oct",
        "cos_ini": "Mar",
        "cos_fin": "May",
        "notas": "Poco exigente. Autofértil. Viable con riego."
      },
      "Valparaíso-Aconcagua": {
        "brotacion": "Sep",
        "floracion": "Oct",
        "cuaja": "Oct-Nov",
        "cos_ini": "Abr",
        "cos_fin": "Jun",
        "notas": "Fácil. Tolera sequía. Cosecha de otoño."
      },
      "Santiago-RM": {
        "brotacion": "Sep",
        "floracion": "Oct",
        "cuaja": "Nov",
        "cos_ini": "Abr",
        "cos_fin": "Jun",
        "notas": "Muy fácil. Aroma perfuma la casa. Autofértil."
      },
      "Centro-Sur": {
        "brotacion": "Sep",
        "floracion": "Oct",
        "cuaja": "Nov",
        "cos_ini": "Abr",
        "cos_fin": "Jun",
        "notas": "Excelente zona. Ideal para dulce de membrillo."
      },
      "Transición": {
        "brotacion": "Sep-Oct",
        "floracion": "Oct-Nov",
        "cuaja": "Nov",
        "cos_ini": "May",
        "cos_fin": "Jun",
        "notas": "Viable. Muy resistente a heladas y lluvia."
      },
      "Sur": {
        "brotacion": "Oct",
        "floracion": "Nov",
        "cuaja": "Nov-Dic",
        "cos_ini": "May",
        "cos_fin": "Jul",
        "notas": "Viable. Tolera lluvias y frío. Muy tolerante."
      }
    },
    "consejos": [
      "Probablemente el frutal MÁS FÁCIL: tolera sequía, suelos pobres y casi cualquier condición.",
      "NO se come crudo: los taninos se descomponen con el calor de la cocción (mermelada, dulce).",
      "El aroma del membrillo perfuma toda la casa: úselo como ambientador natural.",
      "Es AUTOFÉRTIL: un solo árbol produce abundantemente sin necesitar otro.",
      "Vive 50+ años con casi cero cuidados. El dulce de membrillo casero tiene alto valor."
    ]
  },
  "Mora": {
    "ficha": {
      "nc": "Rubus spp. (cv. sin espina, ej. Thornfree)",
      "gr": "Baya (arbusto vigoroso)",
      "desc": {
        "Requerimiento hídrico": "Medio-Alto",
        "Suelo": "Franco-arcilloso, tolerante, buen drenaje",
        "pH del suelo": "5.5-6.5",
        "Exposición solar": "Sol pleno a semisombra",
        "Época de plantación": "Jun-Ago (reposo)",
        "Distancia de plantación": "1-1.5 m en espaldera",
        "Nivel de mantenimiento": "Medio (muy vigorosa: exige poda y contención firme)",
        "Tiempo hasta producción": "Año 2",
        "Compatibilidad en patio": "Sí, usando variedades sin espina y espaldera",
        "Compatibilidad en maceta": "Limitado (raíz vigorosa; mejor en el suelo con estructura de contención)",
        "Horas de frío necesarias": "~700 horas bajo 7°C",
        "Temperatura mínima": "-12°C a -15°C planta reposo / 0°C flor",
        "Temperatura máxima": "32°C (con riego adecuado)",
        "Zonas recomendadas": "",
        "Observaciones": "Elegir siempre variedades sin espina para patio; es la baya de mayor rendimiento por planta del catálogo."
      },
      "riego": [
        {
          "etapa": "Reposo",
          "meses": "Jun-Ago",
          "freq": "Solo si suelo seco",
          "vol": "8-10 L/planta cada 15 días",
          "senal": "Sin hojas",
          "tip": "Planta muy resistente en reposo, pero raíz vigorosa igual sufre en sequía prolongada"
        },
        {
          "etapa": "Brotación",
          "meses": "Sep",
          "freq": "Cada 5-7 días",
          "vol": "10-12 L/planta",
          "senal": "Brotes nuevos vigorosos",
          "tip": "El crecimiento de la mora es explosivo: sin agua constante no logra su vigor característico"
        },
        {
          "etapa": "Floración-Cuaja",
          "meses": "Oct-Nov",
          "freq": "Cada 4-5 días",
          "vol": "12-15 L/planta",
          "senal": "Flores blancas, frutos verdes",
          "tip": "El agua sostiene la floración masiva típica de la especie; el déficit reduce fuertemente el cuajado"
        },
        {
          "etapa": "Cosecha",
          "meses": "Dic-Mar",
          "freq": "Cada 3-4 días",
          "vol": "12-15 L/planta",
          "senal": "Fruto negro brillante",
          "tip": "Fruto muy jugoso: riego irregular provoca frutos pequeños y ácidos"
        }
      ],
      "fert": [
        {
          "mes": "Ago",
          "fase": "Pre-brotación",
          "prod": "Compost + guano",
          "dosis": "3-4 kg/planta",
          "donde": "En la línea de plantación",
          "porque": "Impulsa el crecimiento vigoroso característico de la especie apenas rompe el reposo"
        },
        {
          "mes": "Sep-Oct",
          "fase": "Brotación-floración",
          "prod": "Nitrato de amonio",
          "dosis": "50 g/planta",
          "donde": "Al pie, regar después",
          "porque": "Sostiene el desarrollo de la masa foliar necesaria para la floración masiva"
        },
        {
          "mes": "Nov-Ene",
          "fase": "Cuaja-cosecha",
          "prod": "Nitrato de potasio",
          "dosis": "40-50 g/planta",
          "donde": "Junto al riego",
          "porque": "El potasio concentra azúcares en el fruto, clave para su sabor dulce característico"
        },
        {
          "mes": "Mar",
          "fase": "Postcosecha",
          "prod": "Compost",
          "dosis": "2-3 kg/planta",
          "donde": "En la línea",
          "porque": "Repone reservas para el rebrote vigoroso de la próxima temporada"
        }
      ],
      "san": [
        {
          "nombre": "Botrytis",
          "sintoma": "Pudrición gris del fruto maduro",
          "epoca": "Cosecha húmeda",
          "org": "Ventilación, cosecha frecuente",
          "quim": "Iprodione",
          "fisiologia": "Igual mecanismo que en frambuesa: humedad + fruto maduro"
        },
        {
          "nombre": "Roya",
          "sintoma": "Manchas anaranjadas en hojas",
          "epoca": "Primavera húmeda",
          "org": "Poda para ventilar, eliminar hojas afectadas",
          "quim": "Oxicloruro de cobre",
          "fisiologia": "Favorecida por humedad foliar"
        },
        {
          "nombre": "Mosca de la fruta",
          "sintoma": "Larvas dentro del fruto maduro",
          "epoca": "Diciembre-marzo",
          "org": "Trampas con vinagre/jugo",
          "quim": "Spinosad",
          "fisiologia": "Cosechar apenas madura evita oviposición"
        }
      ],
      "poda": [
        {
          "tipo": "Contención de vigor",
          "cuando": "Todo el año (activa)",
          "que": "Cortar brotes que escapan de la espaldera o invaden espacios vecinos",
          "herr": "Tijera de podar",
          "porque": "Es la especie más vigorosa del catálogo: sin contención invade rápidamente el huerto",
          "error": "No contener el crecimiento: la planta se vuelve inmanejable en 1-2 temporadas"
        },
        {
          "tipo": "Poda de renovación",
          "cuando": "Jun-Jul",
          "que": "Cortar a ras las cañas que ya fructificaron, dejar solo cañas nuevas del año",
          "herr": "Tijera + serrucho",
          "porque": "Al igual que la frambuesa, fructifica en caña del año anterior: renovar mantiene la producción alta",
          "error": "Dejar acumular cañas viejas improductivas"
        }
      ],
      "cal": [
        {
          "mes": "Enero",
          "etapa": "Cosecha",
          "riego": "Cada 3-4 días · 12-15 L/planta",
          "nutr": "Nitrato de potasio (40-50 g/planta)",
          "san": "Vigilar: Mosca de la fruta",
          "alerta": "Vigilar Mosca de la fruta"
        },
        {
          "mes": "Febrero",
          "etapa": "Cosecha",
          "riego": "Cada 3-4 días · 12-15 L/planta",
          "nutr": "Sin fertilización programada este mes",
          "san": "Vigilar: Mosca de la fruta",
          "alerta": "Vigilar Mosca de la fruta"
        },
        {
          "mes": "Marzo",
          "etapa": "Cosecha",
          "riego": "Cada 3-4 días · 12-15 L/planta",
          "nutr": "Compost (2-3 kg/planta)",
          "san": "Vigilar: Mosca de la fruta",
          "alerta": "Vigilar Mosca de la fruta"
        },
        {
          "mes": "Abril",
          "etapa": "Mantenimiento",
          "riego": "Riego de mantenimiento",
          "nutr": "Sin fertilización programada este mes",
          "san": "Sin problemas frecuentes este mes",
          "alerta": "Mantenimiento"
        },
        {
          "mes": "Mayo",
          "etapa": "Mantenimiento",
          "riego": "Riego de mantenimiento",
          "nutr": "Sin fertilización programada este mes",
          "san": "Sin problemas frecuentes este mes",
          "alerta": "Mantenimiento"
        },
        {
          "mes": "Junio",
          "etapa": "Reposo",
          "riego": "Solo si suelo seco · 8-10 L/planta cada 15 días",
          "nutr": "Sin fertilización programada este mes",
          "san": "Sin problemas frecuentes este mes",
          "alerta": "Reposo"
        },
        {
          "mes": "Julio",
          "etapa": "Reposo",
          "riego": "Solo si suelo seco · 8-10 L/planta cada 15 días",
          "nutr": "Sin fertilización programada este mes",
          "san": "Sin problemas frecuentes este mes",
          "alerta": "Reposo"
        },
        {
          "mes": "Agosto",
          "etapa": "Reposo",
          "riego": "Solo si suelo seco · 8-10 L/planta cada 15 días",
          "nutr": "Compost + guano (3-4 kg/planta)",
          "san": "Sin problemas frecuentes este mes",
          "alerta": "Reposo"
        },
        {
          "mes": "Septiembre",
          "etapa": "Brotación",
          "riego": "Cada 5-7 días · 10-12 L/planta",
          "nutr": "Nitrato de amonio (50 g/planta)",
          "san": "Sin problemas frecuentes este mes",
          "alerta": "Brotación"
        },
        {
          "mes": "Octubre",
          "etapa": "Floración-Cuaja",
          "riego": "Cada 4-5 días · 12-15 L/planta",
          "nutr": "Nitrato de amonio (50 g/planta)",
          "san": "Sin problemas frecuentes este mes",
          "alerta": "Floración-Cuaja"
        },
        {
          "mes": "Noviembre",
          "etapa": "Floración-Cuaja",
          "riego": "Cada 4-5 días · 12-15 L/planta",
          "nutr": "Nitrato de potasio (40-50 g/planta)",
          "san": "Sin problemas frecuentes este mes",
          "alerta": "Floración-Cuaja"
        },
        {
          "mes": "Diciembre",
          "etapa": "Cosecha",
          "riego": "Cada 3-4 días · 12-15 L/planta",
          "nutr": "Nitrato de potasio (40-50 g/planta)",
          "san": "Vigilar: Mosca de la fruta",
          "alerta": "Vigilar Mosca de la fruta"
        }
      ],
      "cos": {
        "Cuándo": "Dic-Mar",
        "Cómo saber": "Color negro uniforme y brillante, se desprende con un leve tirón",
        "Técnica": "Cosechar cada 3-4 días, con guantes si la variedad tiene espinas",
        "Postcosecha": "Muy perecible: refrigerar de inmediato, consumir en 2-3 días",
        "Rendimiento esperado": "3-8 kg/planta (la baya de mayor rendimiento del catálogo)"
      }
    },
    "fenologia": {
      "Norte": null,
      "Valparaíso-Aconcagua": null,
      "Santiago-RM": {
        "brotacion": "Sep",
        "floracion": "Oct",
        "cuaja": "Nov",
        "cos_ini": "Dic",
        "cos_fin": "Mar",
        "notas": "Buena producción en RM."
      },
      "Centro-Sur": {
        "brotacion": "Sep",
        "floracion": "Oct",
        "cuaja": "Nov",
        "cos_ini": "Dic",
        "cos_fin": "Mar",
        "notas": "Zona muy favorable (Maule-Biobío)."
      },
      "Transición": {
        "brotacion": "Sep",
        "floracion": "Oct",
        "cuaja": "Nov",
        "cos_ini": "Dic",
        "cos_fin": "Mar",
        "notas": "Excelente adaptación en Ñuble-Biobío."
      },
      "Sur": {
        "brotacion": "Sep-Oct",
        "floracion": "Nov",
        "cuaja": "Dic",
        "cos_ini": "Ene",
        "cos_fin": "Abr",
        "notas": "Muy buena adaptación en el sur."
      }
    },
    "consejos": [
      "El frutal más RÚSTICO de todos: tolera suelos pobres, sequía moderada y abandono relativo.",
      "Elige Thornfree o Triple Crown: sin espinas, se trabaja cómodo y rinde igual.",
      "Fruto negro BRILLANTE = listo. Negro OPACO = se pasó. Cosechar diariamente en temporada.",
      "Vigila Drosophila suzukii igual que en frambuesa: trampa de vinagre desde noviembre.",
      "Una planta adulta rinde 3-5 kg/año con mínimo manejo. Productividad muy alta para el esfuerzo."
    ]
  },
  "Naranjo": {
    "ficha": {
      "nc": "Citrus × sinensis",
      "gr": "Cítrico",
      "desc": {
        "Requerimiento hídrico": "Medio-Alto, constante",
        "Suelo": "Franco, buen drenaje",
        "pH del suelo": "6.0-7.0",
        "Exposición solar": "Sol pleno, protegido de heladas",
        "Época de plantación": "Primavera u otoño",
        "Distancia de plantación": "4-5 m",
        "Nivel de mantenimiento": "Bajo",
        "Tiempo hasta producción": "3-4 años",
        "Vida productiva": "30 – 50 años",
        "Compatibilidad en patio": "Sí",
        "Compatibilidad en maceta": "Sí, variedades compactas (maceta ≥60 L)",
        "Horas de frío necesarias": "No requiere / no aplica (especie subtropical o sin receso invernal)",
        "Temperatura mínima": "-2°C planta / -1°C fruto",
        "Temperatura máxima": "38°C",
        "Polinización": "Autofértil",
        "Variedades recomendadas": "Washington Navel (mesa), Valencia Late (jugo), Navelina",
        "Tamaño adulto": "4 – 6 metros",
        "Zonas recomendadas": "",
        "Observaciones": "El fruto puede permanecer semanas en el árbol sin dañarse tras madurar."
      },
      "riego": [
        {
          "etapa": "Primavera",
          "meses": "Sep-Nov",
          "freq": "Cada 7-10 días",
          "vol": "40 L",
          "senal": "Hojas brillantes",
          "tip": "Igual que limonero. Siempreverde necesita agua todo año"
        },
        {
          "etapa": "Verano",
          "meses": "Dic-Feb",
          "freq": "Cada 4-7 días",
          "vol": "60-80 L",
          "senal": "Hojas firmes",
          "tip": "Fruto llenándose de jugo. El naranjo es MÁS sensible al estrés hídrico que limonero"
        },
        {
          "etapa": "Otoño",
          "meses": "Mar-May",
          "freq": "Cada 10 días",
          "vol": "40 L",
          "senal": "Brillantes",
          "tip": "Frutos madurando. La naranja desarrolla color naranja con frío nocturno (los carotenoides se expresan cuando baja la temperatura)"
        },
        {
          "etapa": "Invierno",
          "meses": "Jun-Ago",
          "freq": "Cada 15 días",
          "vol": "30 L",
          "senal": "Firmes",
          "tip": "Cosecha de invierno. La naranja puede quedarse en el árbol semanas sin perder calidad"
        }
      ],
      "fert": [
        {
          "mes": "Sep",
          "fase": "Despertar",
          "prod": "Sulfato amonio + compost",
          "dosis": "200g + 5 kg",
          "donde": "Bajo copa",
          "porque": "Nitrógeno para hojas todo el año"
        },
        {
          "mes": "Oct-Nov",
          "fase": "Floración",
          "prod": "Sulfato amonio + foliar P-K-B",
          "dosis": "200g + 10g/20L",
          "donde": "Bajo copa + foliar",
          "porque": "El azahar (flor del naranjo) necesita boro para cuajar. Sin boro, las flores caen sin cuajar fruto"
        },
        {
          "mes": "Dic-Ene",
          "fase": "Crecimiento",
          "prod": "Nitrato potasio",
          "dosis": "250g",
          "donde": "Bajo copa",
          "porque": "Potasio = más jugo y más dulce"
        },
        {
          "mes": "Mar-Abr",
          "fase": "Maduración",
          "prod": "Sulpomag",
          "dosis": "200g",
          "donde": "Bajo copa",
          "porque": "Magnesio para clorofila + potasio para dulzor. La relación azúcar/ácido define el sabor de la naranja"
        }
      ],
      "san": [
        {
          "nombre": "Cochinilla",
          "sintoma": "Costras en hojas",
          "epoca": "Todo año",
          "org": "Aceite mineral mensual",
          "quim": "Buprofezin",
          "fisiologia": "Ver limonero: mismo mecanismo"
        },
        {
          "nombre": "Pulgón",
          "sintoma": "Brotes enrollados",
          "epoca": "Primavera",
          "org": "Jabón potásico",
          "quim": "Imidacloprid",
          "fisiologia": "Transmite virus Tristeza de los cítricos (CTV)"
        },
        {
          "nombre": "Mosca blanca",
          "sintoma": "Polvo blanco bajo hojas",
          "epoca": "Verano",
          "org": "Neem",
          "quim": "Buprofezin",
          "fisiologia": "Succionan savia por envés. Producen melaza → fumagina (hongo negro que tapa la fotosíntesis)"
        },
        {
          "nombre": "Minador",
          "sintoma": "Galerías plateadas",
          "epoca": "Primavera-verano",
          "org": "Neem",
          "quim": "Abamectina",
          "fisiologia": "Ver limonero"
        },
        {
          "nombre": "Phytophthora",
          "sintoma": "Goma tronco",
          "epoca": "Suelos húmedos",
          "org": "Drenaje",
          "quim": "Fosetil-Al",
          "fisiologia": "Ver limonero. NO regar tronco"
        }
      ],
      "poda": [
        {
          "tipo": "Formación",
          "cuando": "Año 1-3",
          "que": "Copa redondeada, eliminar mellizos",
          "herr": "Tijera",
          "porque": "Igual que limonero",
          "error": "Poco manejo"
        },
        {
          "tipo": "Limpieza",
          "cuando": "Sep o Mar",
          "que": "Secas, chupones, ramas bajas",
          "herr": "Tijera + serrucho",
          "porque": "Mismos principios",
          "error": "No necesita mucha poda"
        }
      ],
      "cal": [
        {
          "mes": "Enero",
          "etapa": "Engrose / Inicio maduración",
          "riego": "Cada 10-14 días",
          "nutr": "Ninguna",
          "san": "Chanchito, Cochinilla",
          "alerta": "Navels iniciando color naranja"
        },
        {
          "mes": "Febrero",
          "etapa": "Maduración (Washington Navel)",
          "riego": "Cada 10-14 días",
          "nutr": "Sulfato de potasio",
          "san": "Mosca mediterránea",
          "alerta": "Washington Navel lista para cosechar"
        },
        {
          "mes": "Marzo",
          "etapa": "Cosecha plena Navel",
          "riego": "Cada 10-14 días",
          "nutr": "Ninguna",
          "san": "Mosca mediterránea",
          "alerta": "Mejor dulzor: azúcar máximo"
        },
        {
          "mes": "Abril",
          "etapa": "Cosecha tardía / Post-cosecha",
          "riego": "Cada 10-14 días",
          "nutr": "Urea 150 g",
          "san": "Chanchito",
          "alerta": "Valencia Late empieza a madurar"
        },
        {
          "mes": "Mayo",
          "etapa": "Cosecha Valencia Late",
          "riego": "Cada 7-10 días",
          "nutr": "NPK 15-15-15",
          "san": "Minador, Trips",
          "alerta": "Floración para nueva temporada"
        },
        {
          "mes": "Junio",
          "etapa": "Cuaje / Inicio engrose",
          "riego": "Cada 7 días",
          "nutr": "Nitrato de calcio",
          "san": "Cochinilla",
          "alerta": "Poda post-cosecha"
        },
        {
          "mes": "Julio",
          "etapa": "Engrose frutos nuevos",
          "riego": "Cada 5-7 días",
          "nutr": "Nitrato de potasio",
          "san": "Minador, Chanchito",
          "alerta": "Alta demanda hídrica en calor"
        },
        {
          "mes": "Agosto",
          "etapa": "Engrose / Nueva floración",
          "riego": "Cada 5-7 días",
          "nutr": "NPK 15-15-15",
          "san": "Minador, Trips",
          "alerta": "Posible segunda floración"
        },
        {
          "mes": "Septiembre",
          "etapa": "Floración / Cuaje",
          "riego": "Cada 7 días",
          "nutr": "Nitrato de calcio",
          "san": "Minador, Chanchito",
          "alerta": "Cuaje principal de temporada"
        },
        {
          "mes": "Octubre",
          "etapa": "Cuaje / Engrose temprano",
          "riego": "Cada 7-10 días",
          "nutr": "Nitrato de potasio",
          "san": "Chanchito, Cochinilla",
          "alerta": "Frutos cuajando bien"
        },
        {
          "mes": "Noviembre",
          "etapa": "Engrose",
          "riego": "Cada 10-14 días",
          "nutr": "Nitrato de potasio",
          "san": "Chanchito, Trips",
          "alerta": "Inicio de color en tempranas"
        },
        {
          "mes": "Diciembre",
          "etapa": "Engrose / Pre-maduración",
          "riego": "Cada 10-14 días",
          "nutr": "Ninguna",
          "san": "Cochinilla, Mosca mediterránea",
          "alerta": "Navels ganando color naranja"
        }
      ],
      "cos": {
        "Cuándo": "May a Oct según variedad. W. Navel: may-jul (invierno). Valencia: ago-oct (primavera). La naranja puede quedarse en el árbol semanas",
        "Cómo saber": "Color naranja COMPLETO e intenso. Dulce al probar. El color se desarrolla con frío nocturno: en zonas calurosas puede estar madura pero verde",
        "Técnica": "Tijera o girar. NO tirar",
        "Postcosecha": "Mesa: 2-3 semanas. Refri: 1-2 meses. Naranjas aguantan mucho",
        "Rendimiento esperado": "80-300 kg/árbol adulto"
      }
    },
    "fenologia": {
      "Norte": {
        "brotacion": "Todo año",
        "floracion": "Sep-Oct",
        "cuaja": "Oct-Nov",
        "cos_ini": "May",
        "cos_fin": "Oct",
        "notas": "Excelente. Azahar perfuma todo. W. Navel: may-jul."
      },
      "Valparaíso-Aconcagua": {
        "brotacion": "Todo año",
        "floracion": "Sep-Oct",
        "cuaja": "Oct-Nov",
        "cos_ini": "May",
        "cos_fin": "Sep",
        "notas": "Quillota 258 ha (CIREN). W. Navel y Valencia."
      },
      "Santiago-RM": {
        "brotacion": "Todo año",
        "floracion": "Sep-Oct",
        "cuaja": "Oct-Nov",
        "cos_ini": "Jun",
        "cos_fin": "Oct",
        "notas": "Microclimas protegidos. Más sensible al frío que limonero."
      },
      "Centro-Sur": {
        "brotacion": "Todo año",
        "floracion": "Oct",
        "cuaja": "Nov",
        "cos_ini": "Jun",
        "cos_fin": "Oct",
        "notas": "Solo Lago Rapel y microclimas. Muy limitado."
      },
      "Transición": null,
      "Sur": null
    },
    "consejos": [
      "La flor del naranjo (azahar) perfuma todo el jardín en primavera.",
      "W. Navel: mejor para mesa, sin pepas. Valencia: mejor para jugo (cosecha tardía ago-oct).",
      "El color naranja se desarrolla con frío nocturno: en zonas calurosas puede madurar pero quedar verde.",
      "Más sensible al frío que el limonero: -2°C ya produce daño. Proteger de heladas.",
      "La naranja puede quedarse semanas en el árbol sin perder calidad."
    ]
  },
  "Nectarino": {
    "ficha": {
      "nc": "Prunus persica var. nucipersica",
      "gr": "Carozo",
      "desc": {
        "Requerimiento hídrico": "Alto",
        "Suelo": "Franco-arenoso, profundo, buen drenaje",
        "pH del suelo": "6.0-6.8",
        "Exposición solar": "Sol pleno",
        "Época de plantación": "Jun-Ago (reposo)",
        "Distancia de plantación": "4-5 m",
        "Nivel de mantenimiento": "Medio (igual que duraznero)",
        "Tiempo hasta producción": "2-3 años",
        "Vida productiva": "15 – 20 años",
        "Compatibilidad en patio": "Sí",
        "Compatibilidad en maceta": "Limitado (var. enana, maceta ≥100 L)",
        "Horas de frío necesarias": "400-800 horas bajo 7°C",
        "Temperatura mínima": "-15°C planta reposo / -3°C flor, -5°C planta",
        "Temperatura máxima": "35°C",
        "Polinización": "Autofértil en su mayoría",
        "Variedades recomendadas": "Fantasia, Red Gold, Flavortop, Arctic Star",
        "Tamaño adulto": "4 – 5 metros",
        "Zonas recomendadas": "",
        "Observaciones": "Piel lisa, más sensible a daño de arañita roja que duraznero."
      },
      "riego": [
        {
          "etapa": "Brotación",
          "meses": "Sep",
          "freq": "Cada 7-10 días",
          "vol": "20-30 L",
          "senal": "Hojas brotando",
          "tip": "Igual que duraznero. La diferencia es que el nectarino NO tiene pelusa: su piel lisa lo hace más sensible a golpe de sol y deshidratación"
        },
        {
          "etapa": "Floración",
          "meses": "Oct",
          "freq": "Cada 5-7 días",
          "vol": "30-40 L",
          "senal": "Flores rosadas",
          "tip": "No mojar flores. El nectarino es genéticamente idéntico al duraznero, solo difiere en el gen de la pelusa (es un gen recesivo)"
        },
        {
          "etapa": "Cuaja",
          "meses": "Oct-Nov",
          "freq": "Cada 5 días",
          "vol": "40-50 L",
          "senal": "Frutitos verdes",
          "tip": "Crítico: sin agua, aborta frutos igual que duraznero"
        },
        {
          "etapa": "Crecimiento",
          "meses": "Nov-Dic",
          "freq": "Cada 3-5 días",
          "vol": "50-70 L",
          "senal": "Creciendo rápido",
          "tip": "Piel sin pelusa = mayor pérdida de agua por transpiración cuticular. Necesita más riego que duraznero en días calurosos"
        },
        {
          "etapa": "Maduración",
          "meses": "Dic-Feb",
          "freq": "Cada 3-4 días",
          "vol": "60-80 L",
          "senal": "Coloreando",
          "tip": "Reducir 10 días antes. Piel lisa muestra mejor el color (rojo/amarillo) que en duraznero"
        },
        {
          "etapa": "Postcosecha",
          "meses": "Feb-Abr",
          "freq": "Cada 7-10 días",
          "vol": "30-40 L",
          "senal": "Hojas activas",
          "tip": "Igual que duraznero: reservas para próximo año"
        },
        {
          "etapa": "Reposo",
          "meses": "May-Ago",
          "freq": "Solo si seco",
          "vol": "Mínimo",
          "senal": "Sin hojas",
          "tip": "Mínimo"
        }
      ],
      "fert": [
        {
          "mes": "Ago",
          "fase": "Pre-brotación",
          "prod": "Compost + salitre",
          "dosis": "5 kg + 200g",
          "donde": "Bajo copa",
          "porque": "Mismo que duraznero. Ver ficha Duraznero Bol. INIA 373"
        },
        {
          "mes": "Sep",
          "fase": "Brotación",
          "prod": "Sulfato amonio",
          "dosis": "150g",
          "donde": "Bajo copa",
          "porque": "Nitrógeno para clorofila y crecimiento"
        },
        {
          "mes": "Oct",
          "fase": "Floración-cuaja",
          "prod": "Foliar P-K",
          "dosis": "10g/20L",
          "donde": "Pulverizar",
          "porque": "Fósforo y potasio para división celular y cuaja"
        },
        {
          "mes": "Nov",
          "fase": "Crecimiento",
          "prod": "Nitrato potasio",
          "dosis": "200g",
          "donde": "Bajo copa",
          "porque": "Potasio = frutos grandes. Transporta azúcares"
        },
        {
          "mes": "Dic",
          "fase": "Llenado",
          "prod": "Sulpomag",
          "dosis": "150g",
          "donde": "En riego",
          "porque": "Magnesio para clorofila, potasio para dulzor"
        },
        {
          "mes": "Ene",
          "fase": "Maduración",
          "prod": "NO fertilizar",
          "dosis": "—",
          "donde": "—",
          "porque": "N ahora = frutos blandos"
        },
        {
          "mes": "Feb-Mar",
          "fase": "Postcosecha",
          "prod": "Compost + superfosfato",
          "dosis": "5 kg + 200g",
          "donde": "Bajo copa",
          "porque": "Reservas raíces"
        },
        {
          "mes": "Jun-Jul",
          "fase": "Reposo",
          "prod": "Cal si pH bajo",
          "dosis": "1-2 kg",
          "donde": "Esparcir",
          "porque": "Solo si necesario"
        }
      ],
      "san": [
        {
          "nombre": "Cloca (Taphrina deformans)",
          "sintoma": "Hojas arrugadas rojas",
          "epoca": "Brotación",
          "org": "Caldo bordelés",
          "quim": "Oxicloruro cobre",
          "fisiologia": "El nectarino es MÁS sensible a cloca que el duraznero. El hongo se activa con lluvia+frío en brotación. Las esporas infectan hojas jóvenes que se deforman. PREVENIR en julio-agosto"
        },
        {
          "nombre": "Oidio",
          "sintoma": "Polvo blanco hojas y frutos",
          "epoca": "Oct-Dic",
          "org": "Azufre mojable",
          "quim": "Penconazol",
          "fisiologia": "El hongo crece sobre la epidermis (superficie) de la hoja, alimentándose de las células externas. Piel lisa del nectarino lo hace más visible"
        },
        {
          "nombre": "Monilia",
          "sintoma": "Frutos pudridos",
          "epoca": "Dic-cosecha",
          "org": "Caldo sulfocálcico",
          "quim": "Iprodione",
          "fisiologia": "Ver ciruelo: mismo mecanismo. Peor en nectarino por piel lisa (sin la barrera de pelusa)"
        },
        {
          "nombre": "Mosca fruta",
          "sintoma": "Pinchaduras y larvas",
          "epoca": "Dic-Feb",
          "org": "Trampas vinagre",
          "quim": "Spinosad",
          "fisiologia": "Piel lisa = más fácil para la mosca perforar con su ovipositor que en duraznero con pelusa"
        },
        {
          "nombre": "Arañita roja",
          "sintoma": "Puntos amarillos en hojas",
          "epoca": "Verano caluroso",
          "org": "Aceite neem",
          "quim": "Abamectina",
          "fisiologia": "El ácaro succiona contenido celular de hojas con su estilete. Hojas pierden clorofila (verde → amarillo). Menos clorofila = menos fotosíntesis = menos azúcar para frutos"
        }
      ],
      "poda": [
        {
          "tipo": "Formación",
          "cuando": "Jun-Jul",
          "que": "Copa abierta, idéntico a duraznero",
          "herr": "Tijera + serrucho",
          "porque": "Mismo principio: luz al centro para colorear frutos y prevenir hongos",
          "error": "Centro debe ser hueco"
        },
        {
          "tipo": "Producción",
          "cuando": "Jun-Jul",
          "que": "Renovar 30% madera. Acortar ramas a 50 cm",
          "herr": "Tijera + serrucho",
          "porque": "Nectarino produce en madera del año anterior, IGUAL que duraznero. Bol. INIA 373 aplica para ambos",
          "error": "Podar mucho o poco son errores"
        },
        {
          "tipo": "Raleo",
          "cuando": "Nov (frutos 2 cm)",
          "que": "Uno cada 15 cm",
          "herr": "A mano",
          "porque": "Nectarino tiende a cargar muchos frutos chicos. Ralear fuerte mejora calibre. Sin raleo el mercado castiga el precio (fruta chica no se vende)",
          "error": "Sin raleo = chicos y alternancia"
        }
      ],
      "cal": [
        {
          "mes": "Enero",
          "etapa": "Maduración / Cosecha",
          "riego": "Cada 5 días",
          "nutr": "Sulfato de potasio",
          "san": "Mosca fruta, Monilia",
          "alerta": "Cosechar cuando cede a la presión"
        },
        {
          "mes": "Febrero",
          "etapa": "Cosecha plena",
          "riego": "Reducir antes cosecha",
          "nutr": "Compost postcosecha",
          "san": "Monilia",
          "alerta": "Revisar diariamente en calor"
        },
        {
          "mes": "Marzo",
          "etapa": "Postcosecha",
          "riego": "Cada 10-14 días",
          "nutr": "Compost 10-15 kg",
          "san": "Revisión general",
          "alerta": "Aplicar urea foliar postcosecha"
        },
        {
          "mes": "Abril",
          "etapa": "Inicio reposo",
          "riego": "Solo si seco",
          "nutr": "Ninguna",
          "san": "Caldo bordelés",
          "alerta": "Preparar para reposo"
        },
        {
          "mes": "Mayo",
          "etapa": "Reposo invernal",
          "riego": "Mínimo",
          "nutr": "Ninguna",
          "san": "Aceite mineral",
          "alerta": "Conteo horas de frío"
        },
        {
          "mes": "Junio",
          "etapa": "Reposo pleno",
          "riego": "Mínimo",
          "nutr": "Superfosfato",
          "san": "Inspección escamas",
          "alerta": "Poda de producción"
        },
        {
          "mes": "Julio",
          "etapa": "Reposo / Poda",
          "riego": "Mínimo",
          "nutr": "Ninguna",
          "san": "Revisión cancros",
          "alerta": "Finalizar poda"
        },
        {
          "mes": "Agosto",
          "etapa": "Pre-brotación",
          "riego": "Retomar",
          "nutr": "Urea 150-200 g",
          "san": "Caldo bordelés",
          "alerta": "Vigilar heladas tardías"
        },
        {
          "mes": "Septiembre",
          "etapa": "Brotación / Floración",
          "riego": "Cada 7-10 días",
          "nutr": "NPK 15-15-15",
          "san": "Taphrina, Áfidos",
          "alerta": "Inicio protección monilia"
        },
        {
          "mes": "Octubre",
          "etapa": "Cuaje",
          "riego": "Cada 5-7 días",
          "nutr": "Nitrato de calcio",
          "san": "Oídio, Trips",
          "alerta": "Raleo a los 30-40 días"
        },
        {
          "mes": "Noviembre",
          "etapa": "Engrose",
          "riego": "Cada 4-5 días",
          "nutr": "Nitrato de potasio",
          "san": "Oídio, Mosca fruta",
          "alerta": "Instalar trampas mosca"
        },
        {
          "mes": "Diciembre",
          "etapa": "Pre-maduración",
          "riego": "Cada 4-5 días",
          "nutr": "Nitrato de potasio",
          "san": "Mosca fruta",
          "alerta": "Inicio color en variedades tempranas"
        }
      ],
      "cos": {
        "Cuándo": "Dic a Feb según variedad. Fantasia y Independence: ene. Big Top: feb",
        "Cómo saber": "Color amarillo-rojo intenso brillante, suaviza al tacto, aroma dulce. Piel LISA y brillante",
        "Técnica": "Tomar con toda la mano y girar. NO tirar. Cosechar 1-2 días antes de madurez completa: la piel lisa se daña fácil",
        "Postcosecha": "Mesa: 2-3 días. Refri 0°C: 2 semanas. Más delicado que duraznero por falta de pelusa protectora",
        "Rendimiento esperado": "30-80 kg/árbol adulto"
      }
    },
    "fenologia": {
      "Norte": {
        "brotacion": "Jul-Ago",
        "floracion": "Ago",
        "cuaja": "Sep",
        "cos_ini": "Nov",
        "cos_fin": "Ene",
        "notas": "Variedades bajo frío. Riego obligatorio."
      },
      "Valparaíso-Aconcagua": {
        "brotacion": "Ago",
        "floracion": "Ago-Sep",
        "cuaja": "Sep",
        "cos_ini": "Dic",
        "cos_fin": "Feb",
        "notas": "Interior viable. Fantasia, Independence."
      },
      "Santiago-RM": {
        "brotacion": "Ago-Sep",
        "floracion": "Sep",
        "cuaja": "Sep-Oct",
        "cos_ini": "Dic",
        "cos_fin": "Feb",
        "notas": "Manejo idéntico al duraznero (Bol. INIA 373)."
      },
      "Centro-Sur": {
        "brotacion": "Sep",
        "floracion": "Sep",
        "cuaja": "Oct",
        "cos_ini": "Dic",
        "cos_fin": "Mar",
        "notas": "O'Higgins concentra producción. Big Top: feb."
      },
      "Transición": {
        "brotacion": "Sep",
        "floracion": "Sep-Oct",
        "cuaja": "Oct",
        "cos_ini": "Ene",
        "cos_fin": "Mar",
        "notas": "Marginal. Pocas plantaciones. Alta presión hongos."
      },
      "Sur": null
    },
    "consejos": [
      "El nectarino ES un duraznero sin pelusa: todo el manejo del Bol. INIA 373 aplica.",
      "Más sensible a cloca que el durazno: cobre preventivo en julio-agosto es OBLIGATORIO.",
      "Piel lisa se daña más fácil: cosechar con cuidado y no apilar en el cajón.",
      "Raleo más intenso que en durazno: el mercado exige calibre grande.",
      "Fantasia y Independence: pulpa amarilla aromática. Arctic Star: pulpa blanca dulce."
    ]
  },
  "Nogal": {
    "ficha": {
      "nc": "Juglans regia",
      "gr": "Fruto seco",
      "desc": {
        "Requerimiento hídrico": "Alto (árbol grande, alta transpiración en verano)",
        "Suelo": "Franco profundo (>1.5 m), muy buen drenaje",
        "pH del suelo": "6.0-7.5",
        "Exposición solar": "Sol pleno, requiere mucho espacio",
        "Época de plantación": "Jun-Ago (reposo)",
        "Distancia de plantación": "8-10 m (árbol grande, no ideal para patio pequeño)",
        "Nivel de mantenimiento": "Bajo-Medio, pero exige mucho espacio",
        "Tiempo hasta producción": "5-7 años",
        "Vida productiva": "50 – 100+ años",
        "Compatibilidad en patio": "Limitado (solo patios/parcelas grandes)",
        "Compatibilidad en maceta": "No",
        "Horas de frío necesarias": "700-1500 horas bajo 7°C",
        "Temperatura mínima": "-18°C planta reposo / -1°C flor",
        "Temperatura máxima": "32°C",
        "Polinización": "Monoico (flores masculinas y femeninas en el mismo árbol); polinización cruzada mejora producción",
        "Variedades recomendadas": "Chandler, Franquette, Hartley, Howard",
        "Tamaño adulto": "10 – 25 metros (puede controlarse con poda)",
        "Zonas recomendadas": "",
        "Observaciones": "Efecto alelopático (juglona): inhibe cultivos cercanos, sembrar lejos de hortalizas."
      },
      "riego": [
        {
          "etapa": "Brotación",
          "meses": "Sep-Oct",
          "freq": "Cada 10-15 días",
          "vol": "40-60 L",
          "senal": "Hojas saliendo",
          "tip": "Nogal tiene raíz PIVOTANTE profunda (1-2 m). Necesita suelo profundo. Riego debe mojar hasta 60-80 cm de profundidad"
        },
        {
          "etapa": "Floración",
          "meses": "Oct",
          "freq": "Cada 10 días",
          "vol": "50-60 L",
          "senal": "Flores (amentos) pequeñas",
          "tip": "Nogal tiene flores masculinas (amentos colgantes) y femeninas (en punta de ramas) SEPARADAS. Necesita viento para polinización"
        },
        {
          "etapa": "Crecimiento fruto",
          "meses": "Nov-Dic",
          "freq": "Cada 7-10 días",
          "vol": "80-120 L",
          "senal": "Nueces verdes creciendo",
          "tip": "Define TAMAÑO de la nuez. El pericarpio (cáscara verde) se llena de agua y protege la nuez interna"
        },
        {
          "etapa": "Llenado nuez",
          "meses": "Ene-Feb",
          "freq": "Cada 5-7 días",
          "vol": "100-150 L",
          "senal": "Nueces verdes llenando",
          "tip": "ETAPA MÁS CRÍTICA: la almendra dentro de la cáscara se está llenando de aceite y proteína. Si falta agua AHORA, la nuez queda VACÍA"
        },
        {
          "etapa": "Maduración",
          "meses": "Mar-Abr",
          "freq": "Cada 7-10 días",
          "vol": "80 L",
          "senal": "Cáscara verde se abre",
          "tip": "Reducir antes cosecha. La cáscara verde (pericarpio) se parte naturalmente cuando la nuez está lista"
        },
        {
          "etapa": "Postcosecha",
          "meses": "Abr-May",
          "freq": "Cada 15 días",
          "vol": "50 L",
          "senal": "Hojas activas",
          "tip": "Reservas. El nogal almacena almidón en raíces gruesas para el próximo año"
        }
      ],
      "fert": [
        {
          "mes": "Ago",
          "fase": "Pre-brotación",
          "prod": "Compost + salitre",
          "dosis": "10 kg + 500g",
          "donde": "Bajo copa (amplia!)",
          "porque": "Nogal es árbol GRANDE: necesita más que frutales chicos. La copa puede tener 8-10 m de diámetro, fertilizar toda esa área"
        },
        {
          "mes": "Sep-Oct",
          "fase": "Brotación-floración",
          "prod": "Foliar boro + zinc",
          "dosis": "5g B + 5g Zn / 20L",
          "donde": "Pulverizar",
          "porque": "BORO y ZINC son CRÍTICOS para nogal (Bol. INIA 454). El boro permite formación del tubo polínico. El zinc activa enzimas de crecimiento (auxinas). Sin zinc: hojas chicas en roseta"
        },
        {
          "mes": "Nov",
          "fase": "Crecimiento",
          "prod": "Nitrato amonio",
          "dosis": "500g",
          "donde": "Bajo copa",
          "porque": "Nitrógeno para el enorme follaje del nogal"
        },
        {
          "mes": "Dic-Ene",
          "fase": "Llenado",
          "prod": "Nitrato potasio",
          "dosis": "500g",
          "donde": "Bajo copa",
          "porque": "Potasio transporta los ácidos grasos (aceite) hacia la almendra. Una buena nuez tiene 60%+ de aceite. Potasio = nuez llena de aceite"
        },
        {
          "mes": "Feb",
          "fase": "Pre-maduración",
          "prod": "Sulpomag",
          "dosis": "300g",
          "donde": "Bajo copa",
          "porque": "K+Mg para cáscara firme y almendra bien terminada"
        },
        {
          "mes": "Abr-May",
          "fase": "Postcosecha",
          "prod": "Compost + superfosfato",
          "dosis": "10 kg + 400g",
          "donde": "Bajo copa",
          "porque": "Fósforo para raíces. Las raíces del nogal pueden extenderse 2x el ancho de la copa"
        }
      ],
      "san": [
        {
          "nombre": "Peste negra (Xanthomonas arboricola pv. juglandis)",
          "sintoma": "Manchas negras hundidas en nueces verdes, hojas y amentos",
          "epoca": "Primavera lluviosa",
          "org": "Cobre preventivo en brotación y pre-floración",
          "quim": "Cobre agrícola",
          "fisiologia": "Agroseguros: enfermedad MÁS importante del nogal en Chile. La bacteria se activa con lluvia+temperatura templada. Las esporas se dispersan con gotas de lluvia. Aplicar cobre ANTES de lluvias de primavera"
        },
        {
          "nombre": "Polilla del nogal (Cydia pomonella)",
          "sintoma": "Gusano dentro de la nuez, excremento marrón",
          "epoca": "Dic-Mar",
          "org": "Trampas feromona desde nov",
          "quim": "Spinosad",
          "fisiologia": "Misma especie que ataca manzano (carpocapsa). La polilla pone huevos en la nuez; la larva entra y come la almendra. Sin trampas pierde 30-50%"
        },
        {
          "nombre": "Pulgón del nogal (Chromaphis juglandicola)",
          "sintoma": "Melaza pegajosa bajo hojas, fumagina negra",
          "epoca": "Oct-Dic",
          "org": "Jabón potásico",
          "quim": "Imidacloprid",
          "fisiologia": "Agroseguros: detectado en Chile 2008-2009 en Valparaíso, esparcido a O'Higgins. Succiona savia, excreta melaza que atrae fumagina"
        },
        {
          "nombre": "Arañita roja",
          "sintoma": "Hojas bronceadas con polvo fino",
          "epoca": "Verano caluroso",
          "org": "Aceite neem + lavados agua",
          "quim": "Abamectina",
          "fisiologia": "Ácaro que succiona contenido de células foliares. Hojas pierden verde → amarillo → bronceado. Predadores naturales: Amblyseius californicus"
        }
      ],
      "poda": [
        {
          "tipo": "Formación (año 1-5)",
          "cuando": "Jul-Ago",
          "que": "Eje central con pisos de ramas separados 80 cm",
          "herr": "Serrucho (ramas gruesas!)",
          "porque": "El nogal es un árbol GRANDE que necesita estructura sólida. Un eje central fuerte soporta el peso de la copa. Sin estructura, ramas se quiebran con viento y peso de cosecha",
          "error": "No cortar eje central hasta alcanzar altura deseada (5-6 m)"
        },
        {
          "tipo": "Producción",
          "cuando": "Jul-Ago",
          "que": "Aclarar copa: más luz interior. Sacar chupones, secas, cruzadas",
          "herr": "Serrucho + sierra",
          "porque": "Bol. INIA 454: la luz interior es esencial para calidad de nuez. Nueces en sombra tienen cáscara oscura y menos aceite",
          "error": "No cortar ramas gruesas principales: el nogal cicatriza MUY lento y entra Armillaria"
        }
      ],
      "cal": [
        {
          "mes": "Enero",
          "etapa": "Llenado del fruto",
          "riego": "Cada 10-14 días",
          "nutr": "Nitrato de potasio",
          "san": "Antracnosis",
          "alerta": "Periodo crítico para calidad del fruto"
        },
        {
          "mes": "Febrero",
          "etapa": "Maduración temprana",
          "riego": "Cada 14-20 días",
          "nutr": "Ninguna",
          "san": "Antracnosis",
          "alerta": "Cáscara endureciendo"
        },
        {
          "mes": "Marzo",
          "etapa": "Cosecha (variedades tempranas)",
          "riego": "Reducir",
          "nutr": "Sulfato de potasio",
          "san": "Ninguna",
          "alerta": "Pelón se abre espontáneamente"
        },
        {
          "mes": "Abril",
          "etapa": "Cosecha plena / Post-cosecha",
          "riego": "Cada 20-30 días",
          "nutr": "Compost 20-30 kg",
          "san": "Revisión",
          "alerta": "Sacudir o varear el árbol"
        },
        {
          "mes": "Mayo",
          "etapa": "Post-cosecha / Inicio reposo",
          "riego": "Reducir",
          "nutr": "Ninguna",
          "san": "Ninguna",
          "alerta": "El nogal pierde hojas tardíamente"
        },
        {
          "mes": "Junio",
          "etapa": "Reposo",
          "riego": "Mínimo",
          "nutr": "Superfosfato",
          "san": "Inspeccion cancros",
          "alerta": "Poda si está sin hojas"
        },
        {
          "mes": "Julio",
          "etapa": "Reposo / Poda",
          "riego": "Mínimo",
          "nutr": "Ninguna",
          "san": "Ninguna",
          "alerta": "Poda de mantenimiento"
        },
        {
          "mes": "Agosto",
          "etapa": "Pre-brotación",
          "riego": "Retomar",
          "nutr": "Urea 300-500 g + Zinc foliar",
          "san": "Caldo bordelés en brotación",
          "alerta": "El nogal brota tarde: esperar"
        },
        {
          "mes": "Septiembre",
          "etapa": "Brotación tardía",
          "riego": "Cada 14-20 días",
          "nutr": "NPK 15-15-15",
          "san": "Bacteriosis en brotes",
          "alerta": "ALERTA HELADAS: muy sensible en brotación"
        },
        {
          "mes": "Octubre",
          "etapa": "Floración / Cuaje",
          "riego": "Cada 10-14 días",
          "nutr": "Nitrato de calcio",
          "san": "Bacteriosis, Áfidos",
          "alerta": "Polinización por viento"
        },
        {
          "mes": "Noviembre",
          "etapa": "Engrose",
          "riego": "Cada 10-14 días",
          "nutr": "Ninguna",
          "san": "Bacteriosis, Antracnosis",
          "alerta": "Frutos en desarrollo activo"
        },
        {
          "mes": "Diciembre",
          "etapa": "Engrose / Llenado",
          "riego": "Cada 10-14 días",
          "nutr": "Ninguna",
          "san": "Antracnosis si llueve",
          "alerta": "Frutos completando cáscara"
        }
      ],
      "cos": {
        "Cuándo": "Mar a May. ViLab: maduración marzo, cosecha abril. Zona sur: abril-mayo",
        "Cómo saber": "Cáscara verde (pericarpio) se abre naturalmente y la nuez cae o suelta al sacudir la rama",
        "Técnica": "Sacudir ramas con vara larga o máquina sacudidora (Chilenut: mecanización reemplaza apaleo). Recoger del suelo RÁPIDO (si se moja, se enmohece)",
        "Postcosecha": "Secar al sol 5-7 días en mallas elevadas. Guardar en lugar seco y ventilado: duran 6-12 meses. Humedad > 8% = moho",
        "Rendimiento esperado": "30-80 kg nuez con cáscara/árbol adulto. Chilenut: producción nacional estimada 200.000 ton 2024"
      }
    },
    "fenologia": {
      "Norte": {
        "brotacion": "Ago-Sep",
        "floracion": "Sep",
        "cuaja": "Oct",
        "cos_ini": "Mar",
        "cos_fin": "Abr",
        "notas": "Coquimbo viable: Illapel y Salamanca (Bol. INIA 454)."
      },
      "Valparaíso-Aconcagua": {
        "brotacion": "Sep",
        "floracion": "Sep-Oct",
        "cuaja": "Oct",
        "cos_ini": "Mar",
        "cos_fin": "Abr",
        "notas": "Valparaíso 6.306 ha (ODEPA). Chandler es la variedad líder."
      },
      "Santiago-RM": {
        "brotacion": "Sep",
        "floracion": "Sep-Oct",
        "cuaja": "Oct",
        "cos_ini": "Mar",
        "cos_fin": "Abr",
        "notas": "RM concentra 15.521 ha, mayor sup. nacional (ODEPA)."
      },
      "Centro-Sur": {
        "brotacion": "Sep",
        "floracion": "Oct",
        "cuaja": "Oct-Nov",
        "cos_ini": "Mar",
        "cos_fin": "May",
        "notas": "O'Higgins 7.785 ha, Maule 8.928 ha. ViLab: cosecha abr."
      },
      "Transición": {
        "brotacion": "Sep-Oct",
        "floracion": "Oct",
        "cuaja": "Nov",
        "cos_ini": "Abr",
        "cos_fin": "May",
        "notas": "Ñuble-Biobío 12.800 ha (Chilenut 2025). Riesgo peste negra."
      },
      "Sur": {
        "brotacion": "Oct",
        "floracion": "Oct-Nov",
        "cuaja": "Nov",
        "cos_ini": "Abr",
        "cos_fin": "May",
        "notas": "Araucanía: zona emergente. Muy tardío. Riesgo bacteriosis."
      }
    },
    "consejos": [
      "Boro y zinc foliares en octubre = práctica MÁS IMPORTANTE para calidad de nuez (Bol. INIA 454).",
      "NECESITA polinizador: Chandler necesita Franquette o Serr cerca. Verificar con el vivero.",
      "Secar bien antes de guardar: húmedas se enmohecen y producen aflatoxinas (tóxicas).",
      "Nogal produce JUGLONA: NO plantar hortalizas bajo la copa (les es tóxica).",
      "Si la nuez está vacía o negra: faltó agua en enero-febrero (etapa de llenado).",
      "Árbol generacional: produce 100+ años. RM concentra 15.521 ha (ODEPA)."
    ]
  },
  "Níspero Japonés": {
    "ficha": {
      "nc": "Eriobotrya japonica",
      "gr": "Otros (subtropical)",
      "desc": {
        "Requerimiento hídrico": "Medio",
        "Suelo": "Amplio rango, buen drenaje, sensible a salinidad",
        "pH del suelo": "6.0-8.0",
        "Exposición solar": "Sol pleno a semisombra",
        "Época de plantación": "Primavera u otoño",
        "Distancia de plantación": "4-5 m",
        "Nivel de mantenimiento": "Bajo (rústico, poco exigente, también ornamental)",
        "Tiempo hasta producción": "3-4 años",
        "Compatibilidad en patio": "Sí, excelente",
        "Compatibilidad en maceta": "Limitado cuando joven; adulto requiere suelo",
        "Horas de frío necesarias": "No requiere / no aplica (especie subtropical o sin receso invernal)",
        "Temperatura mínima": "-10°C planta / -2°C a -3°C flor (florece may-jul: riesgo de helada invernal)",
        "Temperatura máxima": "38°C",
        "Zonas recomendadas": "",
        "Observaciones": "Florece en pleno invierno: mejor en costa y zona central sin heladas fuertes."
      },
      "riego": [
        {
          "etapa": "Floración",
          "meses": "May-Jul",
          "freq": "Cada 10-12 días",
          "vol": "20-25 L",
          "senal": "Flores blancas aromáticas",
          "tip": "Florece en pleno invierno: el agua ayuda a amortiguar el estrés de las bajas temperaturas durante la floración"
        },
        {
          "etapa": "Cuaja-crecimiento",
          "meses": "Ago-Sep",
          "freq": "Cada 7-10 días",
          "vol": "25-30 L",
          "senal": "Frutos pequeños en formación",
          "tip": "El fruto crece rápido en fin de invierno-inicio de primavera: necesita agua constante"
        },
        {
          "etapa": "Maduración-cosecha",
          "meses": "Oct-Nov",
          "freq": "Cada 5-7 días",
          "vol": "25 L",
          "senal": "Fruto naranja, dulce al gusto",
          "tip": "Riego regular en esta etapa evita fruta pequeña y ácida"
        },
        {
          "etapa": "Reposo relativo",
          "meses": "Dic-Abr",
          "freq": "Cada 12-15 días",
          "vol": "15-20 L",
          "senal": "Follaje verde oscuro brillante",
          "tip": "Especie rústica de bajo consumo hídrico fuera de la etapa de fructificación"
        }
      ],
      "fert": [
        {
          "mes": "Abr",
          "fase": "Pre-floración",
          "prod": "Compost + guano",
          "dosis": "4-5 kg/planta",
          "donde": "Bajo copa",
          "porque": "Prepara reservas para sostener la floración de invierno, poco habitual en otros frutales"
        },
        {
          "mes": "Ago",
          "fase": "Cuaja-crecimiento",
          "prod": "Nitrato de potasio",
          "dosis": "100 g/planta",
          "donde": "Bajo copa",
          "porque": "El potasio favorece el llenado rápido del fruto en fin de invierno"
        },
        {
          "mes": "Dic",
          "fase": "Postcosecha",
          "prod": "Compost + fosfato",
          "dosis": "3-4 kg + 150g",
          "donde": "Bajo copa",
          "porque": "Estimula brotación vegetativa de verano que dará origen a la floración del próximo invierno"
        }
      ],
      "san": [
        {
          "nombre": "Fuego bacteriano (Erwinia amylovora)",
          "sintoma": "Brotes y flores ennegrecidos como quemados",
          "epoca": "Floración (invierno)",
          "org": "Poda de partes afectadas y desinfección de tijeras",
          "quim": "Cobre preventivo",
          "fisiologia": "Bacteria que ingresa por flor; puede afectar también manzano/peral cercanos"
        },
        {
          "nombre": "Pulgón",
          "sintoma": "Brotes deformados, melaza",
          "epoca": "Primavera",
          "org": "Jabón potásico",
          "quim": "Imidacloprid",
          "fisiologia": "Ataca brotes tiernos en primavera"
        },
        {
          "nombre": "Pájaros",
          "sintoma": "Frutos picoteados antes de cosecha",
          "epoca": "Primavera (maduración)",
          "org": "Mallas antipájaro",
          "quim": "No aplica",
          "fisiologia": "El níspero madura temprano cuando hay poca otra fruta disponible: atrae aves"
        }
      ],
      "poda": [
        {
          "tipo": "Formación y despunte",
          "cuando": "Después de cosecha (nov-dic)",
          "que": "Despuntar brotes para mantener tamaño manejable; aclarar centro de la copa",
          "herr": "Tijera de podar",
          "porque": "Especie de crecimiento denso: aclarar mejora la ventilación y reduce hongos foliares",
          "error": "Podar en invierno y cortar la floración en curso"
        }
      ],
      "cal": [
        {
          "mes": "Enero",
          "etapa": "Reposo relativo",
          "riego": "Cada 12-15 días · 15-20 L",
          "nutr": "Sin fertilización programada este mes",
          "san": "Sin problemas frecuentes este mes",
          "alerta": "Reposo relativo"
        },
        {
          "mes": "Febrero",
          "etapa": "Reposo relativo",
          "riego": "Cada 12-15 días · 15-20 L",
          "nutr": "Sin fertilización programada este mes",
          "san": "Sin problemas frecuentes este mes",
          "alerta": "Reposo relativo"
        },
        {
          "mes": "Marzo",
          "etapa": "Reposo relativo",
          "riego": "Cada 12-15 días · 15-20 L",
          "nutr": "Sin fertilización programada este mes",
          "san": "Sin problemas frecuentes este mes",
          "alerta": "Reposo relativo"
        },
        {
          "mes": "Abril",
          "etapa": "Reposo relativo",
          "riego": "Cada 12-15 días · 15-20 L",
          "nutr": "Compost + guano (4-5 kg/planta)",
          "san": "Sin problemas frecuentes este mes",
          "alerta": "Reposo relativo"
        },
        {
          "mes": "Mayo",
          "etapa": "Floración",
          "riego": "Cada 10-12 días · 20-25 L",
          "nutr": "Sin fertilización programada este mes",
          "san": "Sin problemas frecuentes este mes",
          "alerta": "Etapa crítica: Floración"
        },
        {
          "mes": "Junio",
          "etapa": "Floración",
          "riego": "Cada 10-12 días · 20-25 L",
          "nutr": "Sin fertilización programada este mes",
          "san": "Sin problemas frecuentes este mes",
          "alerta": "Etapa crítica: Floración"
        },
        {
          "mes": "Julio",
          "etapa": "Floración",
          "riego": "Cada 10-12 días · 20-25 L",
          "nutr": "Sin fertilización programada este mes",
          "san": "Sin problemas frecuentes este mes",
          "alerta": "Etapa crítica: Floración"
        },
        {
          "mes": "Agosto",
          "etapa": "Cuaja-crecimiento",
          "riego": "Cada 7-10 días · 25-30 L",
          "nutr": "Nitrato de potasio (100 g/planta)",
          "san": "Sin problemas frecuentes este mes",
          "alerta": "Etapa crítica: Cuaja-crecimiento"
        },
        {
          "mes": "Septiembre",
          "etapa": "Cuaja-crecimiento",
          "riego": "Cada 7-10 días · 25-30 L",
          "nutr": "Sin fertilización programada este mes",
          "san": "Sin problemas frecuentes este mes",
          "alerta": "Etapa crítica: Cuaja-crecimiento"
        },
        {
          "mes": "Octubre",
          "etapa": "Maduración-cosecha",
          "riego": "Cada 5-7 días · 25 L",
          "nutr": "Sin fertilización programada este mes",
          "san": "Sin problemas frecuentes este mes",
          "alerta": "Maduración-cosecha"
        },
        {
          "mes": "Noviembre",
          "etapa": "Maduración-cosecha",
          "riego": "Cada 5-7 días · 25 L",
          "nutr": "Sin fertilización programada este mes",
          "san": "Sin problemas frecuentes este mes",
          "alerta": "Maduración-cosecha"
        },
        {
          "mes": "Diciembre",
          "etapa": "Reposo relativo",
          "riego": "Cada 12-15 días · 15-20 L",
          "nutr": "Compost + fosfato (3-4 kg + 150g)",
          "san": "Sin problemas frecuentes este mes",
          "alerta": "Reposo relativo"
        }
      ],
      "cos": {
        "Cuándo": "Sep-Nov (fruto de primavera temprana)",
        "Cómo saber": "Color naranja intenso uniforme, fruto cede levemente al tacto",
        "Técnica": "Cosechar en racimos con tijera; manipular con cuidado, la piel es delicada",
        "Postcosecha": "Se conserva pocos días a temperatura ambiente, 1-2 semanas en refrigeración",
        "Rendimiento esperado": "30-60 kg/árbol adulto"
      }
    },
    "fenologia": {
      "Norte": {
        "brotacion": "May-Jun",
        "floracion": "Jul-Ago",
        "cuaja": "Sep",
        "cos_ini": "Sep",
        "cos_fin": "Oct",
        "notas": "Muy buena adaptación en clima desértico-semiárido con riego."
      },
      "Valparaíso-Aconcagua": {
        "brotacion": "May-Jun",
        "floracion": "Jul-Ago",
        "cuaja": "Ago-Sep",
        "cos_ini": "Sep",
        "cos_fin": "Oct",
        "notas": "Zona muy favorable, clima mediterráneo costero."
      },
      "Santiago-RM": {
        "brotacion": "May-Jun",
        "floracion": "Jul-Ago",
        "cuaja": "Ago-Sep",
        "cos_ini": "Sep",
        "cos_fin": "Nov",
        "notas": "Buena adaptación en RM."
      },
      "Centro-Sur": {
        "brotacion": "Jun",
        "floracion": "Ago",
        "cuaja": "Sep",
        "cos_ini": "Oct",
        "cos_fin": "Nov",
        "notas": "Viable, algo más tardío que en el norte-centro."
      },
      "Transición": null,
      "Sur": null
    },
    "consejos": [
      "El PRIMER fruto del año: listo en agosto-octubre cuando casi no hay otra fruta fresca.",
      "Árbol ornamental: hoja perenne grande y brillante, atractivo todo el año.",
      "La floración invernal (julio-agosto) es su talón de Aquiles: buscar ubicación protegida del frío.",
      "Autofértil: un solo árbol produce abundantemente sin necesitar otro.",
      "Níspero fresco no dura: consumir o procesar en mermelada en los primeros 3-5 días."
    ]
  },
  "Olivo": {
    "ficha": {
      "nc": "Olea europaea",
      "gr": "Oleáceo",
      "desc": {
        "Requerimiento hídrico": "Bajo (muy resistente a sequía una vez establecido)",
        "Suelo": "Amplio rango, tolera suelos pobres y calcáreos",
        "pH del suelo": "6.5-8.0",
        "Exposición solar": "Sol pleno",
        "Época de plantación": "Primavera (sep-oct) u otoño (abr-may)",
        "Distancia de plantación": "4-6 m (o seto en patio pequeño)",
        "Nivel de mantenimiento": "Bajo (de los frutales más rústicos y de bajo mantenimiento)",
        "Tiempo hasta producción": "3-4 años",
        "Vida productiva": "100 – 1000+ años",
        "Compatibilidad en patio": "Sí, excelente (también ornamental/seto)",
        "Compatibilidad en maceta": "Sí, joven en maceta grande (≥60 L)",
        "Horas de frío necesarias": "200-600 horas bajo 7°C",
        "Temperatura mínima": "-7°C daño severo (tolera hasta -5°C) / -1°C flor",
        "Temperatura máxima": "40°C (muy tolerante al calor y sequía)",
        "Polinización": "Mayormente alógama: necesita polinizador. Arbequina es autofértil.",
        "Variedades recomendadas": "Arbequina (aceite, porte bajo), Picual (aceite), Barnea (doble uso), Sevillana (mesa)",
        "Tamaño adulto": "5 – 10 metros",
        "Zonas recomendadas": "",
        "Observaciones": "Uno de los frutales más tolerantes a sequía y suelos pobres: ideal para xerojardinería."
      },
      "riego": [
        {
          "etapa": "Brotación",
          "meses": "Sep-Oct",
          "freq": "Cada 15 días",
          "vol": "20-30 L",
          "senal": "Brotes nuevos claros",
          "tip": "El olivo es EXTRAORDINARIAMENTE tolerante a sequía: sus hojas tienen estomas SOLO en la cara inferior + cubierta cerosa + color plateado que refleja calor. Todo para conservar agua"
        },
        {
          "etapa": "Floración",
          "meses": "Nov",
          "freq": "Cada 10-15 días",
          "vol": "30 L",
          "senal": "Racimos florales pequeños",
          "tip": "Regar ANTES de floración. La inflorescencia del olivo tiene flores perfectas (con pistilo) e imperfectas (sin pistilo). Solo las perfectas dan fruto. El estrés hídrico reduce proporción de flores perfectas"
        },
        {
          "etapa": "Cuaja-crecimiento",
          "meses": "Dic-Feb",
          "freq": "Cada 7-10 días",
          "vol": "40-50 L",
          "senal": "Aceitunas verdes",
          "tip": "El fruto acumula aceite lentamente: de 1% de aceite en enero a 20-25% en mayo. El agua es necesaria para que las células fabriquen ácido oleico"
        },
        {
          "etapa": "Envero-maduración",
          "meses": "Mar-May",
          "freq": "Cada 10-15 días",
          "vol": "30-40 L",
          "senal": "Cambian de verde a morado/negro",
          "tip": "ESTRÉS HÍDRICO MODERADO mejora calidad del aceite: más polifenoles (antioxidantes), más aroma. Riego deficitario controlado es práctica estándar en olivicultura"
        },
        {
          "etapa": "Postcosecha",
          "meses": "Jun-Jul",
          "freq": "Cada 15-20 días",
          "vol": "20 L",
          "senal": "Siempreverde",
          "tip": "Recuperación. El olivo es siempreverde: fotosintiza todo el año"
        }
      ],
      "fert": [
        {
          "mes": "Ago-Sep",
          "fase": "Pre-brotación",
          "prod": "Compost + salitre",
          "dosis": "5 kg + 200g",
          "donde": "Bajo copa",
          "porque": "Nitrógeno para brotes nuevos. El olivo crece lento pero constante"
        },
        {
          "mes": "Nov",
          "fase": "Pre-floración",
          "prod": "Foliar boro",
          "dosis": "5g/20L",
          "donde": "Pulverizar",
          "porque": "BORO es CRÍTICO para cuaja en olivo. Sin boro, la cuaja cae dramáticamente (puede bajar de 5% a 0.5% de flores que cuajan). Es el micronutriente más limitante"
        },
        {
          "mes": "Dic-Ene",
          "fase": "Crecimiento",
          "prod": "Nitrato potasio",
          "dosis": "200g",
          "donde": "Bajo copa",
          "porque": "Potasio para formación de aceite. El ácido oleico (grasa principal del aceite de oliva) se sintetiza en los cloroplastos de las células del fruto con K como cofactor"
        },
        {
          "mes": "Feb",
          "fase": "Llenado",
          "prod": "Sulpomag",
          "dosis": "200g",
          "donde": "Bajo copa",
          "porque": "Magnesio mantiene hojas funcionales para fotosíntesis en verano seco. Sin Mg, hojas amarillean y la aceituna no llena de aceite"
        },
        {
          "mes": "Jun",
          "fase": "Postcosecha",
          "prod": "Compost + superfosfato",
          "dosis": "5 kg + 200g",
          "donde": "Bajo copa",
          "porque": "Reservas. Fósforo estimula raíces"
        }
      ],
      "san": [
        {
          "nombre": "Mosca del olivo (Bactrocera oleae)",
          "sintoma": "Aceitunas con pinchaduras, gusano, pudrición",
          "epoca": "Feb-May",
          "org": "Trampas McPhail con fosfato diamónico",
          "quim": "Spinosad o Dimetoato (restringido)",
          "fisiologia": "LA plaga más importante del olivo mundial. La hembra perfora la aceituna y pone 1 huevo. La larva come la pulpa y el aceite se oxida → aceite de peor calidad (acidez alta). Trampas clave"
        },
        {
          "nombre": "Repilo/Ojo de pavo (Spilocaea oleaginea)",
          "sintoma": "Manchas circulares oscuras con halo amarillo en hojas",
          "epoca": "Otoño-invierno húmedo",
          "org": "Cobre otoñal preventivo",
          "quim": "Cobre + Mancozeb",
          "fisiologia": "El hongo prospera con humedad prolongada en hojas. La hoja manchada cae → defoliación → menos fotosíntesis → menos aceite. Recoger hojas caídas"
        },
        {
          "nombre": "Cochinilla del olivo (Saissetia oleae)",
          "sintoma": "Costras oscuras hemisféricas en ramas",
          "epoca": "Todo año",
          "org": "Aceite mineral invernal",
          "quim": "Buprofezin",
          "fisiologia": "Ver limonero: mismo mecanismo. Aceite ahoga cochinilla"
        },
        {
          "nombre": "Verticilium (Verticillium dahliae)",
          "sintoma": "Ramas mueren de un lado, marchitez repentina",
          "epoca": "Primavera-verano",
          "org": "Sin cura efectiva",
          "quim": "Evitar suelos donde hubo tomate/papa/pimiento",
          "fisiologia": "El hongo vive en SUELO y entra por RAÍCES. Se instala en los vasos conductores de savia (xilema) y los TAPA → la rama no recibe agua → muere. NO plantar donde hubo SOLANÁCEAS"
        }
      ],
      "poda": [
        {
          "tipo": "Formación (año 1-5)",
          "cuando": "Post-cosecha o Jul-Ago",
          "que": "Copa tipo vaso con 3-4 ramas principales. Olivo crece LENTO",
          "herr": "Tijera + serrucho",
          "porque": "El olivo tarda 4-6 años en dar primera cosecha comercial. Paciencia. La formación temprana define productividad para décadas",
          "error": "Olivo crece lento: paciencia"
        },
        {
          "tipo": "Producción",
          "cuando": "Jul-Ago",
          "que": "Aclarar copa: más luz interior. Sacar chupones (ramas vigorosas verticales), secas, cruzadas",
          "herr": "Tijera + serrucho + sierra",
          "porque": "El olivo produce en ramas del año anterior con buena LUZ. Ramas interiores sombreadas no producen. La poda abre la copa para que la luz llegue al interior",
          "error": "Olivo tiene VECERÍA: un año mucho, otro poco. La poda atenúa esto"
        },
        {
          "tipo": "Rejuvenecimiento",
          "cuando": "Cada 4-5 años",
          "que": "Cortar ramas viejas gruesas, dejar que rebrote con madera nueva",
          "herr": "Sierra",
          "porque": "El olivo tiene capacidad EXTRAORDINARIA de rebrote. Olivos milenarios han sido podados drásticamente cientos de veces y siguen produciendo",
          "error": "Rebrota de madera vieja, incluso del tocón"
        }
      ],
      "cal": [
        {
          "mes": "Enero",
          "etapa": "Engrose / Maduración temprana",
          "riego": "Cada 14-20 días",
          "nutr": "Ninguna",
          "san": "Repilo si hay lluvia",
          "alerta": "Inicio de envero en variedades tempranas"
        },
        {
          "mes": "Febrero",
          "etapa": "Maduración / Cosecha aceituna de mesa",
          "riego": "Cada 14-20 días",
          "nutr": "Sulfato de potasio",
          "san": "Mosca del olivo",
          "alerta": "Aceitunas de mesa: cosechar según color deseado"
        },
        {
          "mes": "Marzo",
          "etapa": "Cosecha aceituna de aceite",
          "riego": "Cada 14-20 días",
          "nutr": "Ninguna",
          "san": "Mosca del olivo",
          "alerta": "Aceite: mayor rendimiento en envero; mesa: negro al natural"
        },
        {
          "mes": "Abril",
          "etapa": "Post-cosecha",
          "riego": "Cada 14-20 días",
          "nutr": "Compost 15-20 kg",
          "san": "Revisión",
          "alerta": "Poda post-cosecha si se requiere"
        },
        {
          "mes": "Mayo",
          "etapa": "Poda / Brotación",
          "riego": "Cada 14-20 días",
          "nutr": "Ninguna",
          "san": "Prays en floración",
          "alerta": "Poda de producción post-cosecha"
        },
        {
          "mes": "Junio",
          "etapa": "Brotación vigorosa",
          "riego": "Cada 10-14 días si seco",
          "nutr": "Boro foliar",
          "san": "Repilo",
          "alerta": "Aplicar boro para mejorar cuaje"
        },
        {
          "mes": "Julio",
          "etapa": "Verano",
          "riego": "Cada 10-14 días",
          "nutr": "Ninguna",
          "san": "Mosca del olivo (inicio)",
          "alerta": "Instalar trampas para mosca del olivo"
        },
        {
          "mes": "Agosto",
          "etapa": "Pre-floración",
          "riego": "Cada 10-14 días",
          "nutr": "Urea 150-200 g + Urea foliar",
          "san": "Acaro, Mosca",
          "alerta": "Yemas florales formándose"
        },
        {
          "mes": "Septiembre",
          "etapa": "Brotación / Floración temprana",
          "riego": "Cada 14-20 días",
          "nutr": "NPK 10-20-10",
          "san": "Prays, Acaro",
          "alerta": "Inicio floración"
        },
        {
          "mes": "Octubre",
          "etapa": "Floración plena / Cuaje",
          "riego": "Cada 10-14 días",
          "nutr": "Nitrato de potasio",
          "san": "Prays, Mosca del olivo",
          "alerta": "Polinización por viento: necesita polinizador"
        },
        {
          "mes": "Noviembre",
          "etapa": "Cuaje / Engrose",
          "riego": "Cada 10-14 días",
          "nutr": "Nitrato de potasio",
          "san": "Tuberculosis, Repilo",
          "alerta": "Aplicar cobre si hay humedad"
        },
        {
          "mes": "Diciembre",
          "etapa": "Engrose",
          "riego": "Cada 14-20 días",
          "nutr": "Ninguna",
          "san": "Repilo, Cochinilla",
          "alerta": "Aceitunas en crecimiento lento"
        }
      ],
      "cos": {
        "Cuándo": "Abr (aceitunas verdes mesa) a Jul (negras/aceite). RM: Arbequina aceite may-jun. Sevillana mesa: abr-may",
        "Cómo saber": "Mesa: verde brillante firme (aceitunas de mesa). Aceite: morada-negra, ligeramente blanda (máximo contenido aceite)",
        "Técnica": "A mano, con peine/rastrillo sobre malla en el suelo, u 'ordeñar' la rama. Mecanizado con vibrador de tronco en huertos comerciales",
        "Postcosecha": "Mesa: curar en SALMUERA 2-6 meses (agua+sal+hierbas). NUNCA comer cruda del árbol: la oleuropeína (compuesto amargo) la hace incomestible. La salmuera degrada la oleuropeína. Aceite: MOLER dentro de 48 horas de cosechada. Guardar aceite en vidrio oscuro (la luz oxida)",
        "Rendimiento esperado": "20-50 kg aceituna/árbol adulto. Para 1 litro aceite se necesitan 5-8 kg de aceitunas"
      }
    },
    "fenologia": {
      "Norte": {
        "brotacion": "Sep",
        "floracion": "Oct-Nov",
        "cuaja": "Nov",
        "cos_ini": "Mar",
        "cos_fin": "Jun",
        "notas": "Excelente. Copiapó, Huasco, Ovalle. ODEPA 2026."
      },
      "Valparaíso-Aconcagua": {
        "brotacion": "Sep",
        "floracion": "Nov",
        "cuaja": "Nov-Dic",
        "cos_ini": "Abr",
        "cos_fin": "Jun",
        "notas": "Hijuelas, Casablanca. Arbequina ideal para aceite."
      },
      "Santiago-RM": {
        "brotacion": "Sep-Oct",
        "floracion": "Nov",
        "cuaja": "Dic",
        "cos_ini": "Abr",
        "cos_fin": "Jul",
        "notas": "RM 4.951 ha (ODEPA 2026). Melipilla, San Pedro, Til Til."
      },
      "Centro-Sur": {
        "brotacion": "Oct",
        "floracion": "Nov",
        "cuaja": "Dic",
        "cos_ini": "May",
        "cos_fin": "Jul",
        "notas": "San Javier, Cauquenes, Marchigüe. Aceite may-jul."
      },
      "Transición": {
        "brotacion": "Oct",
        "floracion": "Nov-Dic",
        "cuaja": "Dic",
        "cos_ini": "May",
        "cos_fin": "Jul",
        "notas": "Marginal. Exceso lluvia aumenta riesgo repilo."
      },
      "Sur": null
    },
    "consejos": [
      "Olivo es para TODA LA VIDA: vive 100+ años. Plante uno y sus nietos lo disfrutarán.",
      "NUNCA plantar donde hubo tomate, papa, pimiento o berenjena: Verticilium del suelo mata al olivo.",
      "Boro foliar en floración (noviembre) = práctica MÁS IMPORTANTE para la cuaja.",
      "Olivo tiene VECERÍA (alternancia): un año mucho, otro poco. Poda de aclareo atenúa esto.",
      "Para aceitunas de mesa: cosechar VERDES y curar en salmuera (8% sal + laurel) por 2-6 meses.",
      "Arbequina: mejor variedad para aceite en espacio pequeño. Árbol chico, mucho aceite, autofértil.",
      "El aceite de oliva casero necesita 5-8 kg de aceitunas por litro."
    ]
  },
  "Palto": {
    "ficha": {
      "nc": "Persea americana (var. Hass)",
      "gr": "Subtropical (perennifolio)",
      "desc": {
        "Requerimiento hídrico": "Alto y muy constante (raíz superficial: sensible a falta Y a exceso de agua)",
        "Suelo": "Franco-arenoso, profundo, MUY buen drenaje (extremadamente sensible a asfixia radicular)",
        "pH del suelo": "6.0-7.0 (evitar suelos calcáreos: causan clorosis férrica)",
        "Exposición solar": "Sol pleno, protegido del viento (raíz superficial, árbol se vuelca fácil)",
        "Época de plantación": "Primavera (sep-nov), evitando riesgo de heladas tardías",
        "Distancia de plantación": "6-8 m (huerto comercial); 4-5 m con poda de manejo en patio",
        "Nivel de mantenimiento": "Alto (manejo de riego/drenaje muy exigente; la especie más delicada del catálogo)",
        "Tiempo hasta producción": "3-4 años injertado (producción comercial plena a los 7-10 años)",
        "Compatibilidad en patio": "Limitado (árbol grande de raíz superficial e invasiva; requiere espacio y protección de viento)",
        "Compatibilidad en maceta": "No recomendado (salvo variedades enanas tipo 'Wurtz/Littlecado' en maceta ≥100 L)",
        "Horas de frío necesarias": "No requiere / no aplica (especie subtropical o sin receso invernal)",
        "Temperatura mínima": "-1°C daño en flor / -4°C muerte de tejido en planta adulta (MUY sensible a heladas)",
        "Temperatura máxima": "35°C (riesgo de golpe de sol en fruto expuesto)",
        "Zonas recomendadas": "",
        "Observaciones": "Solo 0.1-0.3% de las flores cuajan fruto: una floración masiva con cuaja baja es normal. El riesgo mayor es Phytophthora cinnamomi (tristeza del palto): nunca sobre-regar ni plantar en suelo con mal drenaje."
      },
      "riego": [
        {
          "etapa": "Reposo relativo",
          "meses": "Jun-Jul",
          "freq": "Cada 12-15 días",
          "vol": "40-50 L",
          "senal": "Follaje verde oscuro",
          "tip": "NUNCA regar si el suelo está saturado en esta etapa: el exceso de agua en frío es la principal puerta de entrada de Phytophthora cinnamomi"
        },
        {
          "etapa": "Floración",
          "meses": "Sep",
          "freq": "Cada 7 días",
          "vol": "50-60 L",
          "senal": "Floración masiva blanco-verdosa",
          "tip": "La raíz superficial del palto sufre tanto por falta como por exceso de agua: el equilibrio es crítico en esta etapa"
        },
        {
          "etapa": "Cuaja",
          "meses": "Oct-Nov",
          "freq": "Cada 5-7 días",
          "vol": "60-70 L",
          "senal": "Frutos pequeños cuajados",
          "tip": "Solo 0.1-0.3% de las flores cuajan fruto de forma natural: el estrés hídrico reduce aún más ese porcentaje"
        },
        {
          "etapa": "Crecimiento del fruto",
          "meses": "Dic-Feb",
          "freq": "Cada 5 días",
          "vol": "70-80 L",
          "senal": "Frutos creciendo, piel verde",
          "tip": "El fruto acumula aceite y agua durante meses: la demanda hídrica es la más alta del ciclo"
        },
        {
          "etapa": "Maduración-cosecha",
          "meses": "Jul-Feb (según variedad)",
          "freq": "Cada 7-10 días",
          "vol": "50-60 L",
          "senal": "Piel oscurece (Hass)",
          "tip": "Se cosecha maduro fisiológicamente pero firme; madura fuera del árbol, por lo que el riego se mantiene regular hasta el corte"
        }
      ],
      "fert": [
        {
          "mes": "Ago",
          "fase": "Pre-floración",
          "prod": "Compost + nitrato de calcio",
          "dosis": "6-8 kg + 200g",
          "donde": "Bajo copa, en banda ancha",
          "porque": "El calcio fortalece tejidos florales y reduce la incidencia de problemas de cuaja"
        },
        {
          "mes": "Sep-Oct",
          "fase": "Floración-cuaja",
          "prod": "Nitrato de amonio",
          "dosis": "150-200 g/planta",
          "donde": "Bajo copa, regar después",
          "porque": "Sostiene el enorme gasto energético de la floración masiva característica de la especie"
        },
        {
          "mes": "Nov-Dic",
          "fase": "Crecimiento del fruto",
          "prod": "Sulfato de potasio",
          "dosis": "200 g/planta",
          "donde": "Bajo copa",
          "porque": "El potasio es clave para el llenado de aceite y agua del fruto en desarrollo"
        },
        {
          "mes": "Mar",
          "fase": "Postcosecha",
          "prod": "Compost + superfosfato",
          "dosis": "5 kg + 200g",
          "donde": "Bajo copa",
          "porque": "Estimula raíces nuevas, siempre con cuidado de no generar exceso de humedad en el suelo"
        }
      ],
      "san": [
        {
          "nombre": "Tristeza del palto (Phytophthora cinnamomi)",
          "sintoma": "Hojas pequeñas amarillentas, caída de hojas, copa rala, frutos pequeños con golpe de sol, raicillas podridas",
          "epoca": "Todo el año; se agrava con exceso de humedad en el suelo (otoño-invierno)",
          "org": "Mejorar drenaje, evitar encharcamiento, portainjertos tolerantes",
          "quim": "Fosfonato de potasio (fosetil-Al)",
          "fisiologia": "Principal problema fitosanitario del palto en Chile; nunca plantar en suelo mal drenado ni sobre-regar"
        },
        {
          "nombre": "Chanchito blanco",
          "sintoma": "Colonias algodonosas en ramas, hojas y frutos; melaza y fumagina",
          "epoca": "Primavera-verano",
          "org": "Aceite mineral, jabón potásico, control biológico (avispitas parásitas)",
          "quim": "Clorpirifós (uso restringido)",
          "fisiologia": "Favorecido por baja ventilación del follaje; monitorear con trampas"
        },
        {
          "nombre": "Arañita roja",
          "sintoma": "Punteado amarillento en hojas; bronceado del follaje en ataques severos",
          "epoca": "Verano, clima cálido-seco",
          "org": "Riego del follaje, jabón potásico, ácaros depredadores",
          "quim": "Abamectina",
          "fisiologia": "Prolifera con calor y polvo ambiental (caminos de tierra cerca del huerto)"
        }
      ],
      "poda": [
        {
          "tipo": "Formación",
          "cuando": "Primeros 2-3 años",
          "que": "Formar un solo eje central con ramas laterales bien distribuidas",
          "herr": "Tijera + serrucho",
          "porque": "Una estructura equilibrada reduce el riesgo de vuelco: la raíz superficial del palto no ancla bien al árbol",
          "error": "Dejar crecer sin estructura en un sitio ventoso"
        },
        {
          "tipo": "Poda sanitaria y de altura",
          "cuando": "Postcosecha (jul-ago según variedad)",
          "que": "Eliminar ramas secas o enfermas y controlar la altura para facilitar cosecha",
          "herr": "Tijera + serrucho",
          "porque": "Reduce zonas de humedad interna donde prospera la antracnosis de poscosecha",
          "error": "Podar en época de floración: se pierde producción del año"
        }
      ],
      "cal": [
        {
          "mes": "Enero",
          "etapa": "Crecimiento del fruto",
          "riego": "Cada 5 días · 70-80 L",
          "nutr": "Sin fertilización programada este mes",
          "san": "Vigilar: Tristeza del palto (Phytophthora cinnamomi)",
          "alerta": "Vigilar Tristeza del palto (Phytophthora cinnamomi)"
        },
        {
          "mes": "Febrero",
          "etapa": "Crecimiento del fruto",
          "riego": "Cada 5 días · 70-80 L",
          "nutr": "Sin fertilización programada este mes",
          "san": "Vigilar: Tristeza del palto (Phytophthora cinnamomi)",
          "alerta": "Vigilar Tristeza del palto (Phytophthora cinnamomi)"
        },
        {
          "mes": "Marzo",
          "etapa": "Mantenimiento",
          "riego": "Riego de mantenimiento",
          "nutr": "Compost + superfosfato (5 kg + 200g)",
          "san": "Vigilar: Tristeza del palto (Phytophthora cinnamomi)",
          "alerta": "Vigilar Tristeza del palto (Phytophthora cinnamomi)"
        },
        {
          "mes": "Abril",
          "etapa": "Mantenimiento",
          "riego": "Riego de mantenimiento",
          "nutr": "Sin fertilización programada este mes",
          "san": "Vigilar: Tristeza del palto (Phytophthora cinnamomi)",
          "alerta": "Vigilar Tristeza del palto (Phytophthora cinnamomi)"
        },
        {
          "mes": "Mayo",
          "etapa": "Mantenimiento",
          "riego": "Riego de mantenimiento",
          "nutr": "Sin fertilización programada este mes",
          "san": "Vigilar: Tristeza del palto (Phytophthora cinnamomi)",
          "alerta": "Vigilar Tristeza del palto (Phytophthora cinnamomi)"
        },
        {
          "mes": "Junio",
          "etapa": "Reposo relativo",
          "riego": "Cada 12-15 días · 40-50 L",
          "nutr": "Sin fertilización programada este mes",
          "san": "Vigilar: Tristeza del palto (Phytophthora cinnamomi)",
          "alerta": "Vigilar Tristeza del palto (Phytophthora cinnamomi)"
        },
        {
          "mes": "Julio",
          "etapa": "Reposo relativo",
          "riego": "Cada 12-15 días · 40-50 L",
          "nutr": "Sin fertilización programada este mes",
          "san": "Vigilar: Tristeza del palto (Phytophthora cinnamomi)",
          "alerta": "Vigilar Tristeza del palto (Phytophthora cinnamomi)"
        },
        {
          "mes": "Agosto",
          "etapa": "Maduración-cosecha",
          "riego": "Cada 7-10 días · 50-60 L",
          "nutr": "Compost + nitrato de calcio (6-8 kg + 200g)",
          "san": "Vigilar: Tristeza del palto (Phytophthora cinnamomi)",
          "alerta": "Vigilar Tristeza del palto (Phytophthora cinnamomi)"
        },
        {
          "mes": "Septiembre",
          "etapa": "Floración",
          "riego": "Cada 7 días · 50-60 L",
          "nutr": "Nitrato de amonio (150-200 g/planta)",
          "san": "Vigilar: Tristeza del palto (Phytophthora cinnamomi)",
          "alerta": "Vigilar Tristeza del palto (Phytophthora cinnamomi)"
        },
        {
          "mes": "Octubre",
          "etapa": "Cuaja",
          "riego": "Cada 5-7 días · 60-70 L",
          "nutr": "Nitrato de amonio (150-200 g/planta)",
          "san": "Vigilar: Tristeza del palto (Phytophthora cinnamomi)",
          "alerta": "Vigilar Tristeza del palto (Phytophthora cinnamomi)"
        },
        {
          "mes": "Noviembre",
          "etapa": "Cuaja",
          "riego": "Cada 5-7 días · 60-70 L",
          "nutr": "Sulfato de potasio (200 g/planta)",
          "san": "Vigilar: Tristeza del palto (Phytophthora cinnamomi)",
          "alerta": "Vigilar Tristeza del palto (Phytophthora cinnamomi)"
        },
        {
          "mes": "Diciembre",
          "etapa": "Crecimiento del fruto",
          "riego": "Cada 5 días · 70-80 L",
          "nutr": "Sulfato de potasio (200 g/planta)",
          "san": "Vigilar: Tristeza del palto (Phytophthora cinnamomi)",
          "alerta": "Vigilar Tristeza del palto (Phytophthora cinnamomi)"
        }
      ],
      "cos": {
        "Cuándo": "Jul-Feb según variedad y zona (Hass: pico oct-dic)",
        "Cómo saber": "Se cosecha por calibre y madurez fisiológica (no por color); confirmar con frutos de muestra que ablandan bien tras 5-7 días",
        "Técnica": "Cortar con tijera dejando un trozo de pedúnculo; evitar golpes, la pulpa se daña con facilidad",
        "Postcosecha": "Madura fuera del árbol en 5-10 días a temperatura ambiente; en frío (5-7°C) se conserva varias semanas",
        "Rendimiento esperado": "40-100 kg/árbol adulto doméstico (8-15 ton/ha en huerto comercial)"
      }
    },
    "fenologia": {
      "Norte": null,
      "Valparaíso-Aconcagua": {
        "brotacion": "Ago",
        "floracion": "Sep",
        "cuaja": "Oct-Nov",
        "cos_ini": "Oct",
        "cos_fin": "Feb",
        "notas": "Zona muy favorable: epicentro nacional (Quillota-La Cruz-Petorca)."
      },
      "Santiago-RM": null,
      "Centro-Sur": null,
      "Transición": null,
      "Sur": null
    },
    "consejos": [
      "La raíz muere a las 48 horas de encharcamiento: drenaje perfecto es LA condición N°1.",
      "Hass necesita polinizador tipo B (Fuerte o Edranol): sin él la producción es mínima.",
      "Quillota-La Cruz-Petorca: el triángulo del palto chileno. Las mejores paltas del país.",
      "Phytophthora cinnamomi: el hongo de raíz que más mata paltos. Solo con excelente drenaje se previene.",
      "Chile exporta principalmente Hass: cosecha oct-ene. Edranol y Fuerte: nov-feb.",
      "Cosechar FIRME y dejar madurar en casa (3-7 días). En el árbol puede quedarse meses sin dañarse."
    ]
  },
  "Papayo Chileno": {
    "ficha": {
      "nc": "Vasconcellea pubescens",
      "gr": "Subtropical",
      "desc": {
        "Requerimiento hídrico": "Medio-Alto (800-1500 mm/año o riego equivalente)",
        "Suelo": "Fértil, buen drenaje",
        "pH del suelo": "6.0-7.0 (estimado)",
        "Exposición solar": "Sol pleno, protegido de viento",
        "Época de plantación": "Primavera",
        "Distancia de plantación": "2-3 m",
        "Nivel de mantenimiento": "Medio (planta semi-herbácea de rápido crecimiento y corta vida, 4-8 años)",
        "Tiempo hasta producción": "10-15 meses (¡la más rápida del catálogo!)",
        "Compatibilidad en patio": "Sí, solo en zonas costeras libres de heladas (Coquimbo-Valparaíso)",
        "Compatibilidad en maceta": "Sí cuando joven; adulta requiere suelo",
        "Horas de frío necesarias": "No requiere / no aplica (especie subtropical o sin receso invernal)",
        "Temperatura mínima": "0°C (MUY sensible a heladas)",
        "Temperatura máxima": "30°C",
        "Zonas recomendadas": "",
        "Observaciones": "94% de la superficie nacional se concentra entre 30°-33°S (Coquimbo-Valparaíso)."
      },
      "riego": [
        {
          "etapa": "Establecimiento",
          "meses": "Sep-Nov",
          "freq": "Cada 3-4 días",
          "vol": "10-15 L",
          "senal": "Hojas nuevas grandes",
          "tip": "Planta semi-herbácea de crecimiento muy rápido: exige agua constante para desarrollarse en pocos meses"
        },
        {
          "etapa": "Floración-cuaja",
          "meses": "Dic-Feb",
          "freq": "Cada 4-5 días",
          "vol": "15-20 L",
          "senal": "Flores y frutos pequeños",
          "tip": "Ciclo productivo corto y acelerado: el estrés hídrico retrasa la primera cosecha"
        },
        {
          "etapa": "Producción",
          "meses": "Todo el año en clima favorable",
          "freq": "Cada 5-7 días",
          "vol": "15-20 L",
          "senal": "Frutos en distintos estados",
          "tip": "Planta de producción continua: necesita riego regular durante todo su corto ciclo de vida (4-8 años)"
        }
      ],
      "fert": [
        {
          "mes": "Sep",
          "fase": "Establecimiento",
          "prod": "Compost + guano",
          "dosis": "3-4 kg/planta",
          "donde": "Bajo la planta",
          "porque": "Sostiene el crecimiento acelerado propio de esta especie semi-herbácea"
        },
        {
          "mes": "Dic-Ene",
          "fase": "Floración-cuaja",
          "prod": "Nitrato de potasio",
          "dosis": "80-100 g/planta",
          "donde": "Bajo la planta",
          "porque": "El potasio sostiene una fructificación temprana y continua, típica de esta especie de ciclo corto"
        },
        {
          "mes": "Mar-Abr",
          "fase": "Producción",
          "prod": "Compost ligero",
          "dosis": "2 kg/planta",
          "donde": "Bajo la planta",
          "porque": "Mantiene el vigor de una planta que produce casi todo el año"
        }
      ],
      "san": [
        {
          "nombre": "Virus del mosaico",
          "sintoma": "Hojas moteadas, deformadas, planta debilitada",
          "epoca": "Todo el año",
          "org": "Eliminar plantas infectadas, controlar pulgón vector",
          "quim": "No tiene cura (control del vector)",
          "fisiologia": "Transmitido por pulgones; usar plantines sanos certificados"
        },
        {
          "nombre": "Pulgón",
          "sintoma": "Brotes deformados, vector de virus",
          "epoca": "Primavera-verano",
          "org": "Jabón potásico",
          "quim": "Imidacloprid",
          "fisiologia": "Controlar temprano por ser vector de virosis"
        },
        {
          "nombre": "Pudrición de raíz",
          "sintoma": "Marchitez repentina",
          "epoca": "Suelos mal drenados",
          "org": "Mejorar drenaje",
          "quim": "Fungicida sistémico",
          "fisiologia": "Planta muy sensible a encharcamiento"
        }
      ],
      "poda": [
        {
          "tipo": "Despunte de formación",
          "cuando": "Primer año",
          "que": "Despuntar el tallo principal para inducir ramificación baja",
          "herr": "Tijera",
          "porque": "Sin despunte crece muy alta y de tallo único, dificultando la cosecha",
          "error": "Dejar crecer sin ramificar: planta alta y frágil ante el viento"
        }
      ],
      "cal": [
        {
          "mes": "Enero",
          "etapa": "Floración-cuaja",
          "riego": "Cada 4-5 días · 15-20 L",
          "nutr": "Nitrato de potasio (80-100 g/planta)",
          "san": "Vigilar: Virus del mosaico",
          "alerta": "Vigilar Virus del mosaico"
        },
        {
          "mes": "Febrero",
          "etapa": "Floración-cuaja",
          "riego": "Cada 4-5 días · 15-20 L",
          "nutr": "Sin fertilización programada este mes",
          "san": "Vigilar: Virus del mosaico",
          "alerta": "Vigilar Virus del mosaico"
        },
        {
          "mes": "Marzo",
          "etapa": "Producción",
          "riego": "Cada 5-7 días · 15-20 L",
          "nutr": "Compost ligero (2 kg/planta)",
          "san": "Vigilar: Virus del mosaico",
          "alerta": "Vigilar Virus del mosaico"
        },
        {
          "mes": "Abril",
          "etapa": "Producción",
          "riego": "Cada 5-7 días · 15-20 L",
          "nutr": "Compost ligero (2 kg/planta)",
          "san": "Vigilar: Virus del mosaico",
          "alerta": "Vigilar Virus del mosaico"
        },
        {
          "mes": "Mayo",
          "etapa": "Producción",
          "riego": "Cada 5-7 días · 15-20 L",
          "nutr": "Sin fertilización programada este mes",
          "san": "Vigilar: Virus del mosaico",
          "alerta": "Vigilar Virus del mosaico"
        },
        {
          "mes": "Junio",
          "etapa": "Producción",
          "riego": "Cada 5-7 días · 15-20 L",
          "nutr": "Sin fertilización programada este mes",
          "san": "Vigilar: Virus del mosaico",
          "alerta": "Vigilar Virus del mosaico"
        },
        {
          "mes": "Julio",
          "etapa": "Producción",
          "riego": "Cada 5-7 días · 15-20 L",
          "nutr": "Sin fertilización programada este mes",
          "san": "Vigilar: Virus del mosaico",
          "alerta": "Vigilar Virus del mosaico"
        },
        {
          "mes": "Agosto",
          "etapa": "Producción",
          "riego": "Cada 5-7 días · 15-20 L",
          "nutr": "Sin fertilización programada este mes",
          "san": "Vigilar: Virus del mosaico",
          "alerta": "Vigilar Virus del mosaico"
        },
        {
          "mes": "Septiembre",
          "etapa": "Establecimiento",
          "riego": "Cada 3-4 días · 10-15 L",
          "nutr": "Compost + guano (3-4 kg/planta)",
          "san": "Vigilar: Virus del mosaico",
          "alerta": "Vigilar Virus del mosaico"
        },
        {
          "mes": "Octubre",
          "etapa": "Establecimiento",
          "riego": "Cada 3-4 días · 10-15 L",
          "nutr": "Sin fertilización programada este mes",
          "san": "Vigilar: Virus del mosaico",
          "alerta": "Vigilar Virus del mosaico"
        },
        {
          "mes": "Noviembre",
          "etapa": "Establecimiento",
          "riego": "Cada 3-4 días · 10-15 L",
          "nutr": "Sin fertilización programada este mes",
          "san": "Vigilar: Virus del mosaico",
          "alerta": "Vigilar Virus del mosaico"
        },
        {
          "mes": "Diciembre",
          "etapa": "Floración-cuaja",
          "riego": "Cada 4-5 días · 15-20 L",
          "nutr": "Nitrato de potasio (80-100 g/planta)",
          "san": "Vigilar: Virus del mosaico",
          "alerta": "Vigilar Virus del mosaico"
        }
      ],
      "cos": {
        "Cuándo": "Todo el año en climas favorables, principal oto-invierno",
        "Cómo saber": "Piel amarillo-verdosa, aroma intenso característico",
        "Técnica": "Cortar con cuchillo o tijera dejando un trozo de pedúnculo",
        "Postcosecha": "Se conserva 1-2 semanas a temperatura ambiente fresca",
        "Rendimiento esperado": "20-40 kg/planta/año"
      }
    },
    "fenologia": {
      "Norte": null,
      "Valparaíso-Aconcagua": {
        "brotacion": "Sep-Oct",
        "floracion": "Dic",
        "cuaja": "Ene-Feb",
        "cos_ini": "Todo año",
        "cos_fin": "Todo año",
        "notas": "94% de la superficie nacional entre Coquimbo-Valparaíso."
      },
      "Santiago-RM": null,
      "Centro-Sur": null,
      "Transición": null,
      "Sur": null
    },
    "consejos": [
      "Especie ÚNICA en el mundo: solo crece en Chile. Fruto en 8-12 meses desde semilla.",
      "Produce TODO EL AÑO en zonas sin heladas: sin pausa, sin estación seca.",
      "El virus de la mancha anular (PRSV) es incurable y se propaga por áfidos. Comprar solo plantas certificadas.",
      "La raíz NO tolera encharcamiento ni siquiera 48 horas: drenaje perfecto es obligatorio.",
      "Fruto inmaduro: se usa cocido como verdura. Maduro: dulce, suave, semillas negras."
    ]
  },
  "Peral": {
    "ficha": {
      "nc": "Pyrus communis",
      "gr": "Pomácea",
      "desc": {
        "Requerimiento hídrico": "Medio-Alto",
        "Suelo": "Franco-arcilloso, tolerante, buen drenaje",
        "pH del suelo": "6.0-7.5",
        "Exposición solar": "Sol pleno",
        "Época de plantación": "Jun-Ago (reposo)",
        "Distancia de plantación": "4-5 m",
        "Nivel de mantenimiento": "Medio",
        "Tiempo hasta producción": "3-4 años",
        "Vida productiva": "40 – 75 años",
        "Compatibilidad en patio": "Sí",
        "Compatibilidad en maceta": "Con portainjerto enanizante (BA29, maceta ≥80 L)",
        "Horas de frío necesarias": "600-1000 horas bajo 7°C",
        "Temperatura mínima": "-18°C planta reposo / -2°C flor",
        "Temperatura máxima": "32°C",
        "Polinización": "Necesita polinizador compatible (Williams con Packham's, etc.)",
        "Variedades recomendadas": "Williams, Packham's Triumph, Abate Fetel, Beurré d'Anjou",
        "Tamaño adulto": "6 – 8 metros (puede controlarse con poda)",
        "Zonas recomendadas": "",
        "Observaciones": "Fuego bacteriano: desinfectar tijeras entre cortes en focos activos."
      },
      "riego": [
        {
          "etapa": "Brotación",
          "meses": "Sep",
          "freq": "Cada 10 días",
          "vol": "25 L",
          "senal": "Hojas brotan",
          "tip": "Similar a manzano. Peral tolera mejor suelos húmedos que manzano (raíces más profundas)"
        },
        {
          "etapa": "Floración",
          "meses": "Oct",
          "freq": "Cada 7 días",
          "vol": "30 L",
          "senal": "Flores blancas",
          "tip": "NECESITA polinizador (otra variedad). Las flores del peral producen menos néctar que manzano → abejas las visitan menos → polinización más difícil"
        },
        {
          "etapa": "Cuaja",
          "meses": "Oct-Nov",
          "freq": "Cada 7 días",
          "vol": "40 L",
          "senal": "Frutitos verdes",
          "tip": "El peral cuaja menos frutos que el manzano naturalmente. Por eso la polinización cruzada es tan importante"
        },
        {
          "etapa": "Crecimiento",
          "meses": "Nov-Ene",
          "freq": "Cada 5-7 días",
          "vol": "50-60 L",
          "senal": "Peras creciendo",
          "tip": "Ciclo largo como manzano. La pera acumula azúcar y ácidos lentamente"
        },
        {
          "etapa": "Maduración",
          "meses": "Feb-Mar",
          "freq": "Cada 7 días",
          "vol": "50 L",
          "senal": "Cambio color sutil",
          "tip": "IMPORTANTE: la pera NO se cosecha madura del árbol. Se cosecha VERDE FIRME y madura en casa/frío. En el árbol se pone harinosa"
        },
        {
          "etapa": "Postcosecha",
          "meses": "Abr-May",
          "freq": "Cada 10 días",
          "vol": "30 L",
          "senal": "Hojas activas",
          "tip": "Reservas para próximo año"
        },
        {
          "etapa": "Reposo",
          "meses": "Jun-Ago",
          "freq": "Mínimo",
          "vol": "Solo si seco",
          "senal": "Sin hojas",
          "tip": "Muy resistente al frío"
        }
      ],
      "fert": [
        {
          "mes": "Ago",
          "fase": "Pre-brotación",
          "prod": "Compost + salitre",
          "dosis": "5 kg + 200g",
          "donde": "Bajo copa",
          "porque": "Similar a manzano"
        },
        {
          "mes": "Sep",
          "fase": "Brotación",
          "prod": "Sulfato amonio",
          "dosis": "200g",
          "donde": "Bajo copa",
          "porque": "Nitrógeno para hojas"
        },
        {
          "mes": "Oct",
          "fase": "Floración-cuaja",
          "prod": "Foliar boro",
          "dosis": "5g/20L",
          "donde": "Pulverizar",
          "porque": "Boro CRÍTICO para tubo polínico en peral. Sin boro, la flor se abre pero no cuaja fruto (el polen no llega al óvulo)"
        },
        {
          "mes": "Nov-Dic",
          "fase": "Crecimiento",
          "prod": "Nitrato potasio + calcio foliar",
          "dosis": "200g NK + 20g CaCl2/20L",
          "donde": "Bajo copa + foliar",
          "porque": "Calcio da firmeza. El peral tiene más riesgo de 'internal breakdown' (descomposición interna) que manzano si falta calcio"
        },
        {
          "mes": "Feb",
          "fase": "Maduración",
          "prod": "NO fertilizar",
          "dosis": "—",
          "donde": "—",
          "porque": "Nitrógeno retrasa maduración y reduce firmeza"
        },
        {
          "mes": "Abr-May",
          "fase": "Postcosecha",
          "prod": "Compost + superfosfato",
          "dosis": "5 kg + 200g",
          "donde": "Bajo copa",
          "porque": "Fósforo para raíces y yemas florales"
        }
      ],
      "san": [
        {
          "nombre": "Fuego bacteriano (Erwinia amylovora)",
          "sintoma": "Brotes negros como quemados, hojas colgando muertas",
          "epoca": "Primavera lluviosa",
          "org": "Cobre en floración",
          "quim": "Estreptomicina (no autorizada Chile)",
          "fisiologia": "Bacteria entra por las flores con lluvia/rocío. CORTAR 30 cm más abajo de síntoma visible. DESINFECTAR tijera entre CADA corte con alcohol 70%. Quemar ramas. La bacteria más temida en pomáceas"
        },
        {
          "nombre": "Sarna del peral (Venturia pirina)",
          "sintoma": "Manchas negras en hojas y frutos",
          "epoca": "Primavera-otoño",
          "org": "Caldo bordelés",
          "quim": "Captan o Difenoconazol",
          "fisiologia": "Similar a sarna del manzano: el hongo sobrevive en hojas caídas. Recoger y quemar hojas en otoño corta el ciclo"
        },
        {
          "nombre": "Psila del peral (Cacopsylla pyri)",
          "sintoma": "Hojas pegajosas y negras (fumagina)",
          "epoca": "Primavera-verano",
          "org": "Aceite mineral + jabón",
          "quim": "Spirotetramat",
          "fisiologia": "La psila excreta 'melaza' abundante donde crece el hongo negro (fumagina). La fumagina cubre la hoja y bloquea la fotosíntesis → hoja funciona al 50%"
        },
        {
          "nombre": "Carpocapsa",
          "sintoma": "Gusano en peras",
          "epoca": "Oct-Mar",
          "org": "Trampas feromona + virus",
          "quim": "Spinosad",
          "fisiologia": "Misma polilla que ataca manzano. Mismas trampas, mismo control"
        }
      ],
      "poda": [
        {
          "tipo": "Formación (año 1-5)",
          "cuando": "Jun-Ago",
          "que": "Eje central piramidal ALTO. Peral crece más vertical que manzano",
          "herr": "Tijera + serrucho",
          "porque": "El peral tiene dominancia apical fuerte: quiere crecer hacia arriba. Formar en eje central respeta su naturaleza",
          "error": "Peral es más vertical que manzano, no forzar copa abierta"
        },
        {
          "tipo": "Producción",
          "cuando": "Jun-Ago",
          "que": "Sacar verticales, cruzadas, viejas. Despuntar ramas largas",
          "herr": "Tijera + serrucho",
          "porque": "Peral produce en lamburdas y dardos que duran 10+ años. Son las ramitas cortas con yema gorda. NO cortarlas",
          "error": "Mucha poda = responde con chupones"
        },
        {
          "tipo": "Raleo",
          "cuando": "Nov (2 cm)",
          "que": "Dejar 1 fruto por dardo, separados 15 cm",
          "herr": "A mano",
          "porque": "Peral también alterna (un año mucho, otro poco). Raleo atenúa",
          "error": "Sin raleo = chicas"
        }
      ],
      "cal": [
        {
          "mes": "Enero",
          "etapa": "Cosecha temprana (Williams)",
          "riego": "Cada 7-10 días",
          "nutr": "Sulfato de potasio",
          "san": "Codling moth, Psila",
          "alerta": "Cosechar ANTES de madurar: completar maduración postcosecha"
        },
        {
          "mes": "Febrero",
          "etapa": "Cosecha media",
          "riego": "Cada 7-10 días",
          "nutr": "Ninguna",
          "san": "Codling moth",
          "alerta": "Refrigerar para completar maduración"
        },
        {
          "mes": "Marzo",
          "etapa": "Cosecha tardía (Packham, Abate)",
          "riego": "Reducir",
          "nutr": "Ninguna",
          "san": "Chanchito",
          "alerta": "Packham'S Triumph: cosechar antes de madurar"
        },
        {
          "mes": "Abril",
          "etapa": "Postcosecha",
          "riego": "Cada 14-20 días",
          "nutr": "Compost 15-20 kg",
          "san": "Revisión",
          "alerta": "Inicio caída de hojas"
        },
        {
          "mes": "Mayo",
          "etapa": "Postcosecha / Reposo",
          "riego": "Reducir",
          "nutr": "Ninguna",
          "san": "Caldo bordelés",
          "alerta": "Aplicar cobre en caída de hoja"
        },
        {
          "mes": "Junio",
          "etapa": "Reposo invernal / Poda",
          "riego": "Mínimo",
          "nutr": "Superfosfato",
          "san": "Aceite mineral",
          "alerta": "Inicio de poda"
        },
        {
          "mes": "Julio",
          "etapa": "Reposo / Poda",
          "riego": "Mínimo",
          "nutr": "Ninguna",
          "san": "Inspección fuego bacteriano",
          "alerta": "Finalizar poda"
        },
        {
          "mes": "Agosto",
          "etapa": "Pre-brotación",
          "riego": "Retomar",
          "nutr": "Urea 100-150 g",
          "san": "Caldo bordelés",
          "alerta": "Preparar para floración"
        },
        {
          "mes": "Septiembre",
          "etapa": "Floración",
          "riego": "Cada 7-10 días",
          "nutr": "NPK 10-20-10",
          "san": "Fuego bacteriano, Sarna, Áfidos",
          "alerta": "Verificar abejas para polinización"
        },
        {
          "mes": "Octubre",
          "etapa": "Cuaje",
          "riego": "Cada 7 días",
          "nutr": "Nitrato de calcio",
          "san": "Sarna, Psila",
          "alerta": "Raleo a los 30-45 días"
        },
        {
          "mes": "Noviembre",
          "etapa": "Engrose",
          "riego": "Cada 5-7 días",
          "nutr": "Nitrato de potasio",
          "san": "Oídio, Codling moth",
          "alerta": "Control codling moth"
        },
        {
          "mes": "Diciembre",
          "etapa": "Engrose / Pre-cosecha",
          "riego": "Cada 5-7 días",
          "nutr": "Nitrato de potasio",
          "san": "Codling moth, Chanchito",
          "alerta": "Inicio color en tempranas"
        }
      ],
      "cos": {
        "Cuándo": "Feb a Abr según variedad. Williams (Bartlett): feb-mar. Packham's: mar-abr. Beurré Bosc: mar",
        "Cómo saber": "COSECHAR VERDE FIRME. Suelta al girar 90° hacia arriba. Semillas marrones. NO esperar que madure en árbol",
        "Técnica": "IMPORTANTÍSIMO: peral se cosecha verde y madura EN CASA o en frío. Si madura en árbol = textura harinosa, 'arenosa'. La razón: la pera convierte almidón en azúcar DESPUÉS de cosechada, no antes como la manzana",
        "Postcosecha": "Madura en mesa 5-10 días (se ablanda y perfuma). Refri 0°C: 2-6 meses según variedad. Packham's aguanta 6 meses en frío",
        "Rendimiento esperado": "60-200 kg/árbol adulto"
      }
    },
    "fenologia": {
      "Norte": {
        "brotacion": "Ago",
        "floracion": "Sep",
        "cuaja": "Oct",
        "cos_ini": "Ene",
        "cos_fin": "Mar",
        "notas": "Limitado por horas frío. Polinizador obligatorio."
      },
      "Valparaíso-Aconcagua": {
        "brotacion": "Sep",
        "floracion": "Sep-Oct",
        "cuaja": "Oct",
        "cos_ini": "Feb",
        "cos_fin": "Abr",
        "notas": "Interior posible. Packham's, Williams."
      },
      "Santiago-RM": {
        "brotacion": "Sep",
        "floracion": "Oct",
        "cuaja": "Oct-Nov",
        "cos_ini": "Feb",
        "cos_fin": "Abr",
        "notas": "Packham's y Williams. Cosechar VERDE FIRME."
      },
      "Centro-Sur": {
        "brotacion": "Sep",
        "floracion": "Oct",
        "cuaja": "Oct-Nov",
        "cos_ini": "Feb",
        "cos_fin": "May",
        "notas": "Buena zona. Cosecha firme: madura en casa."
      },
      "Transición": {
        "brotacion": "Sep-Oct",
        "floracion": "Oct",
        "cuaja": "Nov",
        "cos_ini": "Mar",
        "cos_fin": "May",
        "notas": "Posible. Tardía. Riesgo fuego bacteriano en lluvias."
      },
      "Sur": {
        "brotacion": "Oct",
        "floracion": "Oct-Nov",
        "cuaja": "Nov",
        "cos_ini": "Mar",
        "cos_fin": "Jun",
        "notas": "Marginal. Variedades rústicas. RIESGO alta lluvia."
      }
    },
    "consejos": [
      "Cosechar VERDE FIRME y madurar en casa: en el árbol la pera se pone harinosa.",
      "NECESITA polinizador: Packham's + Williams es la combinación clásica.",
      "Fuego bacteriano (Erwinia): cortar 30 cm más abajo del síntoma y desinfectar la tijera ENTRE CADA CORTE.",
      "El peral vive 50+ años produciendo: es inversión de largo plazo.",
      "Pera asiática (Nashi) se cosecha MADURA del árbol (al revés de la europea): crocante como manzana."
    ]
  },
  "Pomelo": {
    "ficha": {
      "nc": "Citrus × paradisi",
      "gr": "Cítrico",
      "desc": {
        "Requerimiento hídrico": "Medio-Alto",
        "Suelo": "Franco, buen drenaje",
        "pH del suelo": "6.0-7.0",
        "Exposición solar": "Sol pleno",
        "Época de plantación": "Primavera u otoño",
        "Distancia de plantación": "4-5 m",
        "Nivel de mantenimiento": "Bajo",
        "Tiempo hasta producción": "3-4 años",
        "Vida productiva": "30 – 50 años",
        "Compatibilidad en patio": "Sí",
        "Compatibilidad en maceta": "Sí (maceta ≥60 L)",
        "Horas de frío necesarias": "No requiere / no aplica (especie subtropical o sin receso invernal)",
        "Temperatura mínima": "-2°C planta",
        "Temperatura máxima": "38°C",
        "Polinización": "Autofértil",
        "Variedades recomendadas": "Ruby Red (rosado), Marsh Seedless (blanco), Star Ruby",
        "Tamaño adulto": "5 – 8 metros (árbol grande)",
        "Zonas recomendadas": "",
        "Observaciones": "Necesita acumulación de frío invernal moderado para desarrollar dulzor."
      },
      "riego": [
        {
          "etapa": "Primavera",
          "meses": "Sep-Nov",
          "freq": "Cada 7-10 días",
          "vol": "40 L",
          "senal": "Brillantes",
          "tip": "Pomelo es un árbol GRANDE: necesita más agua que otros cítricos"
        },
        {
          "etapa": "Verano",
          "meses": "Dic-Feb",
          "freq": "Cada 4-7 días",
          "vol": "70-90 L",
          "senal": "Firmes",
          "tip": "Fruto grande = mucha agua. Es el cítrico de mayor tamaño"
        },
        {
          "etapa": "Otoño-Invierno",
          "meses": "Mar-Ago",
          "freq": "Cada 10-15 días",
          "vol": "30-40 L",
          "senal": "Firmes",
          "tip": "Mejor sabor en INVIERNO: el frío concentra azúcares y reduce la amargura de la naringina"
        }
      ],
      "fert": [
        {
          "mes": "Sep",
          "fase": "Despertar",
          "prod": "Sulfato amonio + compost",
          "dosis": "250g + 6 kg",
          "donde": "Bajo copa",
          "porque": "Árbol grande = más fertilizante"
        },
        {
          "mes": "Nov",
          "fase": "Floración",
          "prod": "Foliar boro",
          "dosis": "2g/20L",
          "donde": "Pulverizar",
          "porque": "Boro para cuaja"
        },
        {
          "mes": "Dic-Ene",
          "fase": "Crecimiento",
          "prod": "Nitrato potasio",
          "dosis": "300g",
          "donde": "Bajo copa",
          "porque": "Fruto grande necesita mucho potasio"
        },
        {
          "mes": "Mar-Abr",
          "fase": "Maduración",
          "prod": "Sulpomag",
          "dosis": "200g",
          "donde": "Bajo copa",
          "porque": "Dulzor y color rosado (en Star Ruby el color viene de licopeno, mismo antioxidante del tomate)"
        }
      ],
      "san": [
        {
          "nombre": "Cochinilla",
          "sintoma": "Costras",
          "epoca": "Todo año",
          "org": "Aceite mineral",
          "quim": "Buprofezin",
          "fisiologia": "Ver limonero"
        },
        {
          "nombre": "Pulgón",
          "sintoma": "Brotes enrollados",
          "epoca": "Primavera",
          "org": "Jabón potásico",
          "quim": "Imidacloprid",
          "fisiologia": "Ver limonero"
        },
        {
          "nombre": "Mancha grasienta (Mycosphaerella citri)",
          "sintoma": "Manchas aceitosas oscuras bajo hojas",
          "epoca": "Otoño-invierno",
          "org": "Cobre otoñal",
          "quim": "Cobre + Mancozeb",
          "fisiologia": "El hongo prospera en hojas húmedas de otoño. Las 'manchas grasientas' son masas de esporas. Recoger hojas caídas rompe el ciclo"
        }
      ],
      "poda": [
        {
          "tipo": "Formación",
          "cuando": "Año 1-4",
          "que": "Copa redondeada grande",
          "herr": "Tijera + serrucho",
          "porque": "Pomelo es de los cítricos más grandes (6-10 m). Necesita ESPACIO",
          "error": "Es grande"
        },
        {
          "tipo": "Limpieza",
          "cuando": "Sep o Mar",
          "que": "Secas, ramas bajas, chupones",
          "herr": "Tijera + serrucho",
          "porque": "Levantar copa del suelo. Eliminar ramas interiores densas para ventilación",
          "error": "Es grande, necesita mantención"
        }
      ],
      "cal": [
        {
          "mes": "Enero",
          "etapa": "Engrose (frutos del año anterior)",
          "riego": "Cada 10-14 días",
          "nutr": "Ninguna",
          "san": "Chanchito, Cochinilla",
          "alerta": "Los pomelos tardan 12-14 meses desde floración"
        },
        {
          "mes": "Febrero",
          "etapa": "Engrose / Pre-maduración",
          "riego": "Cada 10-14 días",
          "nutr": "Nitrato de potasio",
          "san": "Mosca mediterránea",
          "alerta": "Inicio de color"
        },
        {
          "mes": "Marzo",
          "etapa": "Maduración temprana",
          "riego": "Cada 10-14 días",
          "nutr": "Ninguna",
          "san": "Mosca mediterránea",
          "alerta": "Ruby Red inicia maduración"
        },
        {
          "mes": "Abril",
          "etapa": "Cosecha principal",
          "riego": "Cada 10-14 días",
          "nutr": "Urea 200 g",
          "san": "Chanchito",
          "alerta": "Cosecha Ruby Red y Marsh"
        },
        {
          "mes": "Mayo",
          "etapa": "Cosecha / Post-cosecha",
          "riego": "Cada 7-10 días",
          "nutr": "NPK 15-15-15",
          "san": "Minador, Trips",
          "alerta": "Floración para próxima temporada"
        },
        {
          "mes": "Junio",
          "etapa": "Cuaje",
          "riego": "Cada 7 días",
          "nutr": "Nitrato de calcio",
          "san": "Cochinilla",
          "alerta": "Poda post-cosecha"
        },
        {
          "mes": "Julio",
          "etapa": "Engrose temprano",
          "riego": "Cada 5-7 días",
          "nutr": "Nitrato de potasio",
          "san": "Minador, Chanchito",
          "alerta": "Alta demanda hídrica"
        },
        {
          "mes": "Agosto",
          "etapa": "Engrose",
          "riego": "Cada 5-7 días",
          "nutr": "NPK 15-15-15",
          "san": "Minador, Trips",
          "alerta": "Frutos creciendo"
        },
        {
          "mes": "Septiembre",
          "etapa": "Floración / Cuaje",
          "riego": "Cada 7 días",
          "nutr": "Nitrato de calcio",
          "san": "Minador, Chanchito",
          "alerta": "Nueva floración principal"
        },
        {
          "mes": "Octubre",
          "etapa": "Cuaje / Engrose",
          "riego": "Cada 7-10 días",
          "nutr": "Nitrato de potasio",
          "san": "Chanchito, Cochinilla",
          "alerta": "Cuaje en curso"
        },
        {
          "mes": "Noviembre",
          "etapa": "Engrose",
          "riego": "Cada 10-14 días",
          "nutr": "Nitrato de potasio",
          "san": "Chanchito, Trips",
          "alerta": "Frutos engrosando lentamente"
        },
        {
          "mes": "Diciembre",
          "etapa": "Engrose",
          "riego": "Cada 10-14 días",
          "nutr": "Ninguna",
          "san": "Cochinilla, Mosca",
          "alerta": "Frutos del año siguiendo su ciclo largo"
        }
      ],
      "cos": {
        "Cuándo": "Jun a Oct (INVIERNO). Mejor sabor con frío. Star Ruby rosado, Marsh blanco",
        "Cómo saber": "Color amarillo/rosado según variedad. Dulce-amargo al probar. Mejor después de heladas suaves",
        "Técnica": "Tijera o girar. Pomelo puede quedarse en árbol MESES sin perder calidad",
        "Postcosecha": "Mesa: 3-4 semanas. Refri: 2-3 meses. Pomelo AGUANTA más que cualquier cítrico",
        "Rendimiento esperado": "100-400 kg/árbol adulto"
      }
    },
    "fenologia": {
      "Norte": {
        "brotacion": "Todo año",
        "floracion": "Sep-Oct",
        "cuaja": "Oct-Nov",
        "cos_ini": "Jun",
        "cos_fin": "Oct",
        "notas": "Viable con riego. Mejor sabor con frío invernal."
      },
      "Valparaíso-Aconcagua": {
        "brotacion": "Todo año",
        "floracion": "Sep-Oct",
        "cuaja": "Oct-Nov",
        "cos_ini": "Jun",
        "cos_fin": "Oct",
        "notas": "Quillota 35 ha. Star Ruby y Marsh. Espacio: 6-10 m."
      },
      "Santiago-RM": {
        "brotacion": "Todo año",
        "floracion": "Oct",
        "cuaja": "Nov",
        "cos_ini": "Jul",
        "cos_fin": "Oct",
        "notas": "Marginal. Solo microclimas muy protegidos. RIESGO."
      },
      "Centro-Sur": null,
      "Transición": null,
      "Sur": null
    },
    "consejos": [
      "Pomelo necesita MUCHO ESPACIO: hasta 6-10 metros. Plante lejos de construcciones.",
      "Mejor sabor en INVIERNO: el frío reduce la naringina (amargo) y concentra azúcares.",
      "ATENCIÓN MÉDICA: el pomelo interactúa con muchos medicamentos (estatinas, antihistamínicos).",
      "Star Ruby: rosado, dulce, sin pepas. Marsh: blanco, clásico.",
      "El pomelo puede quedarse meses en el árbol sin perder calidad."
    ]
  },
  "Vid": {
    "ficha": {
      "nc": "Vitis vinifera",
      "gr": "Vid",
      "desc": {
        "Requerimiento hídrico": "Medio (déficit controlado mejora calidad de fruta)",
        "Suelo": "Amplio rango, prefiere suelos con buen drenaje, pedregosos",
        "pH del suelo": "6.0-7.5",
        "Exposición solar": "Sol pleno, ideal contra pérgola o muro",
        "Época de plantación": "Jun-Ago (reposo)",
        "Distancia de plantación": "2-3 m (parronal domiciliario)",
        "Nivel de mantenimiento": "Medio (poda anual y despunte de verano)",
        "Tiempo hasta producción": "2-3 años",
        "Vida productiva": "30 – 80+ años",
        "Compatibilidad en patio": "Sí, excelente (pérgola)",
        "Compatibilidad en maceta": "Limitado (mejor en el suelo junto a estructura)",
        "Horas de frío necesarias": "100-500 horas bajo 7°C",
        "Temperatura mínima": "-8°C planta reposo / -1°C brote verde",
        "Temperatura máxima": "38°C",
        "Polinización": "Autofértil",
        "Variedades recomendadas": "Uva de mesa: Thompson Seedless, Red Globe, Crimson. Vino: Cabernet Sauvignon, Carmenère, Chardonnay.",
        "Tamaño adulto": "Controlada por la poda (puede cubrir grandes superficies si se deja crecer)",
        "Zonas recomendadas": "",
        "Observaciones": "Excelente para cubrir pérgolas de patio: sombra en verano + fruta."
      },
      "riego": [
        {
          "etapa": "Brotación",
          "meses": "Sep",
          "freq": "Cada 10 días",
          "vol": "15-20 L/planta",
          "senal": "Yemas brotan, hojas salen",
          "tip": "Antes de brotar, la vid 'llora' (gotea savia por los cortes de poda). Esto indica que las raíces ya están activas bombeando agua y nutrientes hacia arriba"
        },
        {
          "etapa": "Floración",
          "meses": "Nov",
          "freq": "Cada 7-10 días",
          "vol": "25-30 L",
          "senal": "Flores diminutas",
          "tip": "NO exceso agua en flor: provoca 'corrimiento' (las flores no cuajan y caen). La razón: exceso de vigor vegetativo compite con las flores por los recursos. El brote crece tanto que 'roba' azúcar a la flor"
        },
        {
          "etapa": "Cuaja-crecimiento",
          "meses": "Nov-Dic",
          "freq": "Cada 5-7 días",
          "vol": "30-40 L",
          "senal": "Grano formándose",
          "tip": "Período crítico. Los granos se llenan de agua+ácido tartárico+ácido málico. Los ácidos se forman AHORA; después solo disminuyen"
        },
        {
          "etapa": "Envero-maduración",
          "meses": "Ene-Feb",
          "freq": "Cada 7-10 días o REDUCIR",
          "vol": "20-30 L",
          "senal": "Uvas cambian color",
          "tip": "ENVERO: los granos cambian de verde a rojo/amarillo. Los azúcares suben rápidamente, los ácidos bajan. Reducir agua CONCENTRA azúcar. Bol. INIA 383: estrés hídrico moderado mejora calidad"
        },
        {
          "etapa": "Maduración final",
          "meses": "Feb-Mar",
          "freq": "Cortar o mínimo",
          "vol": "Casi nada",
          "senal": "Uvas dulces",
          "tip": "Cortar riego 15-20 días antes cosecha. Sin agua, la planta concentra TODO en la fruta: más azúcar, más color, más aroma. Es la filosofía del 'estrés controlado'"
        }
      ],
      "fert": [
        {
          "mes": "Ago",
          "fase": "Pre-brotación",
          "prod": "Compost + salitre",
          "dosis": "3 kg + 100g/planta",
          "donde": "Al pie",
          "porque": "NO EXAGERAR nitrógeno en vid. Exceso N = mucho follaje, poca fruta, peor calidad. La vid de viña produce MEJOR con estrés moderado"
        },
        {
          "mes": "Oct",
          "fase": "Crecimiento",
          "prod": "Foliar boro + zinc",
          "dosis": "2g B + 5g Zn / 20L",
          "donde": "Pulverizar",
          "porque": "Boro para cuaja del grano. Zinc para crecimiento del grano (activa auxinas). Deficiencia de zinc = granos chicos irregulares ('millerandage')"
        },
        {
          "mes": "Nov",
          "fase": "Cuaja",
          "prod": "Foliar P-K",
          "dosis": "10g/20L",
          "donde": "Pulverizar",
          "porque": "Potasio para transporte de azúcar de hojas a racimo"
        },
        {
          "mes": "Dic-Ene",
          "fase": "Envero",
          "prod": "Sulpomag",
          "dosis": "150g/planta",
          "donde": "Al pie",
          "porque": "Potasio es EL nutriente de la vid: concentra azúcar y color. El Mg mantiene hojas funcionales cuando más se necesitan (verano)"
        },
        {
          "mes": "May",
          "fase": "Postcosecha",
          "prod": "Compost + superfosfato",
          "dosis": "3 kg + 100g",
          "donde": "Al pie",
          "porque": "Reservas en madera para próximo año"
        }
      ],
      "san": [
        {
          "nombre": "Oidio (Uncinula necator)",
          "sintoma": "Polvo blanco en hojas, brotes y racimos",
          "epoca": "Primavera-verano",
          "org": "Azufre mojable 250g/100L o espolvoreo",
          "quim": "Penconazol, Myclobutanil",
          "fisiologia": "LA PEOR enfermedad de la vid. Bol. INIA 383 y Serie Quilamapu: azufre preventivo cada 15 días desde brotación. El hongo crece SOBRE la superficie de la hoja alimentándose de células externas"
        },
        {
          "nombre": "Mildiú (Plasmopara viticola)",
          "sintoma": "Manchas amarillo-aceitosas arriba, polvo blanco abajo",
          "epoca": "Primavera lluviosa",
          "org": "Caldo bordelés",
          "quim": "Metalaxyl + Mancozeb",
          "fisiologia": "El hongo necesita agua libre (lluvia, rocío) para germinar. Las zoosporas nadan en el agua hasta encontrar un estoma (poro de la hoja) por donde entran. Cobre PREVENTIVO antes de lluvia"
        },
        {
          "nombre": "Botrytis (Botrytis cinerea)",
          "sintoma": "Racimos con moho gris",
          "epoca": "Maduración con humedad",
          "org": "Quitar hojas alrededor racimos (deshoje), ralear racimos",
          "quim": "Iprodione, Switch",
          "fisiologia": "El deshoje en enero expone racimos al AIRE y SOL: el aire seca la humedad donde crece Botrytis. Sin deshoje, racimos húmedos se pudren"
        },
        {
          "nombre": "Polilla del racimo (Lobesia botrana)",
          "sintoma": "Telas y gusanos en granos, pudrición",
          "epoca": "Floración y envero",
          "org": "Trampas feromona",
          "quim": "Spinosad",
          "fisiologia": "2 GENERACIONES: 1ra ataca flores, 2da ataca granos en envero. Trampas desde floración"
        }
      ],
      "poda": [
        {
          "tipo": "Formación (año 1-3)",
          "cuando": "Jul (sin hojas)",
          "que": "Año 1: dejar 1 brote vertical (futuro tronco). Año 2: formar brazos en estructura. Año 3: primera producción",
          "herr": "Tijera",
          "porque": "La vid es una ENREDADERA: sin estructura (parrón, espaldera, pérgola) crece por el suelo. La formación define dónde irán los racimos toda la vida",
          "error": "Sin estructura = selva improductiva"
        },
        {
          "tipo": "Poda invernal (LA MÁS IMPORTANTE)",
          "cuando": "Jul (sin hojas)",
          "que": "Podar cargadores a 6-10 yemas, pitones a 2 yemas",
          "herr": "Tijera de podar",
          "porque": "La vid SOLO produce fruta en brotes del año que nacen de madera del año anterior. Bol. INIA 383: la poda define el 80% de la producción. Cargador = rama larga para producir. Pitón = rama corta para renovar",
          "error": "No podar = selva. Podar mal = poca o mucha fruta"
        },
        {
          "tipo": "Desbrote",
          "cuando": "Oct (15-20 cm)",
          "que": "Sacar brotes dobles, sin racimo, mal ubicados",
          "herr": "A mano",
          "porque": "Cada yema puede producir 2-3 brotes. Dejar solo 1 (el más fuerte con racimo). Los otros son 'ladrones' de energía",
          "error": "Dejar 1 brote/yema"
        },
        {
          "tipo": "Deshoje",
          "cuando": "Ene-Feb",
          "que": "Sacar 2-3 hojas alrededor de cada racimo",
          "herr": "A mano",
          "porque": "CRÍTICO para prevenir Botrytis y mejorar color. La luz directa al racimo activa la síntesis de antocianinas (color rojo). Sin luz = uva pálida sin color",
          "error": "No sacar todas: quemadura solar"
        }
      ],
      "cal": [
        {
          "mes": "Enero",
          "etapa": "Envero / Maduración",
          "riego": "Reducir gradualmente",
          "nutr": "Sulfato de potasio",
          "san": "Botrytis, Polilla",
          "alerta": "Reducir riego concentra azúcares"
        },
        {
          "mes": "Febrero",
          "etapa": "Cosecha uva de mesa / tardía",
          "riego": "Mínimo",
          "nutr": "Ninguna",
          "san": "Botrytis",
          "alerta": "Cosechar con brix sobre 17-18°"
        },
        {
          "mes": "Marzo",
          "etapa": "Post-cosecha",
          "riego": "Cada 14-20 días",
          "nutr": "Compost 5-8 kg",
          "san": "Revisión",
          "alerta": "Inicio caída de hojas"
        },
        {
          "mes": "Abril",
          "etapa": "Inicio reposo",
          "riego": "Mínimo",
          "nutr": "Ninguna",
          "san": "Ninguna",
          "alerta": "Hojas cayendo"
        },
        {
          "mes": "Mayo",
          "etapa": "Reposo invernal",
          "riego": "Mínimo",
          "nutr": "Ninguna",
          "san": "Aceite mineral",
          "alerta": "Conteo horas de frío"
        },
        {
          "mes": "Junio",
          "etapa": "Reposo / Poda",
          "riego": "Mínimo",
          "nutr": "Superfosfato al suelo",
          "san": "Inspección general",
          "alerta": "PODA INVERNAL: el momento más importante del año"
        },
        {
          "mes": "Julio",
          "etapa": "Reposo / Fin poda",
          "riego": "Mínimo",
          "nutr": "Ninguna",
          "san": "Ninguna",
          "alerta": "Finalizar poda antes de agosto"
        },
        {
          "mes": "Agosto",
          "etapa": "Pre-brotación (lloro)",
          "riego": "Retomar cada 10-14 días",
          "nutr": "Urea 100 g",
          "san": "Ninguna",
          "alerta": "La planta 'llora' savia: está despertando"
        },
        {
          "mes": "Septiembre",
          "etapa": "Brotación",
          "riego": "Cada 10-14 días",
          "nutr": "NPK 15-15-15",
          "san": "Mildiu, Oídio",
          "alerta": "Inicio programa fungicidas"
        },
        {
          "mes": "Octubre",
          "etapa": "Floración",
          "riego": "Reducir en floración",
          "nutr": "Boro foliar",
          "san": "Oídio, Polilla del racimo",
          "alerta": "NO regar en exceso: afecta cuaje"
        },
        {
          "mes": "Noviembre",
          "etapa": "Cuaje / Engrose",
          "riego": "Cada 7-10 días",
          "nutr": "Nitrato de calcio y potasio",
          "san": "Oídio, Trips, Chanchito",
          "alerta": "Aclareo de racimos si hay exceso"
        },
        {
          "mes": "Diciembre",
          "etapa": "Engrose / Pre-envero",
          "riego": "Cada 7-10 días",
          "nutr": "Nitrato de potasio",
          "san": "Botrytis, Chanchito",
          "alerta": "Deshoje para airear racimos"
        }
      ],
      "cos": {
        "Cuándo": "Dic-Feb (norte mesa), Feb-Abr (zona central), Mar-Abr (Ñuble Itata). Bol. INIA 383: según variedad y destino",
        "Cómo saber": "Color completo, grano dulce al PROBAR, raquis (escobajo) leñoso y marrón. Para vino: medir °Brix con refractómetro (22-26° según estilo)",
        "Técnica": "Tijera: cortar racimo completo por el pedúnculo. Cosechar mañana fresca. Manipular mínimo: la pruina (cera del grano) protege de deshidratación",
        "Postcosecha": "Mesa: 1-2 semanas. Refri 0°C: 1-2 meses. Para pasas: secar al sol 7-10 días (thompson seedless). Para vino: moler dentro de 24 horas de cosechada",
        "Rendimiento esperado": "8-15 kg/planta (espaldera), 30-50 kg (parrón domiciliario)"
      }
    },
    "fenologia": {
      "Norte": {
        "brotacion": "Ago",
        "floracion": "Oct",
        "cuaja": "Oct-Nov",
        "cos_ini": "Dic",
        "cos_fin": "Feb",
        "notas": "Uva mesa temprana. Valle Copiapó y Limarí. Bol. INIA 383."
      },
      "Valparaíso-Aconcagua": {
        "brotacion": "Sep",
        "floracion": "Oct-Nov",
        "cuaja": "Nov",
        "cos_ini": "Ene",
        "cos_fin": "Mar",
        "notas": "San Felipe: uva mesa. Casablanca: vinífera fría."
      },
      "Santiago-RM": {
        "brotacion": "Sep",
        "floracion": "Nov",
        "cuaja": "Nov-Dic",
        "cos_ini": "Feb",
        "cos_fin": "Abr",
        "notas": "Isla de Maipo, Pirque: vinífera. Ñuble: vid tradicional."
      },
      "Centro-Sur": {
        "brotacion": "Sep",
        "floracion": "Nov",
        "cuaja": "Nov-Dic",
        "cos_ini": "Feb",
        "cos_fin": "Abr",
        "notas": "Santa Cruz, Cauquenes: vinífera. Curicó: uva mesa."
      },
      "Transición": {
        "brotacion": "Sep-Oct",
        "floracion": "Nov",
        "cuaja": "Dic",
        "cos_ini": "Mar",
        "cos_fin": "Abr",
        "notas": "Itata: vid tradicional (País, Moscatel). Bol. INIA 383."
      },
      "Sur": null
    },
    "consejos": [
      "PODA INVERNAL OBLIGATORIA cada julio: sin poda, la vid no produce fruta de calidad (Bol. INIA 383).",
      "Oidio = enemigo N°1: azufre preventivo cada 15 días desde brotación. Sin azufre, pierde la cosecha.",
      "SIEMPRE plantar vid injertada sobre portainjerto americano: protege de Filoxera.",
      "El parrón domiciliario da sombra en verano + uva para la mesa.",
      "Deshoje en enero: expone racimos a luz y aire → color, salud y calidad.",
      "Crimson Seedless o Thompson: uva sin pepa. País o Italia: clásico parrón chileno."
    ]
  },
};
