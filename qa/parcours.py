"""Contrôles dans Chromium, contre un serveur de test dont ils REMPLACENT les données.

  python3 qa/parcours.py parcours     une page vide se remplit au clavier, puis se visite
  python3 qa/parcours.py rendu 320    après le parcours : chaque écran à cette largeur, en clair et en
                                      sombre (débordements, axe-core WCAG 2.2 AA, captures)

Les deux échouent à la moindre erreur de console, refus de la CSP compris. Variables et mise en
place : qa/README.md.
"""
import json
import os
import struct
import sys
import zlib
from pathlib import Path

from playwright.sync_api import sync_playwright

# *.localhost : contexte sûr aux yeux de Chromium, comme HTTPS en production (crypto.randomUUID).
PUBLIC, ADMIN = 'http://liens.localhost:8080', 'http://liens.localhost:8081'
HOTE = os.environ.get('HOTE', 'localhost')
AXE = Path(os.environ.get('AXE', 'axe.min.js')).read_text()
SORTIE = Path(os.environ.get('SORTIE', '/tmp/qa'))
SORTIE.mkdir(parents=True, exist_ok=True)
# Ce que pose oauth2-proxy en production.
SESSION = {'X-Auth-Request-User': 'qa', 'X-Auth-Request-Groups': 'admins'}
echecs, console = [], []


def ok(nom, condition, detail=''):
    print(('ok   ' if condition else 'KO   ') + nom + (f' ({detail})' if detail and not condition else ''))
    if not condition:
        echecs.append(nom)


def png(cote=600):
    """Photo de test : un aplat de couleur."""
    def bloc(nom, corps):
        return struct.pack('>I', len(corps)) + nom + corps + struct.pack('>I', zlib.crc32(nom + corps))
    lignes = b''.join(b'\0' + bytes((71, 123, 96)) * cote for _ in range(cote))
    entete = struct.pack('>IIBBBBB', cote, cote, 8, 2, 0, 0, 0)
    return (b'\x89PNG\r\n\x1a\n' + bloc(b'IHDR', entete) + bloc(b'IDAT', zlib.compress(lignes)) + bloc(b'IEND', b''))


def surveiller(page):
    page.set_default_timeout(4000)
    page.on('console', lambda m: m.type == 'error' and console.append(m.text[:200]))
    page.on('pageerror', lambda e: console.append(str(e)[:200]))
    return page


def controler(page, nom, largeur):
    trop = page.evaluate('document.documentElement.scrollWidth') - largeur
    ok(f'{nom} : aucun débordement', trop <= 0, f'{trop} px')
    # Hors du DOM : injecté par add_script_tag, axe serait bloqué par la CSP.
    page.evaluate(AXE)
    trouve = page.evaluate("""() => axe.run(document, {runOnly: ['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa']})
        .then(r => r.passes.length < 5 ? [`${r.passes.length} règles jouées`]
            : r.violations.map(v => `${v.id} : ${v.nodes.map(n => n.target.join(' ')).join(', ')}`))""")
    ok(f'{nom} : axe-core', not trouve, ' | '.join(trouve)[:400])
    page.screenshot(path=str(SORTIE / f'{nom}.png'), full_page=True)


def controler_fenetre(page, nom):
    """La fenêtre ouverte est au centre et tient dans l'écran (Tailwind remet à zéro la marge des <dialog>)."""
    gauche, droite, haut, bas = page.evaluate("""() => {
        const r = document.querySelector('dialog[open]').getBoundingClientRect(), d = document.documentElement;
        return [r.left, d.clientWidth - r.right, r.top, d.clientHeight - r.bottom].map(Math.round);
    }""")
    ok(f'{nom} : fenêtre centrée', abs(gauche - droite) <= 1 and abs(haut - bas) <= 1 and min(gauche, haut) >= 0,
       f'gauche {gauche}, droite {droite}, haut {haut}, bas {bas}')


def tabuler_jusqua(page, nom, maximum=60):
    """Atteint un élément par Tab seulement ; échoue si le clavier n'y mène pas."""
    for _ in range(maximum):
        page.keyboard.press('Tab')
        actuel = page.evaluate("(document.activeElement.getAttribute('aria-label') || document.activeElement.textContent).trim()")
        if actuel == nom:
            return True
    return False


def remplir_au_clavier(page):
    page.goto(f'{ADMIN}/')
    page.get_by_label('Nom affiché').wait_for()
    ok('première visite : la section Profil s’ouvre', page.locator('h1').first.inner_text() == 'Profil')
    page.get_by_label('Présentation').fill('Essai')
    page.get_by_role('button', name='Enregistrer').click()
    page.wait_for_timeout(100)
    ok('nom manquant : le champ reçoit le focus et l’explication',
       page.evaluate("document.activeElement.getAttribute('aria-invalid')") == 'true'
       and page.get_by_text('Indiquez le nom à afficher').is_visible())
    page.keyboard.type('Camille Exemple')
    page.get_by_label('Présentation').fill('Photographe à Rennes.\nPortraits, <b>mariages</b> & voyages.')
    page.locator('input[type=file]').set_input_files({'name': 'photo.png', 'mimeType': 'image/png', 'buffer': png()})
    page.get_by_alt_text('Photo actuelle').wait_for()
    page.locator('input[type=file]').set_input_files({'name': 'faux.png', 'mimeType': 'image/png', 'buffer': b'pas une image'})
    ok('fausse photo refusée avec une phrase', page.get_by_text('Cette photo n’a pas pu être lue').is_visible())
    page.get_by_role('radio', name='Bleu').click()
    ok('l’accent s’applique aussitôt',
       page.evaluate("document.documentElement.style.getPropertyValue('--accent')") == '#2270b0')

    page.goto(f'{ADMIN}/admin#liens')
    page.wait_for_timeout(100)
    page.get_by_role('button', name='Ajouter un lien').focus()
    page.keyboard.press('Enter')
    page.get_by_role('dialog').get_by_label('Titre').focus()
    page.keyboard.type('Mon site')
    page.keyboard.press('Tab')
    page.keyboard.type('javascript:alert(1)')
    page.keyboard.press('Enter')
    page.wait_for_timeout(100)
    ok('adresse dangereuse refusée', page.get_by_text('Saisissez une adresse en https://').is_visible())
    page.keyboard.press('Control+A')
    page.keyboard.type('exemple.fr')
    page.keyboard.press('Enter')
    page.get_by_role('dialog').wait_for(state='hidden')
    ok('lien ajouté au clavier seul', page.get_by_label('Vos liens').get_by_text('Mon site').is_visible())
    for titre, adresse in [('Instagram', 'https://www.instagram.com/exemple'), ('M’écrire', 'moi@exemple.fr'), ('Promotion', 'https://boutique.exemple.fr/promo')]:
        page.get_by_role('button', name='Ajouter un lien').click()
        fenetre = page.get_by_role('dialog')
        fenetre.get_by_label('Titre').fill(titre)
        fenetre.get_by_label('Adresse').fill(adresse)
        if titre == 'Instagram':
            ok('icône proposée d’après l’adresse', fenetre.get_by_role('radio', name='Instagram').is_checked())
        if titre == 'Promotion':
            fenetre.get_by_role('switch', name='Afficher à certains moments').click()
            fenetre.get_by_label('Premier jour').fill('2099-01-01')
            fenetre.get_by_role('button', name='lun.').click()
            page.wait_for_timeout(300)
            page.screenshot(path=str(SORTIE / f'formulaire-{page.viewport_size["width"]}.png'))
        fenetre.get_by_role('button', name='Ajouter ce lien').click()
        fenetre.wait_for(state='hidden')
    ok('planification résumée', page.get_by_text('à partir du 01/01/2099, lun.').is_visible())

    page.get_by_role('button', name='Monter « M’écrire »').focus()
    page.keyboard.press('Enter')
    page.keyboard.press('Enter')
    page.keyboard.press('Enter')  # déjà en haut : sans effet
    titres = page.get_by_label('Vos liens').locator('li .font-medium').all_inner_texts()
    ok('rangement au clavier', titres[:2] == ['M’écrire', 'Mon site'], str(titres))
    ok('le focus suit l’élément déplacé',
       page.evaluate("document.activeElement.getAttribute('aria-label')") == 'Monter « M’écrire »')
    page.get_by_role('button', name='Supprimer « Mon site »').click()
    page.get_by_role('switch', name='Afficher « Instagram »').click()
    page.get_by_role('button', name='Annuler').click()
    titres = page.get_by_label('Vos liens').locator('li .font-medium').all_inner_texts()
    ok('suppression annulée : le lien reprend sa place', titres[:2] == ['M’écrire', 'Mon site'], str(titres))
    ok('ce qui a changé entre-temps est gardé', page.get_by_text('Masqué', exact=True).is_visible())
    page.get_by_role('switch', name='Afficher « Instagram »').click()

    page.goto(f'{ADMIN}/admin#lecteurs')
    for titre, adresse in [('Dans l’atelier', 'https://youtu.be/dQw4w9WgXcQ'), ('Ma liste du moment', 'https://open.spotify.com/intl-fr/playlist/37i9dQZF1DXcBWIGoYBM5M')]:
        page.get_by_role('button', name='Ajouter un lecteur').click()
        fenetre = page.get_by_role('dialog')
        fenetre.get_by_label('Titre').fill(titre)
        fenetre.get_by_label('Adresse de la vidéo').fill(adresse)
        fenetre.get_by_role('button', name='Ajouter ce lecteur').click()
        fenetre.wait_for(state='hidden')
    page.get_by_role('button', name='Enregistrer').click()
    page.get_by_text('Votre page est à jour').wait_for()
    ok('enregistré : la barre disparaît', page.get_by_role('button', name='Enregistrer').count() == 0)
    page.reload()
    page.goto(f'{ADMIN}/admin#profil')
    ok('retrouvé après rechargement', page.get_by_label('Nom affiché').input_value() == 'Camille Exemple')


def conflit(navigateur):
    options = {'extra_http_headers': SESSION, 'viewport': {'width': 1440, 'height': 900}}
    pages = [surveiller(navigateur.new_context(**options).new_page()) for _ in range(2)]
    for page in pages:
        page.goto(f'{ADMIN}/admin#profil')
        page.get_by_label('Nom affiché').wait_for()
    pages[0].get_by_label('Nom affiché').fill('Camille A')
    pages[0].get_by_role('button', name='Enregistrer').click()
    pages[0].get_by_text('Votre page est à jour').wait_for()
    bio = pages[1].get_by_label('Présentation')
    bio.fill(bio.input_value() + ' Sur rendez-vous.')
    pages[1].get_by_role('button', name='Enregistrer').click()
    pages[1].get_by_text('modifiée ailleurs entre-temps').wait_for()
    pages[1].screenshot(path=str(SORTIE / 'conflit.png'))
    pages[1].get_by_role('button', name='Garder ma version').click()
    pages[1].get_by_text('Votre page est à jour').wait_for()
    ok('conflit entre deux onglets : la personne choisit', True)
    # Le navigateur note le 409 dans sa console : c'est la réponse attendue.
    console[:] = [m for m in console if '409' not in m]
    # Session expirée : oauth2-proxy répond par une redirection vers un autre domaine.
    pages[1].route('**/api/page', lambda r: r.fulfill(status=302, headers={'Location': 'https://id.exemple.fr/'}))
    pages[1].get_by_label('Nom affiché').fill('Pas perdu')
    pages[1].get_by_role('button', name='Enregistrer').click()
    pages[1].get_by_text('Votre session a expiré').wait_for()
    ok('session expirée : la saisie reste', pages[1].get_by_label('Nom affiché').input_value() == 'Pas perdu')


def visiter(navigateur):
    contexte = navigateur.new_context(viewport={'width': 390, 'height': 844}, locale='fr-FR')
    page = surveiller(contexte.new_page())
    externes = []
    page.on('request', lambda r: not r.url.startswith((PUBLIC, 'data:', 'blob:')) and externes.append(r.url))
    contexte.route(lambda url: not url.startswith(PUBLIC), lambda r: r.fulfill(status=200, content_type='text/html', body='<p>externe</p>'))
    page.goto(PUBLIC)
    page.get_by_role('heading', name='Camille Exemple').wait_for()
    liens = page.get_by_role('navigation', name='Liens').get_by_role('link').all_inner_texts()
    ok('lien planifié absent, ordre respecté', liens == ['M’écrire', 'Mon site', 'Instagram'], str(liens))
    ok('lien planifié absent du code source', 'boutique.exemple.fr' not in page.content())
    ok('balises de la présentation affichées comme du texte', page.get_by_text('<b>mariages</b>').is_visible())
    ok('titre de l’onglet', page.title() == 'Camille Exemple')
    ok('aucune requête externe à l’arrivée', not externes, str(externes))
    ok('aucun cookie', not contexte.cookies())
    ok('adresse e-mail ouvrable', page.get_by_role('link', name='M’écrire').get_attribute('href') == 'mailto:moi@exemple.fr')
    sombre = "document.documentElement.classList.contains('dark')"
    page.get_by_role('button', name='Passer en sombre').click()
    page.get_by_role('button', name='Passer en clair').wait_for()
    page.reload()
    page.get_by_role('button', name='Passer en clair').wait_for()
    ok('thème choisi gardé au retour', page.evaluate(sombre))
    ok('au clavier : un lecteur s’atteint', tabuler_jusqua(page, 'Lire avec YouTube'))
    page.keyboard.press('Enter')
    cadre = page.locator('iframe')
    cadre.wait_for()
    ok('le lecteur se charge au clic, sans cookie YouTube',
       (cadre.get_attribute('src') or '').startswith('https://www.youtube-nocookie.com/embed/dQw4w9WgXcQ'))
    ok('le focus passe au lecteur', page.evaluate("document.activeElement.tagName") == 'IFRAME')
    page.get_by_role('link', name='Mon site').click()
    page.wait_for_url('https://exemple.fr/**')
    ok('le lien s’ouvre', True)
    contexte.close()

    perdu = surveiller(navigateur.new_context(extra_http_headers=SESSION).new_page())
    perdu.goto(f'{ADMIN}/api/compteurs')
    compteurs = json.loads(perdu.locator('body').inner_text())['total']
    ok('une vue et un clic comptés', compteurs['vues'] >= 1 and sum(compteurs['clics'].values()) == 1, str(compteurs))
    reponse = perdu.goto(f'{PUBLIC}/admin')
    ok('/admin sur le port public : 404', reponse.status == 404 and perdu.get_by_text('Page introuvable').is_visible())
    console[:] = [m for m in console if '404' not in m]


def rendre(navigateur, theme, largeur):
    options = {'viewport': {'width': largeur, 'height': 900}, 'color_scheme': theme, 'reduced_motion': 'reduce', 'locale': 'fr-FR'}
    page = surveiller(navigateur.new_context(**options).new_page())
    page.goto(PUBLIC)
    page.get_by_role('heading', name='Camille Exemple').wait_for()
    controler(page, f'publique-{theme}-{largeur}', largeur)
    page = surveiller(navigateur.new_context(**options, extra_http_headers=SESSION).new_page())
    for section in ('liens', 'profil', 'lecteurs', 'visites'):
        page.goto(f'{ADMIN}/admin#{section}')
        page.locator('main').wait_for()
        page.wait_for_timeout(300)
        controler(page, f'admin-{section}-{theme}-{largeur}', largeur)
    page.goto(f'{ADMIN}/admin#liens')
    page.get_by_role('button', name='Modifier « Promotion »').click()
    page.wait_for_timeout(200)
    controler_fenetre(page, f'admin-formulaire-{theme}-{largeur}')
    controler(page, f'admin-formulaire-{theme}-{largeur}', largeur)
    page.keyboard.press('Escape')
    page.get_by_role('dialog').wait_for(state='hidden')
    page.get_by_role('button', name='Code QR').click()
    page.wait_for_timeout(200)
    controler_fenetre(page, f'admin-qr-{theme}-{largeur}')
    controler(page, f'admin-qr-{theme}-{largeur}', largeur)
    with page.expect_download() as recu:
        page.get_by_role('button', name='Télécharger l’image').click()
    ok(f'code QR téléchargé ({theme}, {largeur} px)', Path(recu.value.path()).read_bytes()[:4] == b'\x89PNG')


with sync_playwright() as p:
    navigateur = p.chromium.launch(args=[f'--host-resolver-rules=MAP liens.localhost {HOTE}'])
    if sys.argv[1] == 'parcours':
        options = {'extra_http_headers': SESSION, 'viewport': {'width': 1440, 'height': 900}}
        remplir_au_clavier(surveiller(navigateur.new_context(**options).new_page()))
        conflit(navigateur)
        visiter(navigateur)
    else:
        for theme in ('light', 'dark'):
            rendre(navigateur, theme, int(sys.argv[2]))
    ok('aucune erreur de console', not console, ' | '.join(sorted(set(console))[:5]))
    navigateur.close()

print('tout est vert' if not echecs else f'{len(echecs)} échec(s)')
sys.exit(1 if echecs else 0)
