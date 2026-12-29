MERIDIAN FINANCE — V6 GMAIL TEST
================================
Prototype multipage de démonstration. Marque fictive, aucun service financier réel.

NOUVEAUTÉS V6
- Le formulaire de contact envoie les demandes vers meridian.financecontacte@gmail.com via Gmail API.
- OAuth Google côté serveur, avec portée gmail.send uniquement : le site peut envoyer des emails, mais ne peut pas lire la boîte de réception.
- L'adresse du visiteur est utilisée comme Reply-To : vous pouvez répondre directement depuis Gmail.
- WhatsApp conserve la redirection vers +33 6 37 32 52 51.
- L'assistant de chat reste automatique et préprogrammé : ce n'est pas un chat humain.

CONFIGURATION GOOGLE / VERCEL
Le domaine de déploiement actuellement configuré dans le code est :
https://meridian-finance-client-experience-nine.vercel.app

1. Dans Google Cloud > APIs & Services > Credentials > votre client OAuth Web, ajoutez cette URI de redirection autorisée :
   https://meridian-finance-client-experience-nine.vercel.app/api/auth/google/callback
   Conservez l'origine JavaScript déjà ajoutée. Aucun secret ne doit être placé dans le navigateur.

2. Dans Vercel > Project > Settings > Environment Variables, ajoutez :
   GOOGLE_CLIENT_ID = votre identifiant client OAuth
   GOOGLE_CLIENT_SECRET = votre secret client OAuth
   OAUTH_SETUP_KEY = créez une longue clé privée aléatoire (au moins 32 caractères)
   OAUTH_STATE_SECRET = créez une autre longue clé privée aléatoire (au moins 32 caractères)
   Ne partagez pas ces valeurs et ne les ajoutez jamais à GitHub.

3. Redéployez le projet. Ouvrez ensuite :
   https://meridian-finance-client-experience-nine.vercel.app/gmail-setup.html
   Saisissez OAUTH_SETUP_KEY, puis connectez le compte meridian.financecontacte@gmail.com et acceptez l'autorisation Google.

4. La page de retour affichera une seule fois un jeton d'actualisation. Copiez-le puis ajoutez dans Vercel :
   GOOGLE_REFRESH_TOKEN = le jeton affiché
   Redéployez une nouvelle fois. Le formulaire pourra alors envoyer les demandes.

SÉCURITÉ ET LIMITES IMPORTANTES
- Le jeton d'actualisation est un secret équivalent à une clé d'accès. Ne le communiquez à personne, ne le collez pas dans le code et ne l'ajoutez pas à GitHub.
- La clé OAUTH_SETUP_KEY protège le démarrage du processus d'autorisation. La clé OAUTH_STATE_SECRET protège le paramètre state contre les attaques CSRF.
- Le flux vérifie que le compte Google autorisé est bien meridian.financecontacte@gmail.com.
- Le projet Google est actuellement en mode Test. Pour les portées Gmail sensibles, Google indique que les autorisations/jetons des applications externes en mode Test expirent après 7 jours. Le système convient donc aux essais, pas à une exploitation durable sans traiter la publication et les exigences Google.
- Gmail API n'est pas un stockage de demandes : chaque formulaire envoie un email dans la boîte. Les données locales de l'espace client/admin restent propres au navigateur et ne sont pas synchronisées entre visiteurs.
- Pour un véritable tableau de bord centralisé avec historique, statuts et réponses, il faudra connecter une base de données et une authentification sécurisée (par exemple Supabase). Ce n'est pas inclus dans cette V6.
- Le chat reste un assistant automatique, pas un conseiller humain. Un outil de chat humain (ex. Crisp) devra être intégré séparément.
- N'ajoutez aucune donnée bancaire, pièce d'identité, mot de passe ou information sensible dans le formulaire.

DÉPLOIEMENT VERCEL
- Remplacer le contenu du projet GitHub par le contenu du ZIP, puis pousser les changements.
- Preset Other, Build Command vide, Output Directory .
- Le dossier /api est déployé comme fonctions serverless.

PAGES
index.html, institution.html, solutions.html, parcours.html, simulateur.html, engagements.html, actualites.html, avis.html, espace-client.html, aide.html, contact.html, admin.html, gmail-setup.html.
