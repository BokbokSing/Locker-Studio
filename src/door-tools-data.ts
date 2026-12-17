export const TOOL_RACK_DOOR='future2' as const;
export const RACK_MAGNETS=[{art:'duck',x:.94,y:-.36},{art:'butterfly',x:1.29,y:-.36},{art:'jellyfish',x:.94,y:-.70},{art:'crown',x:1.29,y:-.70},{art:'ship',x:.94,y:.20},{art:'elephant',x:1.29,y:.20}] as const;
export const TOOL_OBSTACLES=[{x:.44,y:-.42,w:.38,h:.84},...RACK_MAGNETS.map(m=>({x:m.x,y:m.y,w:.205,h:.205}))];
