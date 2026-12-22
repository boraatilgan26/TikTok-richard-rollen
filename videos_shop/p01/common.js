// Gemeinsames für Produkt p01 (PlantDEA Bio-Ashwagandha)
import * as S from '../../engine/shop.js';
export const img = await S.loadImg('/videos_shop/p01/assets/dose.png');
export const CAP = { 'Aschwagandha.': 'Ashwagandha.', 'Aschwagandha,': 'Ashwagandha,', 'Aschwa': 'Ashwa', 'Aschwagandha': 'Ashwagandha', 'Asch.': 'Ash', 'Wa.': 'wa', 'Gan.': 'gan', 'Dha.': 'dha', 'Hundertachtzig': '180', 'hundertachtzig': '180', 'Hundertachtzig.': '180.' };
// Pflicht-/Sicherheitshinweis (BfR 39/2024)
export const HINWEIS = ['Nahrungsergänzungsmittel. Nicht für Kinder, Schwangere,', 'Stillende & bei Lebererkrankung. Medikamente? Arzt fragen.'];
export const BIO = [290, 695, 85], KAPS = [505, 965, 115];   // Detailausschnitte für die Lupe
