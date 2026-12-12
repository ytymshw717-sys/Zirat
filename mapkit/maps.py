# -*- coding: utf-8 -*-
"""Zirat map designs: each map is the TOP-LEFT quadrant (15 cols x 9 rows, 32px tiles) of the 30x17 grid.
   x = 16 + 32*col, y = 270 + 32*(row-8).  Row 8 is the middle row; col 14/15 straddle the vertical axis.
   chars: '.' open  '#' wall block  'b' tall grass (hide)  'x' breakable crate  'o' round decor (the world's own kind)
   sym: 'q' = 4-fold mirror (fair for every mode)"""
MAPS = {
# 0 valley: meadow crossroads - L-shaped stone walls around a grass-filled centre
0: dict(name='valley', sym='q', q=[
 "...............",
 ".##............",
 ".#..bbb........",
 "....bbb..##....",
 "..x.......#....",
 ".bb..###..x....",
 ".bb..#....bb...",
 ".....#....bb...",
 "..x............",
]),
# 1 dune: oasis ruins - wheat patches, ruined pillars in pairs, a wall spine
1: dict(name='dune', sym='q', q=[
 "...............",
 "..bbb..........",
 "..bbb...##.....",
 ".......o##.....",
 ".##............",
 ".#..x...bbb....",
 "....#...bbb....",
 ".bb.#..........",
 ".bb.......x....",
]),
# 2 ice: glacier lanes - long ice walls with gaps, snow drifts
2: dict(name='ice', sym='q', q=[
 "...............",
 ".bb............",
 ".bb..#####.....",
 ".........#.....",
 "..x......#..bb.",
 ".###.....#..bb.",
 "...#...........",
 "...#...bbb.....",
 "..x....bbb.....",
]),
# 3 lava: ember field - boulders (decor), basalt pillars, ash grass
3: dict(name='lava', sym='q', q=[
 "...............",
 ".o.............",
 "....##...bb....",
 "....#....bb....",
 ".bb.......o....",
 ".bb..#.........",
 "...o.#..##.....",
 ".....#..#..bb..",
 "..x.....#..bb..",
]),
# 4 candy: sweet maze - short candy-cane walls, big sugar bushes
4: dict(name='candy', sym='q', q=[
 "...............",
 ".bbb...##......",
 ".bbb...........",
 "....#......bb..",
 "....#..x...bb..",
 ".##.....##.....",
 "........#..bbb.",
 ".bb........bbb.",
 ".bb..x.........",
]),
# 5 bay: harbour - piers (horizontal walls), palm clumps, many crates
5: dict(name='bay', sym='q', q=[
 "...............",
 "...............",
 ".####..bb......",
 "...x...bb......",
 "...............",
 ".bb..######....",
 ".bb........x...",
 "...x...........",
 "....##.....bb..",
]),
# 6 shadow: ruined keep - broken square ring around the centre, dark thickets in the corners
6: dict(name='shadow', sym='q', q=[
 "...............",
 ".bbb...........",
 ".bbb...........",
 "........###....",
 "..x....#.......",
 ".......#...#...",
 "...##..#...#...",
 "...#...........",
 "...#.......x...",
]),
# 7 jungle: dense thickets with narrow wall roots
7: dict(name='jungle', sym='q', q=[
 "...............",
 ".bbbb..........",
 ".bbbb....#.....",
 ".........#.....",
 "..##.....#.bb..",
 "..#......bbbb..",
 "....x....bbbb..",
 ".bb............",
 ".bb....#.......",
]),
# 8 garden: temple garden - ring of decor stones, wall corners, quiet bushes
8: dict(name='garden', sym='q', q=[
 "...............",
 "...............",
 ".bb..o.........",
 ".bb..o...##....",
 ".........#.....",
 "..##.....#..x..",
 "..#.....o......",
 ".....bb........",
 "..x..bb....o...",
]),
# 9 lotus: stone arena - cross temple, lanterns (decor), side grass
9: dict(name='lotus', sym='q', q=[
 "...............",
 ".bbb...........",
 ".bbb....#......",
 "........#.o....",
 "..###...#......",
 "..#.....#..x...",
 "..#............",
 ".bb....o.......",
 ".bb............",
]),
# 10 neon dome: pods (decor) around, hedge strips, barriers
10: dict(name='neon', sym='q', q=[
 "...............",
 "..o.......#....",
 "..........#....",
 ".bbbb...o.#....",
 ".bbbb..........",
 "........###....",
 "..x.o....#.bb..",
 "..........bb...",
 "..x............",
]),
}
