// Generated from the study sources by tools/gallery.mjs
globalThis.ArtLibrary = {
  "version": "0.2.0",
  "index": [
    {
      "id": "pixel",
      "folder": "rezics-pixel-art",
      "number": "01",
      "name": "Pixel art",
      "blurb": "Build a world from connected patches of colour and move it one cell at a time.",
      "clips": [
        {
          "id": "embers",
          "title": "One more log",
          "frames": 144,
          "hero": 83,
          "events": [
            10,
            46,
            83,
            118
          ],
          "note": "Watch the pale core stay connected as the red tips split. The fox breathes on a slower beat beside the fire."
        },
        {
          "id": "courier",
          "title": "The coast route",
          "frames": 192,
          "hero": 0,
          "events": [
            0,
            2,
            6,
            8,
            14
          ],
          "note": "Follow the red shoe against a paving seam. The hip drops on impact and both shoes clear the ground before the next step."
        },
        {
          "id": "noodles",
          "title": "Last order in the rain",
          "frames": 144,
          "hero": 37,
          "events": [
            18,
            57,
            98,
            126
          ],
          "note": "The warm counter and cool alley each leave a trail of light. Look for the brief flicker in the last neon letter."
        }
      ]
    },
    {
      "id": "paper",
      "folder": "rezics-cut-paper",
      "number": "07",
      "name": "Cut paper",
      "blurb": "Lift a wing, turn a book and draw back a forest, one sheet at a time.",
      "clips": [
        {
          "id": "swallowtail",
          "title": "Gilded swallowtail",
          "frames": 120,
          "hero": 39,
          "events": [
            12,
            35,
            51,
            74,
            89
          ],
          "note": "Follow the cut windows along the orange wings. Each tip throws a longer shadow as it lifts, while the narrow root stays pinned beneath the thorax."
        },
        {
          "id": "harbor",
          "title": "A harbor in the fold",
          "frames": 168,
          "hero": 81,
          "events": [
            24,
            43,
            59,
            84,
            130
          ],
          "note": "Watch the compass cover clear the spine. The sky, beacon and two rows of waves rise in succession to give the little cutter room to sail."
        },
        {
          "id": "lantern",
          "title": "Lantern wood",
          "frames": 168,
          "hero": 80,
          "events": [
            20,
            50,
            81,
            112,
            145
          ],
          "note": "The woodland opens in three stages. A fox wakes just in time for a firefly to land on its nose."
        }
      ]
    },
    {
      "id": "riso",
      "folder": "rezics-risograph",
      "number": "13",
      "name": "Risograph",
      "blurb": "Two spot inks cross on warm paper to make a third, darker color.",
      "clips": [
        {
          "id": "bloom",
          "title": "Open gardens",
          "frames": 156,
          "hero": 74,
          "events": [
            21,
            59,
            125
          ],
          "note": "Watch the vermilion pass meet the blue headline. The poppy opens into both O shapes while their counters stay legible."
        },
        {
          "id": "shoal",
          "title": "Against the current",
          "frames": 144,
          "hero": 67,
          "events": [
            29,
            54,
            102
          ],
          "note": "The goldfish turns toward a passing sardine and blows three bubbles. Follow one dot on its cheek as the outline turns past it."
        },
        {
          "id": "moonlight",
          "title": "Moonlight Trio",
          "frames": 130,
          "hero": 86,
          "events": [
            25,
            47,
            110
          ],
          "note": "The sleeve tips and the cat winks as the needle drops. Compare the two plates at the spindle while the label turns."
        }
      ]
    },
    {
      "id": "cel",
      "folder": "rezics-cel-animation",
      "number": "16",
      "name": "Cel animation",
      "blurb": "Held poses, tapered ink and sudden bursts of movement give each drawing weight.",
      "clips": [
        {
          "id": "slugger",
          "title": "Last inning",
          "frames": 120,
          "hero": 35,
          "events": [
            26,
            35,
            42,
            55
          ],
          "note": "The hands lead the barrel. Follow the open arc over the cap into a four-frame hold at the ball."
        },
        {
          "id": "courier",
          "title": "Right of way",
          "frames": 140,
          "hero": 30,
          "events": [
            22,
            30,
            59,
            84,
            104
          ],
          "note": "The heels dig in before the ears catch up. Watch the bird land and the outstretched paw give under its weight."
        },
        {
          "id": "bell",
          "title": "Harbor patrol",
          "frames": 144,
          "hero": 47,
          "events": [
            28,
            40,
            47,
            63,
            107
          ],
          "note": "The bell plunges into the bay. Its underwater rebound leads the last falling beads of spray."
        }
      ]
    }
  ],
  "profiles": [
    {
      "id": "pixel",
      "slug": "pixel-art",
      "content": [
        "character",
        "landscape",
        "interface"
      ],
      "mood": [
        "playful",
        "retro",
        "bright"
      ],
      "motion": [
        "still",
        "loop",
        "action"
      ],
      "copy": "short",
      "cost": "low",
      "trial": "Reduce the gesture to a few clusters and show it at integer scale.",
      "watch": "Check the smallest silhouette gap on every held frame. Budget for redrawing diagonals."
    },
    {
      "id": "paper",
      "slug": "cut-paper",
      "content": [
        "character",
        "landscape",
        "object"
      ],
      "mood": [
        "tender",
        "playful",
        "warm",
        "tactile"
      ],
      "motion": [
        "still",
        "loop",
        "reveal"
      ],
      "copy": "short",
      "cost": "medium",
      "trial": "Separate the two focal shapes by lifting one cut edge into the light.",
      "watch": "Keep one light direction. A second shadow can look like a second limb."
    },
    {
      "id": "cel",
      "slug": "cel-animation",
      "content": [
        "character",
        "object"
      ],
      "mood": [
        "playful",
        "bright",
        "dramatic",
        "tender"
      ],
      "motion": [
        "still",
        "loop",
        "action"
      ],
      "copy": "short",
      "cost": "medium",
      "trial": "Stage the action in silhouette and resolve the contact with one weighted contour.",
      "watch": "Check the drawing before and after contact. Each new pose adds cleanup work."
    },
    {
      "id": "riso",
      "slug": "risograph",
      "content": [
        "type",
        "object",
        "character"
      ],
      "mood": [
        "bold",
        "retro",
        "playful"
      ],
      "motion": [
        "still",
        "reveal"
      ],
      "copy": "short",
      "cost": "medium",
      "trial": "Make one spot ink carry the focal shape and reserve the overlap for its deepest value.",
      "watch": "Compare the plates alone. A shifted screen can fill small counters or crawl in motion."
    }
  ]
};
