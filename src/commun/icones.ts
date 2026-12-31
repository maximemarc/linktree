import {
  CalendarDays,
  FileText,
  Globe,
  Heart,
  Link,
  Mail,
  MapPin,
  Music,
  Newspaper,
  Phone,
  ShoppingBag,
  Video,
  type LucideIcon,
} from 'lucide-react';
import type { Icone } from '../../partage/modele.ts';
import { Discord, GitHub, Instagram, LinkedIn, TikTok, X, YouTube } from './marques.tsx';

export const icones: Record<Icone, { nom: string; Icone: LucideIcon }> = {
  site: { nom: 'Site web', Icone: Globe },
  lien: { nom: 'Lien', Icone: Link },
  courriel: { nom: 'E-mail', Icone: Mail },
  telephone: { nom: 'Téléphone', Icone: Phone },
  article: { nom: 'Article', Icone: Newspaper },
  document: { nom: 'Document', Icone: FileText },
  agenda: { nom: 'Agenda', Icone: CalendarDays },
  lieu: { nom: 'Lieu', Icone: MapPin },
  musique: { nom: 'Musique', Icone: Music },
  video: { nom: 'Vidéo', Icone: Video },
  boutique: { nom: 'Boutique', Icone: ShoppingBag },
  soutien: { nom: 'Soutien', Icone: Heart },
  instagram: { nom: 'Instagram', Icone: Instagram },
  x: { nom: 'X', Icone: X },
  tiktok: { nom: 'TikTok', Icone: TikTok },
  youtube: { nom: 'YouTube', Icone: YouTube },
  github: { nom: 'GitHub', Icone: GitHub },
  linkedin: { nom: 'LinkedIn', Icone: LinkedIn },
  discord: { nom: 'Discord', Icone: Discord },
};
