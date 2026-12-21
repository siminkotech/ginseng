# Rapport GINSENG
Fait : boutique, fiches, recherche, catégories, panier, commandes enregistrées, WhatsApp, admin (textes, images, prix, produits, réseaux, commandes), pages légales.

## Mise en ligne (GitHub + Cloudflare)
1. Mettre le contenu de ce dossier à la racine du dépôt GitHub.
2. Dans wrangler.toml : GITHUB_REPO, GITHUB_BRANCH et l'id KV (`npx wrangler kv namespace create DB`, pour les commandes).
3. Cloudflare > Workers > Create > Import a repository (nom du Worker : ginseng).
4. GitHub > Settings > Developer settings > Fine-grained token : ce seul dépôt, permission Contents en lecture et écriture.
5. Secrets du Worker : GITHUB_TOKEN et ADMIN_PASSWORD (long et unique).
Admin : /admin. Chaque enregistrement crée un commit, puis Cloudflare redéploie.

## Limites
GitHub Pages seul ne suffit pas (pas de serveur). Prix 15 000 et 2 000 GNF provisoires. Pas d'anti-spam. Non testé sur GitHub ni Cloudflare réels. Le jeton expire : le renouveler.
