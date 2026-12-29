// Refine a material boundary in the original painting's colour space.
// Deep inside a panel the four labels agree, so the extra samples are
// confined to its outline. The exposed backing and moving panel must
// use the same silhouette at a junction of leaf, wood, cloth or sky.
export const silhouette=`
float proximity(vec3 value, vec3 anchor) {
  vec3 delta=value-anchor;
  // Keep a spatial contribution even on a strongly textured surface.
  return .065+.935/(1.+124.*dot(delta,delta));
}
float panelCoverage(sampler2D labels, sampler2D image, vec2 coord, float id){
  ivec2 dim=textureSize(labels,0);
  vec2 location=coord*vec2(dim)-.5;
  ivec2 origin=ivec2(floor(location));
  vec2 f=fract(location);
  ivec2 a=clamp(origin,ivec2(0),dim-1),b=clamp(origin+1,ivec2(0),dim-1);
  vec4 tags=vec4(texelFetch(labels,a,0).r,
     texelFetch(labels,ivec2(b.x,a.y),0).r,
     texelFetch(labels,ivec2(a.x,b.y),0).r,
     texelFetch(labels,b,0).r);
  vec4 inside=1.-step(vec4(.45),abs(tags*255.-id));
  vec4 spatial=vec4(1.-f.x,f.x,1.-f.x,f.x)*vec4(1.-f.y,1.-f.y,f.y,f.y);
  float broad=dot(spatial,inside);
  if(broad<.012||broad>.988)return step(.5,broad);
  // Use the original brushwork to keep a narrow spray in front of
  // bark, even where they share a coarse control cell.
  vec2 pa=(vec2(a)+.5)/vec2(dim),pb=(vec2(b)+.5)/vec2(dim);
  vec3 here=textureLod(image,coord,.36).rgb;
  vec4 fine=spatial*vec4(proximity(here,textureLod(image,pa,1.12).rgb),
     proximity(here,textureLod(image,vec2(pb.x,pa.y),1.12).rgb),
     proximity(here,textureLod(image,vec2(pa.x,pb.y),1.12).rgb),
     proximity(here,textureLod(image,pb,1.12).rgb));
  float match=dot(fine,inside)/dot(fine,vec4(1.));
  return smoothstep(.045,.955,mix(broad,match,.86));
}
`;
