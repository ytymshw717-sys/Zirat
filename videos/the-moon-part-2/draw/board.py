import json
B="1boy, solo, messy black hair, white streaked hair, glowing blue eyes, crescent facial mark under eye, long white scarf, black hooded coat, safe, "
F="1man, solo, mature male, beard, long black hair, white streaked hair, scar on face, long torn white scarf, black coat, safe, "
N0="no humans, scenery, safe, "
S=", limited palette, cel shading, bold lineart, ink, high contrast, dramatic shadows, theatrical anime key visual"
N=", blue theme, dark blue night, moonlight"+S; R=", black and dark blue theme, red spot color, night"+S; G=", blue theme, pale golden light, dawn, dark blue shadows"+S
H='refs/hero.png'; NEG='red scarf, colorful, orange sky, pink, purple'
J=[]
def a(n,p,sty,s=3,**k): J.append(dict(n=n,s=s,p=p+sty,neg=NEG,**k))
b=dict(ref=H,rs=.42)
a('moon',N0+"giant moon with one huge glowing blue eye, wide open eye, small pupil, craters, ink clouds, city skyline below",N,i='refs/p_moon.png',st=.55)
a('turn',B+"from behind, looking back over shoulder, wide-eyed, shocked, scarf whipping in wind, upper body, rooftop, city",N,**b)
a('red',N0+"one colossal glowing red eye with slit pupil opening in darkness, monster, swirling black ink smoke, eye focus, close-up, horror",R)
a('face',"1boy, solo, tiny figure, silhouette, from behind, long white scarf flowing, standing on rooftop edge, facing colossal glowing red eye in the night sky, swirling black smoke, epic scale, wide shot, safe",R)
a('moonb',N0+"giant moon with one huge glowing blue eye, looking down, sad eye, tear, ink clouds, tiny city below",N,i='refs/p_moon.png',st=.62,s=8)
a('chains',N0+"giant moon with one huge blue eye wrapped in glowing white chains, magic chains, ink clouds, city below",N,i='refs/p_chains.png',st=.5)
a('bound',N0+"giant monster made of black ink smoke, one glowing red eye, horns, wrapped in glowing white chains, struggling, chained arms, darkness, horror, from below",R)
a('bound2',N0+"monster hand with black claws clenched, wrapped in glowing white chain, chain cracking, close-up, sparks, darkness",R,s=5)
a('snap',N0+"broken glowing white chain, shattering chain links flying toward viewer, burst of light, shards, close-up, dark background",N)
a('claw',N0+"colossal monster of black ink smoke rising behind city skyline, horns, one glowing red eye, huge claws spread, tiny skyscrapers, from below, epic scale",R)
a('fear',B+"face close-up, scared, sweat, parted lips, trembling, wide-eyed, faint red light on face, hair and scarf blowing, portrait",N,**b)
a('flash',"1man, 1boy, 2boys, father and small son, from behind, holding hands, man wearing long white scarf flowing in wind, black coats, walking on hill, tall grass, huge rising moon, falling petals, nostalgic, wide shot, safe",G,s=14)
a('hide',F+"kneeling, wrapping katana in white scarf, looking down, sad, dark room, window light, dust, upper body",G)
a('grip',B+"holding katana horizontally in front of face, glowing blue blade, intense glare, looking at viewer, close-up, scarf flowing, blue flames",N,s=4,**b)
a('grip2',B+"drawing katana from sheath, hand on hilt, looking down, glowing blade light on face, from side, upper body, determined",N,s=6,**b)
a('light',N0+"extreme close-up of one huge glowing blue eye of the moon, light beam pouring out of pupil, light rays, radiant, ink clouds",N,i='refs/p_moon2.png',st=.55)
a('power',B+"floating midair, head tilted back, arms spread, pillar of white moonlight, scarf spiraling around him, floating rocks, blue flames, full body, from below",N,ref=H,rs=.3)
a('blade',N0+"katana held upright, glowing white-blue blade, lightning running along blade, hilt, white ribbon tied to hilt flowing, sword focus, full moon behind",N)
a('run',B+"running toward viewer, sprinting on rooftop, leaning forward, katana in hand, long scarf trailing, speed lines, full body, wide shot",N,ref=H,rs=.3)
a('leap',B+"leaping off rooftop, midair, katana raised overhead, long scarf trailing, giant full moon behind, full body, from below, dynamic angle",N,s=6,ref=H,rs=.3)
a('claw2',N0+"gigantic black clawed hand slamming down on rooftop, impact, explosion of debris, red sparks, shockwave, dynamic angle",R)
a('dash',B+"dashing, from side, running along falling debris, glowing katana light trail, long scarf trailing, motion lines, full body, night city",N,s=5,ref=H,rs=.3)
a('slash',B+"swinging katana, huge crescent of white-blue light, sword slash, angry, shouting, lunging toward viewer, foreshortening, debris, full body",N,s=7,ref=H,rs=.32)
a('clash',B+"blocking giant black claw with glowing katana, sparks, shockwave, gritted teeth, red glow against blue glow, dynamic angle, upper body",R,s=4,ref=H,rs=.35)
a('slash2',B+"spinning midair slash, back view, circular arc of white-blue light around him, scarf spiral, full body, black smoke torn apart",N,s=9,ref=H,rs=.28)
a('cut',N0+"colossal glowing red eye with slit pupil cut in half by diagonal line of brilliant white light, sparks, black ink smoke bursting, night city",R,i='refs/p_cut.png',st=.52)
a('shatter',N0+"night sky shattering like glass, giant cracks, flying glass shards, pale golden light bursting through cracks, city below, epic",G)
a('kneel',B+"kneeling on one knee, leaning on katana, exhausted, torn coat, long scarf blowing in wind, rooftop, sunrise behind, city skyline, full body",G,ref=H,rs=.3)
a('crowd',"crowd, multiple people, from behind, looking up at sky, pointing up, city street, tall buildings, broken glass sky with light, light particles, awe, safe",G)
a('crack',"1man, solo, silhouette of tall man with long white scarf flowing, standing inside giant glowing crack in the sky, backlighting, god rays, ink clouds, tiny city below, epic scale, safe",G,s=8)
a('father',F+"reaching out hand towards viewer, foreshortened hand, glowing blue eyes, sad smile, white light behind, backlighting, scarf blowing, light particles, upper body",G)
a('tear',B+"extreme close-up, eye focus, one eye, crescent mark under eye, teary eye, tear rolling down cheek, white streak of hair over face",N,ref=H,rs=.4)
json.dump(J,open('b1.json','w')); print(len(J))
