import { build as s1 } from './scene1.js';
import { build as s2 } from './scene2.js';
import { build as s3 } from './scene3.js';
import { build as s4 } from './scene4.js';
import { build as s5 } from './scene5.js';
import { build as s6 } from './scene6.js';

/** Scene builders in film order. Each: build(root, fx) → update(localT, duration). */
export const builders = [s1, s2, s3, s4, s5, s6];
