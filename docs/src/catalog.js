// Pet catalog: domesticated companion and working animals scoped per this repo's README -- cats, dogs, rabbits
// and guinea pigs with real breed variety, humane society / shelter context, and K-9 units. Distinct from
// avioweave/wildlife (small native species) and avioweave/menagerie (exotic/farm larger animals).
//
// Sources (common-knowledge breed-standard facts, not a single citation): AKC breed pages (Pembroke Welsh Corgi,
// German Shepherd, Labrador Retriever, Beagle), ASPCA/shelter-literature description of mixed-breed "pibble"/
// Lab-mix profiles common in humane society adoption listings, standard cat-fancier references for Domestic
// Shorthair / Siamese / Maine Coon / British Shorthair, and common pet-care breed references (House Rabbit
// Society, ARBA) for Holland Lop rabbits and American guinea pigs (cavies). Teddy (Lewis's own Pembroke Welsh
// Corgi) and Gwinn (his Pit Bull/Labrador mix rescue) are the real pets that inspired this repo's breed choices
// -- not modeled as portraits, but as representative, accurately-scoped breed/mix builders.

export const CATEGORIES = ['dog', 'cat', 'rabbit', 'guinea-pig'];
export const CONTEXTS = ['companion', 'shelter', 'k9'];

export const CATALOG = {
  'pembroke-welsh-corgi': {
    name: 'Pembroke Welsh Corgi', category: 'dog', context: 'companion',
    builder: 'dog', preset: 'corgi', locomotion: ['idle', 'walk'],
    notes: 'Low, long-bodied herding breed with large pointed ears -- a common companion breed; Lewis\'s own ' +
      'corgi Teddy is this breed, which inspired including it here.',
  },
  'pit-bull-labrador-mix': {
    name: 'Pit Bull / Labrador Mix', category: 'dog', context: 'shelter',
    builder: 'dog', preset: 'pit-lab-mix', locomotion: ['idle', 'walk'],
    notes: 'A common mixed-breed profile seen in humane society / shelter adoption listings -- athletic build, ' +
      'short coat, floppy ears; inspired by Lewis\'s own rescue Gwinn, a Pit Bull/Labrador mix.',
  },
  'german-shepherd': {
    name: 'German Shepherd', category: 'dog', context: 'k9',
    builder: 'dog', preset: 'german-shepherd', locomotion: ['idle', 'walk'],
    notes: 'The classic law-enforcement K-9 working breed -- tall, erect-eared, shown here with a plain patrol ' +
      'vest; modeled respectfully as real public-safety equipment, not a toy.',
  },
  'domestic-shorthair-cat': {
    name: 'Domestic Shorthair Cat', category: 'cat', context: 'shelter',
    builder: 'cat', preset: 'shorthair', locomotion: ['idle', 'walk'],
    notes: 'The single most common cat seen in shelters -- mixed ancestry, brown tabby coat, not a registered ' +
      'pedigree breed.',
  },
  'siamese-cat': {
    name: 'Siamese Cat', category: 'cat', context: 'companion',
    builder: 'cat', preset: 'siamese', locomotion: ['idle', 'walk'],
    notes: 'A registered pedigree breed with a visibly different body type: slender build, cream coat with dark ' +
      '"point" markings on the ears, mask, legs and tail, and striking blue eyes.',
  },
  'labrador-retriever': {
    name: 'Labrador Retriever', category: 'dog', context: 'companion',
    builder: 'dog', preset: 'labrador', locomotion: ['idle', 'walk'],
    notes: 'One of the most popular companion breeds: sturdy medium-large build, dense golden short coat, and ' +
      'a broad "otter" tail -- a friendly all-around family dog.',
  },
  beagle: {
    name: 'Beagle', category: 'dog', context: 'companion',
    builder: 'dog', preset: 'beagle', locomotion: ['idle', 'walk'],
    notes: 'A small tri-color scent hound: long pendulous ears, a white/tan/black saddle coat pattern, and a ' +
      'stout compact build -- a very common family companion breed.',
  },
  'maine-coon-cat': {
    name: 'Maine Coon Cat', category: 'cat', context: 'companion',
    builder: 'cat', preset: 'maine-coon', locomotion: ['idle', 'walk'],
    notes: 'One of the largest domestic cat breeds: long heavy-boned body, long bushy tail, brown tabby coat, ' +
      'and distinctive tufted ear tips.',
  },
  'british-shorthair-cat': {
    name: 'British Shorthair Cat', category: 'cat', context: 'companion',
    builder: 'cat', preset: 'british-shorthair', locomotion: ['idle', 'walk'],
    notes: 'A stocky, round-faced registered breed with a dense solid blue-grey coat (no tabby stripes or ' +
      'Siamese points) and copper eyes -- chosen to contrast the patterned cat breeds with a plain solid coat.',
  },
  'holland-lop-rabbit': {
    name: 'Holland Lop Rabbit', category: 'rabbit', context: 'companion',
    builder: 'rabbit', preset: 'holland-lop', locomotion: ['idle', 'walk'],
    notes: 'One of the most common pet rabbit breeds: small compact "dwarf" build, heavy lop ears that hang ' +
      'beside the face, and powerful hind legs used for a real bounding gait (not a trot).',
  },
  'american-guinea-pig': {
    name: 'American Guinea Pig', category: 'guinea-pig', context: 'companion',
    builder: 'guinea-pig', preset: 'american', locomotion: ['idle', 'walk'],
    notes: 'The most common pet cavy variety: short smooth coat, compact potato-shaped body with no visible ' +
      'tail, small rounded ears, and short stubby legs.',
  },
};

export const PET_KEYS = Object.keys(CATALOG);
