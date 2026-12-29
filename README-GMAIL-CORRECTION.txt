CORRECTION V6.1 — DOMAINE DE PRODUCTION

Le domaine de production actuellement communiqué pour ce déploiement est :
https://meridian-finance-client-experience-nine.vercel.app

Les deux routes OAuth utilisent maintenant ce même domaine :
https://meridian-finance-client-experience-nine.vercel.app/api/auth/google/callback

Dans Google Cloud Console > Google Auth Platform > Clients > votre client OAuth Web :
- Ajoutez exactement cette URI dans Authorized redirect URIs.
- Supprimez l'ancienne URI de redirection qui utilisait meridian-finance-client-experience.vercel.app si elle ne correspond plus à un domaine actif.
- L'origine JavaScript autorisée n'est pas nécessaire pour ce flux serveur, mais si elle est conservée, elle doit correspondre au domaine réellement utilisé pour lancer la page.

Déploiement :
- Remplacez les fichiers du dépôt par le contenu de cette archive, en plaçant index.html, gmail-setup.html, api/, package.json, vercel.json, etc. directement à la racine du dépôt.
- Ne placez pas les fichiers dans un sous-dossier.
- Vérifiez que les variables GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET, OAUTH_SETUP_KEY et OAUTH_STATE_SECRET existent dans l'environnement Production.
- Redéployez.
- Ouvrez la page de configuration sur le domaine de production ci-dessus :
  https://meridian-finance-client-experience-nine.vercel.app/gmail-setup.html
- Saisissez la même valeur que OAUTH_SETUP_KEY.

Après l'autorisation Google, si le site affiche une erreur, ne partagez jamais le code d'autorisation, un access token ou un refresh token. Envoyez uniquement le texte de l'erreur.

Note : l'application OAuth est en mode Test. Les jetons Gmail associés à une application externe en mode Test peuvent expirer après 7 jours lorsque des portées Gmail sont utilisées.
