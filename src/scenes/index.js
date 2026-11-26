import { build as s1 } from './scene1.js';
import { build as s2 } from './scene2.js';
import { build as s3 } from './scene3.js';
import { build as s4 } from './scene4.js';
import { build as s5 } from './scene5.js';
import { build as s6 } from './scene6.js';
import { build as s7 } from './scene7.js';
import { build as s8 } from './scene8.js';
import { build as s9 } from './scene9.js';

/** Scene builders in film order. Each: build(root, ctx) → update(localT, duration). */
export const builders = [s1, s2, s3, s4, s5, s6, s7, s8, s9];
