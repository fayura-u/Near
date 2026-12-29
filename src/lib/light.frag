precision highp float;
uniform vec2 resolution;
uniform vec2 pointer;
uniform float time;
uniform sampler2D surface;
uniform float progress;

// Smoked glass. Sample a slowly folding sheet of light on both sides
// of a spherical boundary. Refraction compresses the sheet at grazing angles.
vec3 light(vec2 p) {
  float a = p.x - 0.5*p.y + 0.17*sin(5.4*p.y + 2.1*p.x + time);
  float b = p.y + 0.15*sin(3.8*p.x - time*0.81);
  float wave = a*8.5 + 1.12*sin(4.6*b - 2.3*a - time) +
      0.52*sin(6.5*a + 2.1*b + time*0.62) + time*0.85;
  float strength = 0.5 + 0.5*cos(wave);
  float side = smoothstep(-0.65,0.72,sin(wave) + 0.55*sin(4.5*b + time));
  vec3 low = mix(vec3(0.018,0.013,0.022),vec3(0.085,0.125,0.105),side);
  vec3 mid = mix(vec3(0.32,0.192,0.099),vec3(0.31,0.405,0.302),side);
  vec3 high = mix(vec3(0.86,0.595,0.325),vec3(0.79,0.805,0.526),side);
  vec3 sheet = mix(low,mid,smoothstep(0.03,0.87,strength));
  return mix(sheet,high,pow(strength,4.0)) * (0.82 + 0.15*sin(6.1*b - time));
}

void main(){
  vec2 uv = gl_FragCoord.xy / resolution;
  uv.y = 1.0 - uv.y;
  float aspect = resolution.x/resolution.y;
  vec2 p = (uv - 0.5)*vec2(aspect,1.0) + vec2(0.8,0.5);
  vec2 slope = texture2D(surface,uv).ra - vec2(128.0/255.0);
  p += slope*0.24;
  vec2 center = vec2(1.36,0.07) + pointer*0.17;
  center += vec2(-0.37,0.32)*progress;
  vec2 delta = p - center;
  float radius = 0.76+0.48*progress+0.019*sin(time*2.4);
  float r = length(delta)/radius;
  vec3 color = light(p+vec2(-0.09,0.05)+pointer*0.08-vec2(0.0,progress*0.15));
  float depth = sqrt(max(0.0,1.0-r*r));
  vec2 normal = delta/radius;
  vec2 sampleAt = p - normal * (depth*0.44 - 0.38) + vec2(0.02,-0.23);
  vec3 glass = light(sampleAt + pointer * 0.14);
  glass *= 0.91 - 0.22*depth;
  float rim = 1.0 - smoothstep(0.0,0.067,1.0-r);
  vec3 reflection = light(p.yx * 1.22 - normal*depth*1.1);
  glass = mix(glass,reflection*0.96,rim);
  glass += vec3(0.75,0.65,0.41)*exp(-abs(1.0-r)*260.0)*reflection.r;
  color = mix(color,glass,1.0-smoothstep(0.999,1.001,r));
  float caustic = dot(slope,vec2(-0.72,0.69));
  color += max(0.0,caustic)*vec3(0.98,0.89,0.64) + min(0.0,caustic)*0.5;
  // Keep the small navigation and heading legible over moving highlights.
  color *= 0.98 - 0.18*exp(-14.0*dot(p-vec2(0.8,0.5),p-vec2(0.8,0.5)));
  color *= 0.76 + 0.24*smoothstep(0.0,0.29,uv.y);
  vec3 seed = fract(gl_FragCoord.xyx * vec3(0.1031,0.1030,0.0973));
  seed += dot(seed,seed.yzx+33.33);
  float grain = fract((seed.x+seed.y)*seed.z);
  color += (grain-0.5)*0.10;
  color *= 1.0-smoothstep(0.898,1.0,uv.y);
  gl_FragColor = vec4(color,1.0);
}
