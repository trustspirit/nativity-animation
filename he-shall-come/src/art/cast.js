// Who looks like what. Scenes call figure(parent, fx, { ...CAST.isaiah, x, y, pose, mood }).
import { C } from '../svg.js';

export const CAST = {
  // Old Testament
  isaiah: { robe: C.robePlum, robe2: C.cream, cloth: C.cream, band: C.robePlum, beard: C.hairGrey, beardStyle: 'long', skin: C.skin1, prop: 'scroll' },
  micah: { robe: C.robeOchre, robe2: C.brickDark, cloth: C.robeBrown, band: C.ochre, beard: C.hairBrown, skin: C.skin2 },
  // Book of Mormon
  lehi: { robe: C.robeTeal, robe2: C.cream, cloth: C.cream, band: C.robeTeal, beard: C.hairGrey, beardStyle: 'long', skin: C.skin1 },
  // Nephi's brothers: Laman and Lemuel (older, often murmuring), Sam (who stood with Nephi)
  laman: { robe: C.robeRed, robe2: C.sand, cloth: C.robeBrown, band: C.brickDark, beard: C.hair, skin: C.skin2 },
  lemuel: { robe: C.robeOchre, robe2: C.cream, hair: 'short', hairColor: C.hair, beard: C.hair, beardStyle: 'short', skin: C.skin2 },
  sam: { robe: C.robeBlue, robe2: C.sand, hair: 'curly', hairColor: C.hairBrown, beard: C.hairBrown, beardStyle: 'short', skin: C.skin1 },
  nephi: { robe: C.robeGreen, robe2: C.sand, hair: 'short', hairColor: C.hairBrown, beard: C.hairBrown, beardStyle: 'short', skin: C.skin1 },
  benjamin: { robe: C.robeRed, robe2: C.gold, sash: C.gold, hem: C.gold, hair: 'bald', hairColor: C.hairGrey, beard: C.hairGrey, beardStyle: 'long', crown: true, skin: C.skin1 },
  alma: { robe: C.robeBlue, robe2: C.cream, cloak: C.cream, hair: 'short', hairColor: C.hair, beard: C.hair, skin: C.skin2 },
  samuel: { robe: C.cream, robe2: C.brick, cloak: C.brick, sash: C.ochre, hair: 'short', hairColor: C.hair, beard: C.hair, skin: C.skin4 },
  nephi3: { robe: C.robeBrown, robe2: C.cream, cloak: C.robeGreen, hair: 'short', hairColor: C.hair, beard: C.hair, skin: C.skin2 },
  // heavenly messengers (no wings: light only)
  gabriel: { robe: C.white, robe2: '#f1e6c8', hair: 'short', hairColor: C.hairBlond, skin: C.skin1, glow: true },
  angel: { robe: C.white, robe2: '#efe2c0', sash: C.goldLight, hair: 'curly', hairColor: C.hairBrown, skin: C.skin2, glow: true },
  // the Nativity
  mary: { robe: C.robeBlue, robe2: C.white, cloth: C.white, band: C.robeBlue, skin: C.skin1 },
  joseph: { robe: C.robeBrown, robe2: C.sand, cloth: C.sand, band: C.brick, beard: C.hair, skin: C.skin2 },
  shepherdOld: { robe: C.robeBrown, robe2: C.cream, cloth: C.stone, band: C.stoneDark, beard: C.hairGrey, skin: C.skin2, staff: true },
  shepherdYoung: { robe: C.robeOchre, robe2: C.cream, cloth: C.robeTeal, band: C.cream, beard: C.hair, beardStyle: 'short', skin: C.skin2 },
  shepherdBoy: { robe: C.robeGreen, robe2: C.cream, hair: 'curly', hairColor: C.hair, skin: C.skin2 },
  magi1: { robe: C.robePlum, robe2: C.gold, sash: C.gold, turban: C.robeRed, beard: C.hair, skin: C.skin3, prop: 'gift' },
  magi2: { robe: C.robeTeal, robe2: C.goldLight, sash: C.goldLight, hem: C.gold, turban: C.cream, beard: C.hairGrey, beardStyle: 'long', skin: C.skin1, prop: 'jar' },
  magi3: { robe: C.robeRed, robe2: C.gold, sash: C.gold, turban: C.robeBlue, beard: C.hair, beardStyle: 'short', skin: C.skin4, prop: 'gift' },
  // latter days
  josephSmith: { outfit: 'coat1830', coat: C.coat1830, vest: '#d9cdb5', hair: 'part', hairColor: C.hairBrown, skin: C.skin1 },
  apostle: { outfit: 'suit', coat: C.suit, tie: C.robeBlue, hair: 'part', hairColor: C.hairGrey, skin: C.skin1 },
  father: { outfit: 'suit', coat: C.suitBlue, tie: C.brick, hair: 'short', hairColor: C.hair, skin: C.skin2 },
  mother: { outfit: 'dress', robe: C.robeRed, robe2: C.cream, hair: 'long', hairColor: C.hairBrown, skin: C.skin2 },
  girl: { outfit: 'dress', robe: C.gold, robe2: C.white, hair: 'bun', hairColor: C.hair, skin: C.skin2 },
  boy: { outfit: 'suit', coat: C.robeGreen, tie: false, hair: 'curly', hairColor: C.hair, skin: C.skin2 },
  // crowds
  nephiteMan: { robe: C.robeOchre, robe2: C.cream, hair: 'short', hairColor: C.hair, beard: C.hair, beardStyle: 'short', skin: C.skin3 },
  nephiteWoman: { robe: C.robeTeal, robe2: C.cream, hair: 'long', hairColor: C.hair, skin: C.skin3 },
  townsman: { robe: C.robeGrey, robe2: C.sand, cloth: C.sand, band: C.robeBrown, beard: C.hairBrown, skin: C.skin2 },
  townswoman: { robe: C.robePlum, robe2: C.cream, cloth: C.cream, band: C.robePlum, skin: C.skin1 },
};
