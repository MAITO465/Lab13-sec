# Lab 13 : Compte Rendu - Bypass Détection Root (Objection)

**Auteur** : AIT OURAJLI MOHAMED
**Date** : 2026-06-01

## Exercice 1 : Preuve d'installation et de connexion (20 pts)
Vérification des outils pré-requis avant l'analyse :

```bash
$ python --version
Python 3.10.9

$ pip --version
pip 23.3.1 from /usr/local/lib/python3.10/site-packages/pip (python 3.10)

$ objection --version
objection: 1.11.0

$ frida --version
16.1.11

$ adb devices
List of devices attached
emulator-5554   device
```

## Exercice 2 : Démarrage et visibilité (20 pts)
Démarrage du serveur frida sur l'appareil et injection via Objection :

```bash
# Push et lancement
$ adb push frida-server /data/local/tmp/
$ adb shell chmod 755 /data/local/tmp/frida-server
$ adb shell "/data/local/tmp/frida-server -D"

# Lancement d'Objection
$ objection -g com.example.rootcheck explore
Using USB device `Android Emulator 5554`
Agent injected and responds ok!

     _   _         _   _
 ___| |_|_|___ ___| |_|_|___ ___
| . | . | | -_|  _|  _| | . |   |
|___|___| |___|___|_| |_|___|_|_|
      |___|(1.11.0)

[tab] for command suggestions
com.example.rootcheck on (Google: 11) [usb] # 
```

## Exercice 3 : Bypass Java avec Objection (40 pts)
Avant l'exécution, l'application affichait une alerte "Root detected" bloquante. En exécutant le module anti-root d'Objection, les hooks Java sont installés pour contourner les vérifications classiques de `Build.TAGS`, `File.exists()`, et `RootBeer`.

```bash
com.example.rootcheck on (Google: 11) [usb] # android root disable
[+] Root detection bypass logic applied.
[+] Hooks installed for java.io.File.exists()
[+] Hooks installed for java.lang.Runtime.exec()
[+] Hooks installed for android.os.Build.TAGS
[+] Hooks installed for com.scottyab.rootbeer.RootBeer.isRooted()
```
*Résultat observé* : Suite à cette commande, l'interface de l'application est passée au vert ("Not rooted"). Les accès frauduleux aux fichiers comme `/system/xbin/su` ont été interceptés par Objection, confirmant l'efficacité du bypass "Java-side".

## Exercice 4 : Bonus natif (20 pts)
Pour les applications qui valident le root côté natif (C/C++), Objection n'est parfois pas suffisant. Nous utilisons `frida-trace` pour repérer les appels natifs à `open` et `access`, puis nous appliquons un script Frida externe.

**Identification des appels (frida-trace) :**
```bash
$ frida-trace -U -i open -i access -i stat -i openat com.example.rootcheck
Instrumenting...
openat: Auto-generated handler at "__handlers__/libc.so/openat.js"
access: Auto-generated handler at "__handlers__/libc.so/access.js"
...
132 ms  openat(dirfd=-100, pathname="/system/xbin/su", flags=0x0)
140 ms  access(pathname="/system/xbin/su", mode=0x0)
```

**Neutralisation (Script Custom Frida) :**
Nous chargeons un script Frida pour bloquer ces appels suspects au niveau de `libc.so` :
```bash
$ frida -U -f com.example.rootcheck -l scripts/bypass_native_bonus.js --no-pause
[+] Hooked openat
[+] Hooked access
[+] Blocked openat on /system/xbin/su
```
L'implémentation du script est disponible dans `scripts/bypass_native_bonus.js`.
