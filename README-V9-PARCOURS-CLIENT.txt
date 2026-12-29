MERIDIAN FINANCE — V9 / PARCOURS CLIENT ET SIMULATEUR COMPLET

SIMULATEUR
- Capital : 1 000 € à 2 000 000 € ; durée : 12 à 240 mois.
- Taux nominal fictif de laboratoire : 1,90 % annuel.
- Frais de dossier, autres frais fixes, courtage, garantie et frais notariaux/formalités modifiables.
- Des valeurs de départ fictives sont proposées par type de projet et restent toutes modifiables.
- Assurance emprunteur annuelle modifiable, modélisée en prime mensuelle constante sur capital initial.
- Affichage mensualité hors assurance, assurance mensuelle, mensualité assurance comprise, frais, assurance totale, coût total et TAEG mathématique estimatif.
- Le TAEG estimé est calculé par actualisation des flux simplifiés : capital net après frais au départ, mensualités avec assurance ensuite. Ce n’est pas un calcul réglementaire : taxes, dates exactes, garanties, frais variables, règles nationales et autres coûts ne sont pas modélisés.

PARCOURS CLIENT
- Le formulaire crée un dossier centralisé dans Supabase et génère une référence MF-AAAA-XXXXXX.
- L’espace client permet de consulter le statut avec la référence et l’adresse email du dépôt.
- L’API api/client-status.js ne renvoie que la référence, le nom, le type de demande, la date, le statut et les étapes ; elle ne renvoie pas le message du formulaire.
- Le service client fait évoluer le statut depuis l’administration : nouveau, en_cours, traite ou refuse. Le tableau de bord traduit ces états en étapes de suivi.
- La référence et l’email sont un mécanisme de consultation de démonstration, pas une authentification forte. Aucun mot de passe ou identifiant secret n’est créé ni envoyé. Pour un vrai compte sécurisé multi-appareil, il faudra intégrer Supabase Auth (activation par lien sécurisé), politiques RLS adaptées, validation email et procédure de récupération.

DÉPLOIEMENT
- Remplacer/ajouter les fichiers en conservant l’arborescence.
- Nouveau fichier API : api/client-status.js.
- Aucune nouvelle variable d’environnement n’est requise. Les variables existantes Vercel, Gmail, Supabase et 3CX doivent rester intactes.
- Aucun changement de schéma Supabase requis : la route utilise les champs existants ref, name, email, topic, status et created_at de contact_requests.

AVERTISSEMENT
MERIDIAN FINANCE est une marque fictive. Aucun prêt réel, agrément, offre, partenariat ou décision de financement n’est revendiqué. Le taux, les frais et les assurances sont des hypothèses inventées de laboratoire. Ne pas utiliser ce prototype pour collecter des dossiers financiers réels ou des pièces sensibles.
