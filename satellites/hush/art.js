/* HUSH's pictures and where things are in them. The animals and the wood were modelled, lit once by one low sun and saved as
 * pictures (docs/DECISIONS.md, the lit wood); this table is written with them, never by hand. In pixels of the picture: w and h
 * its size, ppm its pixels in a metre, ox and oy where its feet stand, seam where a pose's head joins the grazing body, nose
 * where the breath leaves, ex the small patches that move by themselves. WOOD: width, height, and for a trunk the middle of the
 * stem, the width and the height in metres. */
export const SPECIES = Object.freeze(['deer', 'hare', 'fox']);
export const POSES = Object.freeze(['graze', 'up', 'half', 'ear']);
export const ART = Object.freeze({
  deer: {'w': 1000, 'h': 833, 'ppm': 555.556, 'ox': 544.444, 'oy': 816.333, 'seam': 470, 'drop': 0.36, 'nose': {'graze': [219, 581], 'up': [276, 57], 'half': [211, 297], 'ear': [161, 552], 'lieup': [274, 511], 'lie': [161, 662]}, 'ex': {'chew': [193, 548, 311, 652], 'tail': [773, 263, 898, 569], 'leg': [703, 551, 889, 833]}},
  hare: {'w': 1000, 'h': 858, 'ppm': 1351.351, 'ox': 540.541, 'oy': 837.73, 'seam': 550, 'drop': 0.26, 'nose': {'graze': [229, 684], 'up': [304, 226], 'half': [222, 307], 'ear': [141, 460], 'lieup': [301, 646], 'lie': [234, 719]}, 'ex': {'chew': [194, 650, 331, 759], 'tail': [772, 386, 895, 588], 'leg': [666, 527, 895, 858]}},
  fox: {'w': 1000, 'h': 522, 'ppm': 909.091, 'ox': 545.455, 'oy': 508.364, 'seam': 470, 'drop': 0.42, 'nose': {'graze': [182, 334], 'up': [241, 103], 'half': [177, 206], 'ear': [167, 348], 'lieup': [239, 289], 'lie': [185, 400]}, 'ex': {'chew': [154, 302, 276, 406], 'tail': [613, 180, 920, 395], 'leg': [507, 354, 947, 522]}},
  heron: {'w': 700, 'h': 779, 'ppm': 1228.07, 'ox': 368.421, 'oy': 760.579}
});
export const WOOD = Object.freeze({
  'g-far': [1400, 112],
  'g-mid': [1500, 240],
  'g-mid2': [1500, 216],
  'g-near': [1500, 478],
  'g-tall': [900, 411],
  'fern': [550, 272],
  't0': [212, 2984, 0.311, 0.618, 8.7],
  't1': [212, 2984, 0.314, 0.618, 8.7],
  't2': [212, 2984, 0.313, 0.618, 8.7],
  't3': [212, 2984, 0.308, 0.618, 8.7],
  't4': [212, 2984, 0.304, 0.618, 8.7],
  't5': [212, 2984, 0.304, 0.618, 8.7],
  'ground': [1536, 1536]
});
