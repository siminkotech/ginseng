# GINSENG v10 (24/12/2026)
- Admin > Paramètres : modifier la page À propos, ajouter / modifier / supprimer des pages (menu, photo). Les pages créées apparaissent aussi dans l’éditeur de textes, images et liens.
- Testé en local (API, puis navigateur : ajout et suppression d’une page dans Paramètres). Site en ligne et téléphone non testés. Base non modifiée.

# GINSENG v9 (24/12/2026)
- Accueil : 10 emplacements « Nos articles » (remplis par les articles ajoutés dans l’admin), bloc À propos, bloc Contact avec formulaire.
- Nouvelle page À propos (menu), texte à compléter dans Admin > Paramètres. Base non modifiée.
- Testé en local ; non vérifié à l’écran ni en ligne.

# GINSENG v8 (24/12/2026)
- Retirés : entrées « Nos thés », « Le ginseng », Collections, Comparer ; les deux sections de l’accueil et les deux pages. La base de données n’est pas touchée.
- Les produits ajoutés s’affichent dans « La boutique », plus sur l’accueil.
- Testé en local (codes des pages). Non vérifié à l’écran ni en ligne.

# GINSENG v7 (24/12/2026)
- Boutique, accueil, blog, collections, comparateur : plus aucun produit ni article d'exemple. Faux témoignages d'aperçu et ajout automatique des 20 tisanes supprimés.
- remise-a-zero.sql : efface en ligne commandes, stock, clients, messages, images, réglages (WhatsApp, textes, vendeur, FAQ, livraisons, codes) et le compte.
- Accès admin : compte propriétaire uniquement (clé ADMIN_TOKEN pour le créer), changement du mot de passe obligatoire à la première entrée. Accès GESTION_TOKEN retiré.
- Conservés : pages légales, FAQ d'origine, numéro WhatsApp d'origine, images du décor et photothèque.
- Testé en local : pages vides, parcours du compte (API), remise à zéro. Non testé : écrans admin dans un navigateur, site en ligne, téléphone.
