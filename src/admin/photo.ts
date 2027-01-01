import { limites } from '../../partage/modele.ts';
import { lireAvatar } from '../../partage/validation.ts';

const cote = 400;

/**
 * Recadre une photo au centre et la réduit à 400 × 400, en JPEG. Redessinée ici, elle perd ses
 * métadonnées : le lieu de prise de vue ne part jamais au serveur.
 */
export async function preparerPhoto(fichier: File): Promise<string> {
  const image = await createImageBitmap(fichier);
  const canevas = document.createElement('canvas');
  canevas.width = canevas.height = cote;
  const dessin = canevas.getContext('2d');
  if (!dessin) throw new Error('canvas indisponible');
  // Le JPEG n'a pas de transparence : un PNG détouré aurait sinon un fond noir.
  dessin.fillStyle = 'white';
  dessin.fillRect(0, 0, cote, cote);
  const petit = Math.min(image.width, image.height);
  const [x, y] = [(image.width - petit) / 2, (image.height - petit) / 2];
  dessin.drawImage(image, x, y, petit, petit, 0, 0, cote, cote);
  image.close();
  for (const qualite of [0.88, 0.7, 0.5]) {
    const donnees = canevas.toDataURL('image/jpeg', qualite);
    if (lireAvatar(donnees)) return donnees;
  }
  throw new Error(`photo au-delà de ${limites.avatar} octets`);
}
