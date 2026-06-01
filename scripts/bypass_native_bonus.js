// Script Frida (Bonus) : Contournement des vérifications de root au niveau natif (C/C++)

const SUSPICIOUS_PATHS = [
    '/system/bin/su',
    '/system/xbin/su',
    '/sbin/su',
    '/system/su',
    '/system/bin/busybox',
    '/system/xbin/busybox'
];

function isSuspicious(pathPtr) {
    try {
        const path = pathPtr.readCString();
        if (path) {
            for (let i = 0; i < SUSPICIOUS_PATHS.length; i++) {
                if (path.indexOf(SUSPICIOUS_PATHS[i]) !== -1) {
                    return true;
                }
            }
        }
    } catch (e) {
        // Ignorer les erreurs de lecture
    }
    return false;
}

function hookNativeSyscall(name, pathArgIndex) {
    try {
        const funcAddr = Module.getExportByName(null, name);
        Interceptor.attach(funcAddr, {
            onEnter: function(args) {
                const pathPtr = args[pathArgIndex];
                if (pathPtr && isSuspicious(pathPtr)) {
                    this.block = true;
                    this.suspiciousPath = pathPtr.readCString();
                }
            },
            onLeave: function(retval) {
                if (this.block) {
                    console.log('[+] Blocked ' + name + ' on ' + this.suspiciousPath);
                    retval.replace(ptr(-1)); // -1 = ENOENT (No such file or directory)
                }
            }
        });
        console.log('[+] Hooked ' + name);
    } catch (e) {
        console.log('[-] Failed to hook ' + name);
    }
}

hookNativeSyscall('openat', 1);
hookNativeSyscall('access', 0);
hookNativeSyscall('stat', 0);
hookNativeSyscall('lstat', 0);
