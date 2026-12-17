// One daylight key, restrained neutral fill and separately switched accents.
// Values are shared by every quality tier and viewpoint.
export const STUDIO_LIGHTING={
 exposure:1.25,sun:2.5,ambient:.03,sky:.78,roomBounce:1.65,windowSky:2.2,environment:.42,
 cabinetBounce:1.60,
 sunPosition:[-28,13,5.5] as [number,number,number],sunTarget:[-8,-1,3.5] as [number,number,number],
 galleryPower:32,photographyPower:16,galleryTargetY:2.55,galleryColor:'#ffe9d2',coveIntensity:.55,
 shadowNear:.1,shadowFar:65,shadowRadius1K:7,
} as const;
export const STUDIO_MATERIALS={
 wall:'#e8e5df',wallRoughness:.95,plasterBump:.0035,ceiling:'#eeede8',
 chairRoughness:.40,chairClearcoat:.14,chairCoatRoughness:.34,
 floorTint:'#c5c6c1',floorRoughness:.84,floorCoat:.09,floorNormal:.14,
 paintRoughness:.73,paintCoat:.23,paintCoatRoughness:.36,
 glassOpacity:.055,glassRoughness:.075,
 ceramicRoughness:.19,ceramicCoat:.60,ceramicCoatRoughness:.085,woodRoughness:.45,woodCoat:.18,
} as const;
