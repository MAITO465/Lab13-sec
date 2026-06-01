# Lab 13 : Bypass de la Détection de Root Android (Objection)

Ce dépôt contient les rendus du laboratoire d'instrumentation dynamique avec l'outil **Objection** (basé sur Frida). L'objectif est de neutraliser les vérifications anti-root "Java-side" d'une application Android (`RootBeer` & co) en injectant les modules d'Objection, tout en gérant les vérifications "C/C++ natif" avec un script Frida personnalisé en guise d'exercice bonus.

## Contenu
- **`preuves.md`** : Le compte rendu complet répondant aux 4 exercices demandés (installation, attachement, module `android root disable`, et trace des appels natifs).
- **`scripts/`** : Les scripts d'extension Frida pour compléter les capacités d'Objection sur la partie native C/C++.

---
**Auteur : AIT OURAJLI MOHAMED**
