import { RoundedBox } from '@react-three/drei';
import type { ComponentProps } from 'react';
// Drei uses the same radius for its face corners and extrusion bevel. A bevel
// larger than half the thickness reverses the extrusion and overlaps surfaces.
export function SolidBox({args=[1,1,1],radius=.05,...props}:ComponentProps<typeof RoundedBox>){
 const [width=1,height=1,depth=1]=args;
 const safeRadius=Math.min(radius,Math.min(width,height,depth)*.49);
 return <RoundedBox {...props} args={args} radius={safeRadius}/>;
}
