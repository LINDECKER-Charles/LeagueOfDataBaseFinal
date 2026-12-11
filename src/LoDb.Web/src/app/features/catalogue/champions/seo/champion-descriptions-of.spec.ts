import type { AbilitySlot } from '../../../../core/api/generated/models/ability-slot';
import type { ChampionAbility } from '../../../../core/api/generated/models/champion-ability';
import type { ChampionCard } from '../../../../core/api/generated/models/champion-card';
import type { ChampionDetails } from '../../../../core/api/generated/models/champion-details';
import type { PageContext } from '../../../../core/context/page-context';
import { detailStateOf } from '../../../../core/testing/detail-state-of';
import { ROOT_CATALOGUES } from '../../../../core/testing/root-catalogues';
import { SEO_CATALOGUES } from '../../../../core/testing/seo-catalogues';
import { translateFrom } from '../../../../core/testing/translate-from';
import type { CatalogueTexts } from '../../shared/codex/head/catalogue-texts';
import { championDescriptionsOf } from './champion-descriptions-of';

const CONTEXT: PageContext = { locale: 'en', version: '16.24.1', pinned: false, language: 'en_US' };
const TEXTS: CatalogueTexts = {
  seo: translateFrom(SEO_CATALOGUES.en),
  main: translateFrom(ROOT_CATALOGUES.en),
};
const PROFILE: ChampionCard = {
  canonicalPath: 'champions/Caitlyn',
  id: 'Caitlyn',
  key: '51',
  name: 'Caitlyn',
  title: 'the Sheriff of Piltover',
  image: { status: 'absent' },
  loadingArt: 'https://ddragon.leagueoflegends.com/cdn/img/champion/loading/Caitlyn_0.jpg',
  loadingArtVariants: [],
  blurb: '',
  partype: 'Mana',
  resource: 'mana',
  stats: [],
  tags: ['Marksman'],
};
const ABILITIES: readonly (readonly [AbilitySlot, string])[] = [
  ['passive', 'Headshot'],
  ['q', 'Piltover Peacemaker'],
  ['w', 'Yordle Snap Trap'],
  ['e', '90 Caliber Net'],
  ['r', 'Ace in the Hole'],
];
const DETAILS: ChampionDetails = {
  canonicalPath: PROFILE.canonicalPath,
  ...detailStateOf(PROFILE.canonicalPath),
  version: CONTEXT.version,
  language: 'en_US',
  profile: PROFILE,
  art: { splash: 'splash.jpg', centered: 'centered.jpg', loading: 'loading.jpg' },
  centeredArtVariants: [],
  blurb: '',
  abilities: ABILITIES.map(([slot, name]): ChampionAbility => ({
    slot,
    name,
    description: '',
    image: { status: 'absent' },
  })),
  alternateSkinCount: 0,
  alternateSkinNames: [],
  allyTips: [],
  enemyTips: [],
  neighbours: { previous: null, next: null },
};
const PLAIN =
  'Caitlyn, the Sheriff of Piltover (Marksman): abilities, skins, lore, stats and balance ' +
  'changes of this League of Legends champion, patch 16.24.1.';
const SHORT =
  'Caitlyn, League of Legends champion: abilities, skins, lore and tips in patch 16.24.1.';

function descriptionsOf(
  details: Partial<ChampionDetails>,
  profile: Partial<ChampionCard> = {},
  texts = TEXTS,
) {
  const entry = {
    context: CONTEXT,
    details: { ...DETAILS, ...details, profile: { ...PROFILE, ...profile } },
  };
  return championDescriptionsOf(entry, texts);
}

describe('championDescriptionsOf', () => {
  it('names the abilities first, then the title and the roles, then the name alone', () => {
    expect(descriptionsOf({})).toEqual([
      'Caitlyn, the Sheriff of Piltover (Marksman), League of Legends champion. Abilities: ' +
        'Headshot, Piltover Peacemaker, Yordle Snap Trap, 90 Caliber Net, Ace in the Hole. ' +
        'Skins, lore and tips, patch 16.24.1.',
      PLAIN,
      SHORT,
    ]);
  });

  it("names the roles in the locale's words, the main one first as Data Dragon lists it", () => {
    const french = { ...TEXTS, main: translateFrom(ROOT_CATALOGUES.fr) };
    const [plain] = descriptionsOf({ abilities: [] }, { tags: ['Marksman', 'Fighter'] }, french);

    expect(plain).toContain('(Tireur, Combattant)');
  });

  it('leaves out the abilities of a champion whose abilities have no name', () => {
    expect(descriptionsOf({ abilities: [] })).toEqual([PLAIN, SHORT]);
  });

  it.each([
    ['no title', { title: ' ' }],
    ['no role Riot lists', { tags: ['Legacy'] }],
  ])('keeps the name alone for a champion with %s', (_case, profile) => {
    expect(descriptionsOf({}, profile)).toEqual([SHORT]);
  });
});
