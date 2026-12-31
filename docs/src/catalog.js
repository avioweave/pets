// Pet catalog: domesticated companion and working animals scoped per this repo's README -- cats and dogs with
// real breed variety, humane society / shelter context, and K-9 units. Distinct from avioweave/wildlife (small
// native species) and avioweave/menagerie (exotic/farm larger animals).
//
// Sources (common-knowledge breed-standard facts, not a single citation): AKC breed pages (Pembroke Welsh Corgi,
// German Shepherd), ASPCA/shelter-literature description of mixed-breed "pibble"/Lab-mix profiles common in
// humane society adoption listings, and standard cat-fancier references for Domestic Shorthair / Siamese.
// Teddy (Lewis's own Pembroke Welsh Corgi) and Gwinn (his Pit Bull/Labrador mix rescue) are the real pets that
// inspired this repo's breed choices -- not modeled as portraits, but as representative, accurately-scoped
// breed/mix builders.

export const CATEGORIES = ['dog', 'cat'];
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
};

export const PET_KEYS = Object.keys(CATALOG);
