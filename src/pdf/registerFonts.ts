import { Font } from '@react-pdf/renderer';

// Vite resolves these to correct asset URLs (works in dev, preview, and production)
import inter400 from '../fonts/Inter-400.ttf?url';
import inter600 from '../fonts/Inter-600.ttf?url';
import inter700 from '../fonts/Inter-700.ttf?url';
import inter800 from '../fonts/Inter-800.ttf?url';
import notoGuj400 from '../fonts/NotoSansGujarati-400.ttf?url';
import notoGuj700 from '../fonts/NotoSansGujarati-700.ttf?url';

Font.register({
  family: 'Inter',
  fonts: [
    { src: inter400, fontStyle: 'normal', fontWeight: 400 },
    // Map italic styles to the available upright files so @react-pdf can resolve them
    // (the quotation PDF uses italic text for the disclaimer).
    { src: inter400, fontStyle: 'italic', fontWeight: 400 },
    { src: inter600, fontStyle: 'normal', fontWeight: 600 },
    { src: inter600, fontStyle: 'italic', fontWeight: 600 },
    { src: inter700, fontStyle: 'normal', fontWeight: 700 },
    { src: inter700, fontStyle: 'italic', fontWeight: 700 },
    { src: inter800, fontStyle: 'normal', fontWeight: 800 },
    { src: inter800, fontStyle: 'italic', fontWeight: 800 },
  ],
});

Font.register({
  family: 'NotoSans',
  fonts: [
    { src: notoGuj400, fontStyle: 'normal', fontWeight: 400 },
    { src: notoGuj700, fontStyle: 'normal', fontWeight: 700 },
  ],
});
