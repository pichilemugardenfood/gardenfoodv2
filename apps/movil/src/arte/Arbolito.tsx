import Svg, { Circle, Ellipse, Path } from "react-native-svg";

/** El árbol en sus cuatro tamaños (`dim_edad`): 1 recién plantado … 4 grande. */
export function Arbolito({ edad, lado = 72, tinta = "#4f7347" }: { edad: 1 | 2 | 3 | 4; lado?: number; tinta?: string }) {
  const tronco = "#8a5a33";
  return (
    <Svg width={lado} height={lado} viewBox="0 0 80 80" aria-hidden>
      <Ellipse cx="40" cy="73" rx={[12, 17, 22, 28][edad - 1]} ry="4" fill="#5fa35f" opacity="0.45" />
      {edad === 1 ? (
        <>
          <Path d="M40 72 L40 52" stroke={tinta} strokeWidth="4" strokeLinecap="round" />
          <Path d="M40 56 C30 56 25 50 25 43 C35 43 40 48 40 56 Z" fill={tinta} />
          <Path d="M40 52 C49 52 54 46 54 39 C45 39 40 44 40 52 Z" fill="#6fae3f" />
        </>
      ) : null}
      {edad === 2 ? (
        <>
          <Path d="M40 72 L40 44" stroke={tronco} strokeWidth="5" strokeLinecap="round" />
          <Circle cx="40" cy="38" r="15" fill={tinta} />
          <Circle cx="46" cy="33" r="6" fill="#6fae3f" />
        </>
      ) : null}
      {edad === 3 ? (
        <>
          <Path d="M40 72 L40 42 M40 56 L49 47" stroke={tronco} strokeWidth="6" strokeLinecap="round" />
          <Circle cx="30" cy="36" r="14" fill={tinta} />
          <Circle cx="50" cy="36" r="14" fill={tinta} />
          <Circle cx="40" cy="25" r="15" fill={tinta} />
          <Circle cx="47" cy="23" r="6" fill="#6fae3f" />
          <Circle cx="29" cy="39" r="4" fill="#f08a3c" />
        </>
      ) : null}
      {edad === 4 ? (
        <>
          <Path d="M40 73 L40 40 M40 56 L52 44 M40 60 L29 48" stroke={tronco} strokeWidth="8" strokeLinecap="round" />
          <Circle cx="21" cy="36" r="16" fill={tinta} />
          <Circle cx="59" cy="36" r="16" fill={tinta} />
          <Circle cx="40" cy="22" r="19" fill={tinta} />
          <Circle cx="49" cy="17" r="7" fill="#6fae3f" />
          <Circle cx="22" cy="40" r="4.5" fill="#f08a3c" />
          <Circle cx="40" cy="33" r="4.5" fill="#f08a3c" />
          <Circle cx="59" cy="39" r="4.5" fill="#f08a3c" />
        </>
      ) : null}
    </Svg>
  );
}
