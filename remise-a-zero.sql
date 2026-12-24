-- Efface essais, produits, réglages et comptes. A lancer APRES le déploiement.
DELETE FROM commandes; DELETE FROM stock; DELETE FROM journal; DELETE FROM hits;
DELETE FROM sessions; DELETE FROM reglages; DELETE FROM images; DELETE FROM mouvements;
DELETE FROM visites; DELETE FROM abonnes; DELETE FROM messages;
