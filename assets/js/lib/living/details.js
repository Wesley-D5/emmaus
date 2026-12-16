// Coordinates refer to the common 1942 × 809 painting space. The reader
// can zoom into these details without changing the lesson's guided stops.
const studies={
  'gen-33':[['Olive branches',652,147,2.16],['Red mantle',749,528,2.32],['Blue mantle',1580,523,2.26]],
  'mat-6':[['Poppies',1106,581,2.52],['Lilies',1632,303,1.87],['Bees',1371,355,2.69]],
  'gen-2':[['Fig leaves',1193,221,2.01],['Waterfall',1113,518,2.23],['Ripples',1318,615,2.88]],
  'mat-14':[['Blue mantle',1456,197,1.96],['Whitecaps',945,473,3.31],['First light',1674,159,2.57]],
  'psa-8':[['Olive tree',340,170,2.21],['Shooting stars',1050,174,2.03],['Mantle',1507,397,2.03]]
};

export function detailsFor(scene){
  if(studies[scene.id])return studies[scene.id];
  // Store chapter coordinates as integer percentages. They stay with the
  // corresponding artwork, including when saved for offline reading.
  return (scene.looks||[]).map(([label,x,y,z=2.36,crop])=>[label,x*19.42,y*8.09,z,crop]);
}
