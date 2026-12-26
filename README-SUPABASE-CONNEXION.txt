MERIDIAN FINANCE — PATCH CONNEXION SUPABASE

Ce paquet conserve le site et la configuration Gmail existants.

CHANGEMENTS
- Le formulaire /api/contact enregistre désormais chaque demande dans public.contact_requests via l'API REST Supabase.
- L'enregistrement en base est effectué avant l'envoi Gmail : une panne Gmail ne supprime donc pas la demande.
- email_status passe à "envoye" après un envoi Gmail réussi, ou à "erreur" si Gmail échoue.
- Le formulaire n'annonce plus une réussite locale lorsque le serveur n'a pas confirmé l'enregistrement.
- Les variables SUPABASE_URL et SUPABASE_SECRET_KEY sont lues côté serveur uniquement.

À CONSERVER DANS VERCEL (Production)
SUPABASE_URL
SUPABASE_SECRET_KEY
GOOGLE_CLIENT_ID
GOOGLE_CLIENT_SECRET
GOOGLE_REFRESH_TOKEN

IMPORTANT
- Ne jamais mettre SUPABASE_SECRET_KEY dans un fichier HTML/JS public ni dans GitHub.
- Ne pas créer de politique RLS autorisant la lecture publique de contact_requests.
- Le tableau admin.html et l'espace-client restent des interfaces locales de démonstration à ce stade ; ils ne sont pas encore reliés à Supabase et ne constituent pas un véritable back-office sécurisé.
- Le widget humain 3CX n'est pas encore intégré dans ce paquet.

DÉPLOIEMENT
Remplacer les fichiers du dépôt GitHub existant par ceux de cette archive, en conservant le même dépôt et le même projet Vercel, puis laisser Vercel redéployer.
